"""Build Seoul road overlays. See docs/ROAD-DATA-REFRESH.md for inputs and licensing."""

import argparse
import itertools
import json
import math
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

import osmium
import shapely as sh

WIDTH = {
    "motorway": 14,
    "trunk": 13,
    "primary": 13,
    "secondary": 12,
    "tertiary": 8,
    "residential": 5.2,
    "living_street": 4.1,
    "service": 3.5,
    "pedestrian": 4,
    "footway": 1.7,
    "cycleway": 3,
    "path": 1.6,
    "steps": 1.4,
    "track": 2,
    "unclassified": 5,
}


def xy(n):
    return ((n.lon - 126.9035) * 88360, (37.5552 - n.lat) * 111000)


def dump(f, obj):
    Path(f).write_text(
        json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n"
    )


def extract(src, dst):
    signals = []
    for n in osmium.FileProcessor(src, osmium.osm.NODE).with_filter(
        osmium.filter.TagFilter(("highway", "crossing"), ("highway", "traffic_signals"))
    ):
        x, z = xy(n)
        if -13000 < x < 25000 and -17000 < z < 15000:
            signals.append(
                [
                    n.id,
                    round(x, 2),
                    round(z, 2),
                    n.tags["highway"] == "traffic_signals",
                    n.tags.get("crossing", ""),
                    n.tags.get("crossing:markings", ""),
                ]
            )
    ways = {}
    reader = (
        osmium.FileProcessor(src, osmium.osm.NODE | osmium.osm.WAY)
        .with_locations("flex_mem")
        .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
    )
    for w in reader.with_filter(osmium.filter.KeyFilter("highway")):
        k = w.tags["highway"]
        if (
            k not in WIDTH
            and not k.endswith("_link")
            or w.tags.get("area") == "yes"
            or w.tags.get("tunnel", "no") != "no"
            or len(w.nodes) < 2
        ):
            continue
        p = [xy(n) for n in w.nodes if n.location.valid()]
        if len(p) < 2 or not any(
            -13100 < x < 25100 and -17100 < z < 15100 for x, z in p
        ):
            continue
        t = w.tags
        one = (
            t.get("oneway") in ("yes", "1", "true", "-1")
            or t.get("junction") == "roundabout"
        )
        if t.get("oneway") == "-1":
            p.reverse()

        def num(key, t=t):
            v = t.get(key, "")
            return int(v) if v.isdigit() else 0

        ways[w.id] = [
            k,
            t.get("name", ""),
            one,
            num("lanes"),
            num("maxspeed"),
            t.get("layer", ""),
            t.get("bridge", ""),
            p,
        ]
    dump(dst, [ways, signals])


def regions():
    tiles = json.loads(
        subprocess.check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))",
            ]
        )
    )
    return tiles + [{"id": "gangnam", "x": 11095.12, "z": 6539.08}]


def rows(id):
    return json.loads(
        Path("public/" + ("map" if id == "c" else "tiles/" + id) + ".json").read_text()
    )["roads"]


def parts(p, x, z):
    geom = sh.LineString(p).intersection(sh.box(x - 1000, z - 1000, x + 1000, z + 1000))
    for g in sh.get_parts(geom):
        if g.geom_type != "LineString" or g.length < 0.5:
            continue
        out = []
        for a, b in g.simplify(0.35).coords:
            v = [round(a - x, 1), round(b - z, 1)]
            if not out or out[-1] != v:
                out.append(v)
        if len(out) > 1:
            yield out


def key(k, p):
    return k, *p[0], *p[-1]


def index(folder):
    old, new = [
        json.loads((folder / (f + ".json")).read_text())[0]
        for f in ("previous", "latest")
    ]
    tiles = regions()
    ids = list(old)
    tree = sh.STRtree([sh.LineString(old[i][-1]) for i in ids])
    matches, changes, stats = {}, {}, Counter()
    review = {
        i: [] for i in sorted(set(old) | set(new), key=int) if old.get(i) != new.get(i)
    }

    for q in tiles:
        id, x, z = q["id"], q["x"], q["z"]
        lookup = defaultdict(list)
        for j in sorted(tree.query(sh.box(x - 1000, z - 1000, x + 1000, z + 1000))):
            i = ids[j]
            k, *_, p = old[i]
            for n, v in enumerate(parts(p, x, z)):
                lookup[key(k, v)].append((i, n, v))
        links = []
        original = rows(id)
        hits = Counter(tuple(pt) for row in original for pt in row[0])
        for r, (p, w, name, one, k) in enumerate(original):
            candidates = [
                (i, n)
                for i, n, v in lookup[key(k, p)]
                if v == p and old[i][2] == one and (not name or old[i][1] == name)
            ]
            stats["rows"] += 1
            if len(candidates) != 1:
                links.append(0)
                continue
            i, n = candidates[0]
            stats["matched"] += 1
            links.append(int(i))
            a, b = old[i], new.get(i)
            if a == b:
                continue
            item = [id, r, n, "review"]
            review[i].append(item)
            if not b:
                continue
            # Preserve topology, clipped part order, bridge layers, direction and local edits.
            before, after = [list(parts(t[-1], x, z)) for t in (a, b)]
            if (
                a[0] != b[0]
                or a[2] != b[2]
                or a[5:7] != b[5:7]
                or len(before) != len(after)
                or key(k, p) != key(k, after[n])
            ):
                stats["review"] += 1
                continue
            label = b[1] if name == a[1] and w >= 5 else name
            if p == after[n] and label == name:
                item[-1] = "unchanged"
                continue
            if any(hits[tuple(pt)] > 1 and pt not in after[n] for pt in p):
                item[-1] = "junction"
                continue
            if sh.LineString(p).hausdorff_distance(sh.LineString(after[n])) > 8:
                continue
            changes.setdefault(id, {})[r] = [after[n], label]
            item[-1] = "applied"
            stats["patched"] += 1
        matches[id] = links
        if id in ("gangnam", "c", "x5z3"):
            print(id, len(links), sum(bool(i) for i in links), flush=True)
    dump(
        "scripts/road-review.json",
        {
            i: [
                ("added" if i not in old else "removed" if i not in new else "changed"),
                (new.get(i) or old[i])[1],
                rs,
            ]
            for i, rs in review.items()
        },
    )
    dump("scripts/road-ids.json", matches)
    dump("scripts/road-changes.json", changes)
    subprocess.run(["node", "scripts/index-road-hashes.js"], check=True)
    print(stats)


# Directional links are matched in world metres, never by road name alone.
def transform(crs):
    import pyproj

    tr = pyproj.Transformer.from_crs(crs, 4326, always_xy=True)

    def project(x, y):
        lon, lat = tr.transform(x, y)
        return (lon - 126.9035) * 88360, (37.5552 - lat) * 111000

    return project


def pilot(folder):
    import io
    import zipfile

    import pyproj
    import shapefile

    z = zipfile.ZipFile(folder / "its.zip")

    def get(n, table="MOCT_LINK"):
        return io.BytesIO(z.read(table + "." + n))

    nodes = shapefile.Reader(
        **{n: get(n, "MOCT_NODE") for n in ("shp", "shx", "dbf")},
        encoding="cp949", encodingErrors="replace",
    )
    bounds = (178000, 535000, 220000, 568000)
    coords = {
        r.record.NODE_ID: r.shape.points[0]
        for r in nodes.iterShapeRecords(bbox=bounds, fields=["NODE_ID"])
    }

    rd = shapefile.Reader(
        shp=get("shp"),
        dbf=get("dbf"),
        shx=get("shx"),
        encoding="cp949",
        encodingErrors="replace",
    )
    project = transform(pyproj.CRS.from_wkt(z.read("MOCT_LINK.prj").decode()))
    links = []
    for r in rd.iterShapeRecords(
        bbox=bounds, fields=["ROAD_NAME", "LANES", "LINK_ID", "ROAD_USE",
                             "ROAD_TYPE", "F_NODE", "T_NODE"]
    ):
        if r.record.ROAD_NAME in (
            "영동대로",
            "사평대로",
            "양재대로",
            "올림픽대로",
            "강변북로",
            "경부고속도로",
            "동부간선로",
            "동부간선도로",
        ):
            v = r.record
            if v.ROAD_USE != "0" or not v.LANES or len(r.shape.parts) != 1:
                continue
            start, end = coords.get(v.F_NODE), coords.get(v.T_NODE)
            if not start or not end or start == end:
                continue
            path = r.shape.points
            # Directional offsets are intentional. Check against both endpoints.
            if math.dist(start, path[0]) >= math.dist(end, path[0]) or (
                math.dist(end, path[-1]) >= math.dist(start, path[-1])
            ):
                continue
            links.append(
                [
                    r.record.ROAD_NAME.replace("동부간선도로", "동부간선로"),
                    int(r.record.LANES),
                    r.record.LINK_ID,
                    [project(x, y) for x, y in path],
                    v.ROAD_TYPE,
                ]
            )
    dump(folder / "pilot.json", links)
    print(len(links))


def vertices(folder):
    from openpyxl import load_workbook

    project = transform(5181)
    links = defaultdict(list)
    for i, n, x, y in list(
        load_workbook(folder / "vertex.xlsx", read_only=True).active.values
    )[1:]:
        if i:
            links[str(i)].append((int(n), project(x, y)))
    return [
        ["", 0, i, [p for _, p in sorted(arr)]]
        for i, arr in links.items()
        if len(arr) > 1
    ]


def tangent(line, s):
    a, b = line.interpolate(max(0, s - 2)), line.interpolate(min(line.length, s + 2))
    u, v = b.x - a.x, b.y - a.y
    l = math.hypot(u, v) or 1
    return u / l, v / l


def lookup(links):
    lines = [sh.LineString(r[-1]) for r in links]
    tree = sh.STRtree(lines)

    def match(line, name, sign):
        if line.length < 12:
            return
        samples = [line.interpolate(t, normalized=True) for t in (0.15, 0.5, 0.85)]
        results = []
        for ix in tree.query(samples[1], predicate="dwithin", distance=10):
            road, n, i, _ = links[ix]
            if road and road != name:
                continue
            target = lines[ix]
            distances = [target.distance(p) for p in samples]
            if max(distances) > 10:
                continue
            s = [target.project(p) for p in samples]
            if sign * (s[2] - s[0]) < line.length * 0.56:
                continue
            a, b = tangent(target, s[1])
            u, v = tangent(line, line.length / 2)
            if sign * (a * u + b * v) < 0.94:
                continue
            results.append((sum(distances) / 3, n, i))
        results.sort()
        if not results or len(results) > 1 and results[1][0] - results[0][0] < 2:
            return
        return results[0][1:]

    return match


def crossing_widths(folder):
    # The archived city polygons only refine dimensions at current OSM nodes.
    import io
    import zipfile

    import pyproj
    import shapefile

    z = zipfile.ZipFile(folder / "cross.zip")
    src = zipfile.ZipFile(
        io.BytesIO(z.read(next(n for n in z.namelist() if n.startswith("A004"))))
    )

    def get(ext):
        return io.BytesIO(
            src.read(next(n for n in src.namelist() if n.endswith("." + ext)))
        )

    project = transform(pyproj.CRS.from_wkt(get("prj").read().decode()))
    rd = shapefile.Reader(shp=get("shp"), shx=get("shx"), dbf=get("dbf"))
    polygons = [
        sh.Polygon([project(x, y) for x, y in g.points])
        for g in rd.iterShapes()
        if len(g.points) >= 4
    ]
    tree = sh.STRtree(polygons)

    def width(pt, c, b, w):
        hits = tree.query(pt, predicate="within")
        if len(hits) != 1:
            return
        poly = polygons[hits[0]]
        if not poly.is_valid:
            return
        offsets = [
            ((x - pt.x) * c + (y - pt.y) * b, (y - pt.y) * c - (x - pt.x) * b)
            for x, y in poly.exterior.coords
        ]
        dx, dz = [max(a) - min(a) for a in zip(*offsets)]
        if 2 <= dx <= 7 and 0.6 * w <= dz <= 1.7 * w and poly.area >= 0.6 * dx * dz:
            return round(dx, 1)

    return width


def dividers(src, dst):
    data = []
    for w in (
        osmium.FileProcessor(src, osmium.osm.NODE | osmium.osm.WAY)
        .with_locations("flex_mem")
        .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
        .with_filter(osmium.filter.KeyFilter("barrier"))
    ):
        kind = w.tags["barrier"]
        if kind not in ("guard_rail", "jersey_barrier"):
            continue
        p = [xy(n) for n in w.nodes if n.location.valid()]
        if len(p) > 1 and any(-13000 < x < 25000 and -17000 < z < 15000 for x, z in p):
            data.append([w.id, kind, p])
    dump(dst, data)


def align(folder):
    barriers = json.loads((folder / "medians.json").read_text())
    latest, signals = json.loads((folder / "latest.json").read_text())
    ids = json.loads(Path("scripts/road-ids.json").read_text())
    changes = json.loads(Path("scripts/road-changes.json").read_text())
    checks = json.loads((folder / "pilot.json").read_text())
    pilotNames = {r[0] for r in checks}
    types = {i: kind for _, _, i, _, kind in checks}
    its = lookup([r[:4] for r in checks])
    # Only retain previously reviewed supplements. New national data matches
    # stay local until the publication rights and cross-section are verified.
    approved = {tuple(row) for row in json.loads(
        Path("scripts/road-lane-approvals.json").read_text()
    )}
    topis = lookup(vertices(folder))
    width = crossing_widths(folder)
    stats = Counter()
    details, review = {}, []
    objects = defaultdict(list)
    for i, x, z, light, cross, mark in signals:
        if cross in ("no", "unmarked") or mark == "no":
            continue
        if light or cross == "traffic_signals" or cross in ("marked", "zebra") or mark:
            objects[round(x / 2000), round(z / 2000)].append(
                (
                    x,
                    z,
                    light or cross == "traffic_signals",
                    not light or bool(cross or mark),
                )
            )
    for q in regions():
        id, x, z = q["id"], q["x"], q["z"]
        info = {}
        roads = rows(id)
        geoms = []
        indices = []
        for r, (p, w, name, one, k) in enumerate(roads):
            osm = ids[id][r]
            a = latest.get(str(osm))
            if (
                not a
                or w < 4
                or k in ("pedestrian", "cycleway", "path", "footway", "steps")
                or one != a[2]
            ):
                continue
            p, name = changes.get(id, {}).get(str(r), (p, name))
            line = sh.LineString([(x + u, z + v) for u, v in p])
            if a[5] in ("", "0") and a[6] in ("", "no"):
                geoms.append(line)
                indices.append(r)
            if w < 6:
                continue
            n = a[3] if 1 <= a[3] <= 12 and 2.3 <= w / a[3] <= 5.5 else 0
            if n:
                stats["osm"] += 1
            f = n if one else n // 2 if n % 2 == 0 else 0
            if name in pilotNames:
                pair = [its(line, name, d) for d in ([1] if one else [1, -1])]
                if all(pair):
                    total = sum(s[0] for s in pair)
                    structures = {types[i] for _, i in pair}
                    if a[6] not in ("", "no"):
                        compatible = structures in ({"001"}, {"003"})
                    else:
                        compatible = structures == {"000"} and a[5] in ("", "0")
                    ok = (compatible and 2.3 <= w / total <= 5.5
                          and (a[3] == total or (not a[3] and (id, r, osm, total, pair[0][0]) in approved)))
                    if not compatible:
                        stats["structure_review"] += 1
                    review.append([id, r, name, osm, pair, a[3], w, ok])
                    stats["accepted" if ok else "conflict"] += 1
                    if ok:
                        if not n:
                            stats["filled"] += 1
                        n, f = total, pair[0][0]
            if not f:
                n = 0
            links = []
            for d in [1] if one else [1, -1]:
                result = topis(line, name, d)
                links.append(result[1] if result else None)
            if any(links):
                stats["topis"] += 1
            if n or any(links):
                info[r] = [n, f] + (links if any(links) else [])
        tree = sh.STRtree(geoms)
        fixtures = []
        candidates = (
            objects[round(x / 2000), round(z / 2000)]
            if id != "gangnam"
            else [a for group in objects.values() for a in group]
        )
        for u, v, light, zebra in candidates:
            if max(abs(u - x), abs(v - z)) > 980:
                continue
            p = sh.Point(u, v)
            j = tree.nearest(p)
            if j is None:
                continue
            line = geoms[j]
            if p.distance(line) > 1.1:
                continue
            r = indices[j]
            w = roads[r][1]
            s = line.project(p)
            c, b = tangent(line, s)
            if not (c or b) or w > 35:
                continue
            # Keep adjacent carriageways separate but suppress repeat nodes.
            if any(math.hypot(X - u + x, Z - v + z) < 4 for X, Z, *_ in fixtures):
                continue
            span = width(p, c, b, w) if zebra else None
            if span:
                stats["city"] += 1
            fixtures.append(
                [
                    round(u - x, 2),
                    round(v - z, 2),
                    round(c, 4),
                    round(b, 4),
                    w,
                    int(light),
                    span or (3 if zebra else 0),
                ]
            )
            stats["signals"] += int(light)
            stats["zebras"] += int(zebra)
        rails = []
        for ref, kind, path in barriers:
            if kind == "kerb" or not any(
                max(abs(a - x), abs(b - z)) <= 1100 for a, b in path
            ):
                continue
            for part in parts(path, x, z):
                for a, b in itertools.pairwise(part):
                    ln = sh.LineString([a, b])
                    for t in range(math.ceil(ln.length / 5)):
                        l, h = t * 5, min(ln.length, t * 5 + 5)
                        if h - l < 0.1:
                            continue
                        m = ln.interpolate((l + h) / 2)
                        pt = sh.Point(x + m.x, z + m.y)
                        j = tree.nearest(pt)
                        if j is None:
                            continue
                        line = geoms[j]
                        w = roads[indices[j]][1]
                        c, s = tangent(ln, (l + h) / 2)
                        u, v = tangent(line, line.project(pt))
                        if (
                            w < 6
                            or abs(c * u + s * v) < 0.94
                            or line.distance(pt) > w / 2 + 2
                        ):
                            continue
                        if line.distance(pt) < w / 2 - 0.45 and (
                            roads[indices[j]][3] or line.distance(pt) > 0.55
                        ):
                            continue
                        rails.append(
                            [
                                round(m.x, 2),
                                round(m.y, 2),
                                round(c, 4),
                                round(s, 4),
                                round(h - l, 2),
                                int(kind == "jersey_barrier"),
                            ]
                        )
        stats["rails"] += len(rails)
        details[id] = [info, fixtures, rails]
    dump(folder / "its-check.json", review)
    dump(
        "scripts/road-lane-checks.json",
        [
            [q, r, "missing" if not n else "consistent"]
            for q, r, _, _, _, n, _, ok in review
            if ok
        ],
    )
    dump("scripts/road-details.json", details)
    print(stats, Counter((a[2], a[-1]) for a in review))



def structures(folder):
    """Keep tunnel ways separate from original surface row indices."""
    ids = json.loads(Path("scripts/road-ids.json").read_text())
    endpoints, levels, buried = {}, {}, {}
    reader = (osmium.FileProcessor(folder / "synced.osm.pbf", osmium.osm.NODE | osmium.osm.WAY)
              .with_locations("flex_mem")
              .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
              .with_filter(osmium.filter.KeyFilter("highway")))
    for way in reader:
        t = way.tags
        kind = t["highway"]
        if kind not in WIDTH and not kind.endswith("_link") or t.get("area") == "yes":
            continue
        refs = [n for n in way.nodes if n.location.valid()]
        if len(refs) < 2:
            continue
        if t.get("oneway") == "-1":
            refs.reverse()
        one = t.get("oneway") in ("1", "yes", "true", "-1")
        bridge = t.get("bridge", "no") != "no"
        layer = t.get("layer", "0")
        if t.get("tunnel", "no") == "no":
            if bridge or layer != "0":
                levels[way.id] = int(layer) if bridge and layer.isdigit() and int(layer) else None
            if one and not bridge and layer == "0":
                endpoints[way.id] = (refs[0].ref, refs[-1].ref)
            continue
        if t["tunnel"] not in ("yes", "building_passage") or bridge:
            continue
        path = [xy(n) for n in refs]
        if not any(-13100 < x < 25100 and -17100 < z < 15100 for x, z in path):
            continue
        n = t.get("lanes", "")
        width = round(3.2 * int(n) + .6, 1) if n.isdigit() and 1 <= int(n) <= 10 else WIDTH.get(kind, 5)
        buried[way.id] = (path, width, t.get("name", ""), one, kind,
                          t["tunnel"], refs[0].ref, refs[-1].ref)

    out = {}
    keys = list(buried)
    tree = sh.STRtree([sh.LineString(buried[i][0]) for i in keys])
    for q in regions():
        tile, x, z = q["id"], q["x"], q["z"]
        roads = rows(tile)
        # Missing bridge layers and unmatched rows stay unclassified.
        elevated, starts, ends = {}, defaultdict(list), defaultdict(list)
        for j, osm in enumerate(ids[tile]):
            path, width, _, one, kind = roads[j]
            if not osm or width < 4:
                continue
            if osm in levels:
                elevated[j] = levels[osm]
            if osm in endpoints and one and width >= 6:
                a, b = endpoints[osm]
                starts[a, *path[0]].append(j)
                ends[b, *path[-1]].append(j)
        tunnels, passages, joins = [], [], []
        for k in sorted(tree.query(sh.box(x-1000, z-1000, x+1000, z+1000))):
            osm = keys[k]
            path, w, name, one, kind, tunnel, a, b = buried[osm]
            for p in parts(path, x, z):
                if tunnel == "building_passage":
                    passages.append([p, min(w, 6), name, one, kind, osm])
                    continue
                tunnels.append([p, w, name, one, kind, osm])
                if not one or kind not in ("primary", "secondary", "tertiary", "trunk", "motorway"):
                    continue
                before, after = ends[a, *p[0]], starts[b, *p[-1]]
                if len(before) == len(after) == 1 and before != after:
                    i, j = before[0], after[0]
                    if roads[i][4] == roads[j][4] == kind:
                        joins.append([i, j, len(tunnels)-1])
        counts = Counter(i for a, b, _ in joins for i in (a, b))
        unique = [e for e in joins if counts[e[0]] == counts[e[1]] == 1]
        out[tile] = [elevated, tunnels, passages, unique]
    dump("scripts/road-structures.json", out)
    print("Tunnels, passages and unambiguous one-way continuations",
          [sum(len(r[i]) for r in out.values()) for i in (1, 2, 3)])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(required=True)
    for fn in (extract, dividers):
        command = commands.add_parser(fn.__name__)
        command.add_argument("src")
        command.add_argument("dst")
        command.set_defaults(run=fn)
    for fn in (index, pilot, align, structures):
        command = commands.add_parser(fn.__name__)
        command.add_argument("folder", type=Path)
        command.set_defaults(run=fn)
    args = vars(parser.parse_args())
    run = args.pop("run")
    run(**args)

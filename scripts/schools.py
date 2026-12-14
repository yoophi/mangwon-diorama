"""Regenerate school geometry from public location records, OSM and reference imagery."""

import csv
import json
import math
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from shapely import Point, Polygon, STRtree, box
from shapely.affinity import affine_transform

levels = ["초등학교", "중학교", "고등학교"]
bounds = box(-13000, -17000, 25000, 15000)


def records(path):
    rows = []
    for r in json.loads(Path(path).read_text()):
        x, z = (float(r["LONGITUDE"]) - 126.9035) * 88360, (37.5552 - float(r["LATITUDE"])) * 111000
        if r["OPER_STTUS"] == "운영" and -13000 <= x < 25000 and -17000 <= z < 15000:
            rows.append(
                [r["SCHOOL_ID"], r["SCHOOL_NM"], levels.index(r["SCHOOL_SE"]), r["RDNMADR"].split()[1], x, z]
            )
    assert len({r[0] for r in rows}) == len(rows)
    return sorted(rows)


def survey(path):
    import osmium

    factory = osmium.geom.WKBFactory()
    for a in osmium.FileProcessor(path).with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.AREA)):
        t = dict(a.tags)
        if not (
            t.get("amenity") == "school"
            or t.get("landuse") == "education"
            or t.get("leisure") in ("pitch", "track", "playground")
            or t.get("building") in ("school", "gymnasium")
        ):
            continue
        g = sh.from_wkb(factory.create_multipolygon(a))
        g = affine_transform(g, [88360, 0, 0, -111000, -88360 * 126.9035, 37.5552 * 111000]).buffer(0)
        if g.intersects(bounds):
            yield ("w" if a.from_way() else "r") + str(a.orig_id()), t, g


def normalized(name):
    return (
        name.replace(" ", "").removeprefix("서울").replace("사범대학부속", "사대부").replace("대학교", "대")
    )


def grounds(rows, osm):
    sites = [
        (k, t, p)
        for k, t, p in osm
        if (t.get("amenity") == "school" or t.get("landuse") == "education")
        and 1000 < p.area < 200000
        and "building" not in t
    ]
    index = STRtree([p for _, _, p in sites])
    matched = defaultdict(list)
    for i, (_, name, level, gu, x, z) in enumerate(rows):
        pt = Point(x, z)
        choices = []
        for j in index.query(pt, predicate="dwithin", distance=260):
            key, t, p = sites[j]
            n = normalized(t.get("name", ""))
            same = normalized(name) in n
            distance = pt.distance(p)
            if not same and (
                distance > 35 or (distance > 0 and n and n.endswith("학교") and normalized(name)[:2] not in n)
            ):
                continue
            choices.append((not same, distance, p.area, key, j))
        if choices:
            matched[min(choices)[-1]].append(i)
    return [(sites[j][0], ids, sites[j][2]) for j, ids in matched.items()]


def regions():
    code = """
import {regions} from './src/regions.js'
import {sites} from './src/landmark-sites.js'
import campuses from './src/campuses.json' with {type:'json'}
console.log(JSON.stringify(regions.map(q=>({...q,skip:[
 ...sites.flatMap(s=>s.rows[q.id]||[]),...campuses.flatMap(c=>(c.rows[q.id]||[]).map(r=>r[0]))
]}))))
"""
    tiles = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", code]))
    ids = {q["id"]: q for q in tiles}
    for r in csv.DictReader(Path("scripts/apartments.tsv").read_text().splitlines(), delimiter="\t"):
        for ref in r["rows"].split(","):
            tile, i = ref.split(":")
            ids[tile]["skip"].append(int(i))
    return tiles


def parts(geom, area):
    return [p for p in sh.get_parts(geom) if p.geom_type == "Polygon" and p.area >= area]


def inventory(tiles, sites):
    # Only construct detailed obstacles near a school. Include both sides of seams.
    query = STRtree([g for _, _, g in sites])
    buildings, roads, trees, blocked = [], [], [], []
    for q in tiles:
        tile, x, z = q["id"], q["x"], q["z"]
        skip = set(q["skip"])
        refs = query.query(box(x - 1010, z - 1010, x + 1010, z + 1010))
        if not refs.size:
            continue
        d = json.loads(Path("public/map.json" if tile == "c" else f"public/tiles/{tile}.json").read_bytes())

        def nearby(items, refs=refs, x=x, z=z):
            if not items:
                return
            rects = np.array([(*np.min(p, 0), *np.max(p, 0)) for p, *_ in items])
            keep = np.zeros(len(items), bool)
            for j in refs:
                l, n, r, b = sites[j][2].bounds
                keep |= (
                    (rects[:, 0] < r - x + 18)
                    & (rects[:, 1] < b - z + 18)
                    & (rects[:, 2] > l - x - 18)
                    & (rects[:, 3] > n - z - 18)
                )
            for i in np.nonzero(keep)[0]:
                p, *rest = items[i]
                yield int(i), np.array(p) + [x, z], rest

        for i, coords, rest in nearby(d["buildings"]):
            p = Polygon(coords).buffer(0)
            if p.area > 0:
                buildings.append((tile, i, p, rest, i in skip))
        for _, coords, rest in nearby(d["roads"]):
            if len(coords) >= 2:
                roads.append(sh.LineString(coords).buffer(rest[0] / 2))
        for _, coords, rest in nearby(d["areas"]):
            if rest[0] in (
                "pitch",
                "playground",
                "stadium",
                "parking",
                "water",
                "swimming_pool",
                "sports_centre",
            ):
                blocked.append(Polygon(coords).buffer(0))
        street = d.get("street") if tile != "c" else json.loads(Path("public/trees.json").read_bytes())
        for a, b, *_ in street + d.get("trees", []):
            trees.append([a + x, b + z])
    return buildings, roads, trees, blocked


# World Imagery Web Mercator samples on a 1 m grid. No imagery in the output.
def sample(g, views):
    from PIL import Image

    l, n, r, b = g.bounds
    z, x = np.mgrid[math.floor(n) - 3 : math.ceil(b) + 4, math.floor(l) - 3 : math.ceil(r) + 4]
    scale = 2**24
    u = ((126.9035 + x / 88360 + 180) * scale / 180).astype(int)
    v = ((1 - np.arcsinh(np.tan(np.radians(37.5552 - z / 111000))) / np.pi) * scale).astype(int)
    rgb = np.zeros((*x.shape, 3), np.float32)
    for i in np.unique(u // 256):
        for j in np.unique(v // 256):
            path = views / f"{i}-{j}.jpg"
            if not path.exists():
                continue
            take = (u // 256 == i) & (v // 256 == j)
            rgb[take] = np.asarray(Image.open(path).convert("RGB"))[v[take] % 256, u[take] % 256]
    return x, z, rgb


def landscape(g, views, pitches, obstacles, exclusions, fenced):
    import cv2
    from scipy.ndimage import uniform_filter as mean

    x, z, rgb = sample(g, views)
    r, v, b = rgb.transpose(2, 0, 1)
    lum = rgb.mean(2)
    valid = lum > 5
    if not valid.any():
        return [], []
    rough = np.sqrt(np.maximum(0, mean(lum**2, 7) - mean(lum, 7) ** 2))
    inside = sh.contains_xy(g, x, z)
    green = (v > r + 10) & (v > b + 7)
    dirt = (r > b + 23) & (r > v + 5) & (v > b + 7) & (r > 128)
    clay = (r > v + 30) & (v < b + 15) & (r > b + 20)
    blue = (b > r + 14) & (b > v + 3)
    surfaces = [("sand", dirt), ("grass", green), ("clay", clay), ("blue", blue)]

    def tone(mask):
        # Robust median removes lines and shadows. Mix with a daylight swatch.
        a = np.median(rgb[mask], axis=0)
        weights = [(int((mask & m).sum()), key) for key, m in surfaces]
        count, key = max(weights)
        if count < mask.sum() * 0.35:
            key = "hard"
        neutral = {
            "grass": [88, 152, 97],
            "sand": [221, 188, 140],
            "blue": [85, 150, 172],
            "clay": [183, 104, 78],
            "hard": [165, 163, 149],
        }[key]
        color = np.rint(0.72 * np.array(neutral) + 0.28 * a)
        return key, "#{:02x}{:02x}{:02x}".format(*tuple(color.astype(int)))

    fields = []
    usable = g.difference(obstacles.buffer(1.1))
    for k, p in sorted(pitches, key=lambda item: -item[1].area):
        for cut in parts(p.intersection(usable), 180):
            if cut.area < 0.55 * p.area or cut.interiors:
                continue
            mask = sh.contains_xy(cut.buffer(-2), x, z) & valid
            if mask.sum() < 70:
                continue
            fields.append((cut, *tone(mask), k))
            usable = usable.difference(cut.buffer(1))
    # Unmapped yards need a contiguous area of uniform sand or turf. Avoid
    # guessing courts on adjacent land when the school fence is unknown.
    if fenced:
        free = sh.contains_xy(usable, x, z)
        for kind, mask in surfaces[:2]:
            hits = (free & mask & (rough < 16) & (lum > 24)).astype("uint8")
            closed = cv2.morphologyEx(hits, cv2.MORPH_CLOSE, np.ones((5, 5), "uint8"))
            opened = cv2.morphologyEx(closed, cv2.MORPH_OPEN, np.ones((10, 10), "uint8"))
            for c in cv2.findContours(opened, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]:
                if cv2.contourArea(c) < 500:
                    continue
                poly = Polygon(c[:, 0] + [x.min(), z.min()]).buffer(0).simplify(2.8)
                for cut in parts(poly.intersection(usable), 500):
                    if cut.interiors or cut.area < cut.minimum_rotated_rectangle.area * 0.52:
                        continue
                    use = sh.contains_xy(cut, x, z)
                    if use.sum() < 500 or hits[use].mean() < 0.51:
                        continue
                    fields.append((cut, *tone(use), "image"))
                    usable = usable.difference(cut.buffer(1))
    if not fenced:
        return fields, []
    # Tree candidates need irregular luminance and a locally dominant green
    # canopy. Flat dark turf alone must not contribute.
    canopy = mean(((v > r + 5) & (v > b + 7) & (lum < 124) & valid).astype("f"), 7)
    score = mean(canopy * np.clip((rough - 6) / 15, 0, 1), 5)
    margin = usable.buffer(-3.5).difference(exclusions)
    ok = (score > 0.29) & (canopy > 0.42) & inside & sh.contains_xy(margin, x, z)
    maxima = cv2.dilate(np.where(ok, score, 0), np.ones((7, 7), "uint8"))
    j, i = np.where(ok & (score == maxima))
    trees = []
    for a, h in sorted(zip(j, i), key=lambda pair: -score[pair]):
        pt = [int(x[a, h]), int(z[a, h]), round(float(2 + 1.4 * score[a, h]), 1)]
        if all((X - pt[0]) ** 2 + (Z - pt[1]) ** 2 >= 49 for X, Z, _ in trees):
            trees.append(pt)
    return fields, trees


def ring(p, q):
    coords = np.array(p.exterior.coords[:-1]) - [q["x"], q["z"]]
    if p.exterior.is_ccw:
        coords = coords[::-1]
    return np.round(coords, 2).tolist()


def shell(p, q):
    # True inward offsets preserve re-entrant courtyards and stair wings.
    if p.area < 260:
        return None
    inner = max(parts(p.buffer(-1.35, join_style="mitre"), 90), key=lambda r: r.area, default=None)
    if inner is None or inner.interiors:
        return None
    roof = inner.simplify(0.32)
    points = ring(roof, q)
    shape = Polygon(points)
    if shape.is_valid and p.contains(Polygon(np.array(points) + [q["x"], q["z"]])):
        return points


def generate(rows, osm, sites, tiles, buildings, roads, trees, blocked, views):
    tilemap = {q["id"]: q for q in tiles}
    boxes = [box(q["x"] - 1000, q["z"] - 1000, q["x"] + 1000, q["z"] + 1000) for q in tiles]
    tile_index = STRtree(boxes)
    output = defaultdict(lambda: {"rows": [], "fields": [], "trees": []})
    pitches = [(k, p) for k, t, p in osm if t.get("leisure") == "pitch" and p.area > 180]
    # Small, partly shaded courts missed by the spectral area threshold.
    # These are image traces, not assumed standard-size fields.
    pitches.extend(
        ("trace", Polygon(path))
        for path in [
            [(-239, -602), (-219, -613), (-208, -587), (-229, -577)],
            [(783, -539), (845, -554), (850, -533), (793, -519)],
            [(834, -460), (876, -471), (880, -453), (840, -442)],
        ]
    )
    schools = [(k, t, p) for k, t, p in osm if "building" in t and p.area > 100]
    oi = STRtree([p for _, _, p in schools])
    pi = STRtree([p for _, p in pitches])
    bi = STRtree([b[2] for b in buildings])
    ri, ti, ai = STRtree(roads), STRtree(sh.points(trees)), STRtree(blocked)
    # Supplemental roofs are limited to gaps in the atlas. Subtract all
    # existing footprints, including owners managed by a different layer.
    traces = json.loads(Path("scripts/school-traces.json").read_text())
    supplements = []
    for name, (origin, path) in traces.items():
        ids = [i for i, r in enumerate(rows) if r[1] == name and Point(*r[4:]).distance(Point(*origin)) < 250]
        if name == "옥길새길중학교":
            ids.extend(i for i, r in enumerate(rows) if r[1] == "옥길새길고등학교")
        assert ids and Polygon(path).is_valid, name
        supplements.append((ids, Polygon(np.array(path) + origin), "image"))
    coords = np.array([r[4:] for r in rows])
    for ref, t, p in schools:
        if p.area < 420 or p.area > 8500:
            continue
        candidates = [
            (p.distance(Point(*rows[i][4:])), int(i))
            for i in np.where((np.abs(coords - p.centroid.coords[0]) < 200).all(1))[0]
        ]
        if not candidates:
            continue
        best = min(candidates)[0]
        if best > 18 and ref != "r8927161":
            continue
        ids = [i for d, i in candidates if d <= best + 3]
        named = [i for i in ids if normalized(rows[i][1]) in normalized(t.get("name", ""))]
        if named:
            ids = named
        elif best > 6 and ref != "r8927161":
            continue
        supplements.append((ids, p, ref))
    extra = []
    for ids, p, ref in supplements:
        touching = [buildings[j][2] for j in bi.query(p, predicate="intersects")]
        occupied = sh.union_all(touching + [b for b in extra if b.intersects(p)])
        if p.intersection(occupied).area > 0.23 * p.area:
            continue
        streets = sh.union_all([roads[j] for j in ri.query(p, predicate="intersects")])
        shape = p.difference(occupied.buffer(0.5)).difference(streets.buffer(0.25)).intersection(bounds)
        for part in parts(shape, 180):
            if part.interiors:
                # Split courtyards through the void, never cover them with a cap.
                cut = Polygon(part.interiors[0]).representative_point().x
                halves = [
                    part.intersection(box(l, -17000, r, 15000)) for l, r in [(-13000, cut), (cut, 25000)]
                ]
            else:
                halves = [part]
            for piece in halves:
                for j in tile_index.query(piece, predicate="intersects"):
                    q = tiles[j]
                    for wing in parts(piece.intersection(boxes[j]), 30):
                        if wing.interiors:
                            continue
                        points = ring(wing, q)
                        shape = Polygon(np.array(points) + [q["x"], q["z"]])
                        if not shape.is_valid:
                            continue
                        extra.append(shape)
                        info = {"schools": ids, "outline": points, "source": ref}
                        top = shell(shape, q)
                        if top:
                            info["top"] = top
                        output[q["id"]]["rows"].append(info)
    additions = STRtree(extra)
    # Some OSM school areas cover just the playing field. Reviewed main
    # wings on either side of those fences, including single shared shells.
    overrides = {
        ("x-5z2", 7): ["부천대명초등학교"],
        ("x-5z2", 12): ["부천대명초등학교"],
        ("x-5z1", 37): ["덕산중학교"],
        ("x0z-3", 2919): ["은평고등학교"],
        ("x-1z2", 421): ["서울목운초등학교", "목운중학교"],
        ("x6z-1", 1745): ["서울마장초등학교", "마장중학교"],
        ("x-6z4", 51): ["경기경영고등학교", "정명고등학교"],
        ("x4z7", 546): ["과천여자고등학교"],
        ("x11z4", 599): ["위례솔중학교"],
        ("x11z4", 509): ["서울위례솔초등학교"],
    }
    assigned = set()
    grove = set()
    claimed = []
    for key, ids, g in sites:
        if key == "w418647656":
            g = g.difference(next(p for k, _, p in sites if k == "w529592583"))
        g = g.intersection(bounds)
        refs = [Point(*rows[i][-2:]) for i in ids]
        near = sh.union_all([g] + [pt.buffer(45) for pt in refs])
        bs = [buildings[j] for j in sorted(bi.query(near, predicate="dwithin", distance=8))]
        os = [schools[j] for j in sorted(oi.query(near, predicate="intersects"))]
        mats = [
            pitches[j]
            for j in sorted(pi.query(g, predicate="intersects"))
            if g.contains(pitches[j][1].centroid)
        ]
        if not key:
            mats = [
                item
                for item in mats
                if item[1].distance(refs[0]) < 55 and not any(item[1].intersects(p) for p in claimed)
            ]
            if mats:
                g = sh.union_all([p for _, p in mats]).buffer(2).intersection(g)
        taken = []
        for tile, i, p, rest, skip in bs:
            if p.area < 95 or p.geom_type != "Polygon" or p.interiors:
                continue
            frac = p.intersection(g).area / p.area if key else 0
            d = min(pt.distance(p) for pt in refs)
            match = max(
                ((poly.intersection(p).area / max(poly.area, p.area), k, t, poly) for k, t, poly in os),
                key=lambda m: m[0],
                default=(0, None, {}, None),
            )
            overlap, ref, t, poly = match
            use = rest[3]
            if use == "공동주택" and (rest[0] > 8 or overlap < 0.6):
                continue
            review = overrides.get((tile, i))
            if review:
                if not any(rows[j][1] in review for j in ids):
                    continue
            elif not key:
                if d > 42 or (overlap < 0.5 and use != "교육연구시설" and (d > 22 or p.area < 290)):
                    continue
            elif frac < 0.62 and not (
                d < 12 and (use == "교육연구시설" or overlap > 0.55 or (frac > 0.4 and p.area > 450))
            ):
                continue
            if (
                use not in ("교육연구시설", "운동시설", "")
                and overlap < 0.52
                and (frac < 0.9 or p.area < 330)
                and not (p.area >= 440 and d < 10 and use in ("창고시설", "제1종근린생활시설"))
            ):
                continue
            if skip or (tile, i) in assigned:
                continue
            assigned.add((tile, i))
            named = [j for j in ids if normalized(rows[j][1]) in normalized(t.get("name", ""))]
            candidates = named if named and overlap > 0.54 else ids
            dist = min(p.distance(Point(*rows[j][-2:])) for j in candidates)
            members = [j for j in candidates if p.distance(Point(*rows[j][-2:])) < dist + 10]
            if review:
                members = [
                    min(
                        (j for j, r in enumerate(rows) if r[1] == name),
                        key=lambda j: p.distance(Point(*rows[j][4:])),
                    )
                    for name in review
                ]
            # Ambiguous shared wings carry all names and a common palette.
            q = tilemap[tile]
            info = {"i": i, "schools": members}
            if overlap > 0.55:
                info["osm"] = ref
                floors = t.get("building:levels", "")
                if not rest[0] and floors.isdigit() and 1 <= int(floors) <= 10:
                    info["floors"] = int(floors)
            if (
                overlap > 0.86
                and poly.geom_type == "Polygon"
                and not poly.interiors
                and boxes[tiles.index(q)].contains(poly)
            ):
                # Only adopt a more detailed outline when its added area is clear.
                new = poly.simplify(0.25)
                if (
                    len(new.exterior.coords) > len(p.exterior.coords) + 2
                    and new.hausdorff_distance(p) < 4
                    and not any(new.intersection(b[2]).area > 0.1 for b in bs if b[:2] != (tile, i))
                ):
                    points = ring(new, q)
                    updated = Polygon(np.array(points) + [q["x"], q["z"]])
                    if updated.is_valid:
                        info["outline"] = points
                        p = updated
            top = shell(p, q)
            if top:
                info["top"] = top
            output[tile]["rows"].append(info)
            taken.append(p)
        if not taken and not mats and not key:
            continue
        obstacles = sh.union_all(
            [b[2] for b in bs]
            + taken
            + [extra[j] for j in additions.query(g, predicate="dwithin", distance=8)]
            + [roads[j] for j in ri.query(g, predicate="dwithin", distance=8)]
        )
        exclusions = sh.union_all(
            [blocked[j].buffer(3.6) for j in ai.query(g, predicate="dwithin", distance=6)]
            + [ti.geometries[j].buffer(6) for j in ti.query(g, predicate="dwithin", distance=7)]
        )
        fields, points = landscape(g, views, mats, obstacles, exclusions, key)
        previous = STRtree(claimed) if fields else None
        for p, kind, tint, source in fields:
            if any(p.intersection(claimed[j]).area > 1 for j in previous.query(p)):
                continue
            for j in tile_index.query(p, predicate="intersects"):
                q = tiles[j]
                for piece in parts(p.intersection(boxes[j]), 1):
                    path = ring(piece, q)
                    if len(path) >= 3 and Polygon(path).is_valid:
                        output[q["id"]]["fields"].append([path, kind, tint, source, ids])
            claimed.append(p)
        for x, z, r in points:
            if any((x + i, z + j) in grove for i in range(-6, 7) for j in range(-6, 7) if i * i + j * j < 49):
                continue
            grove.add((x, z))
            for j in tile_index.query(Point(x, z)):
                q = tiles[j]
                a, b = x - q["x"], z - q["z"]
                if -1000 <= a < 1000 and -1000 <= b < 1000:
                    output[q["id"]]["trees"].append([a, b, r])
    return output


def donggyo_yard(rows, out):
    # Shadows of the south frontage truncate the segmented sand patch.
    # Keep the surveyed court clear of crowns, including across the gate.
    school = next(i for i, r in enumerate(rows) if r[0] == "B000001934")
    tile = out["c"]
    field, = (f for f in tile["fields"] if f[4] == [school])
    field[:4] = [
        [[-97,-278],[-85,-286],[-78,-288],[-59,-298],[-42,-309],[-30,-288],
         [-31,-281],[-38,-276],[-54,-269],[-86,-259],[-89,-261]],
        "sand", "#e6c994", "trace",
    ]
    south = Polygon([(-110,-286),(-49,-325),(-10,-268),(-88,-248)])
    tile["trees"] = [p for p in tile["trees"] if not south.covers(Point(*p[:2]))]
    tile["trees"].extend([
        [-103,-284,3.1],[-99,-274,3.2],[-95,-265,3.0],
        [-85,-254,3.2],[-77,-256,2.9],[-69,-258,2.6],
        [-43,-264,3.2],[-35,-266,2.7],[-27,-269,3.1],[-18,-271,2.8],
        [-23,-280,3.2],[-26,-289,2.6],[-31,-298,3.0],
    ])


def write(rows, out):
    donggyo_yard(rows, out)
    def save(path, items, start, end):
        Path(path).write_text(start + "\n" + ",\n".join(items) + "\n" + end + "\n")

    def encode(v):
        return json.dumps(v, ensure_ascii=False, separators=(",", ":"))

    save(
        "scripts/school-sites.json",
        [encode(tile) + ":" + encode(v) for tile, v in sorted(out.items())],
        "{",
        "}",
    )
    save(
        "src/school-directory.json",
        [encode([key, name, level, gu, round(x, 1), round(z, 1)]) for key, name, level, gu, x, z in rows],
        "[",
        "]",
    )


if __name__ == "__main__":
    rows = records(sys.argv[1])
    osm = list(survey(sys.argv[2]))
    sites = grounds(rows, osm)
    hit = {i for _, ids, _ in sites for i in ids}
    sites.extend((None, [i], Point(x, z).buffer(125)) for i, (*_, x, z) in enumerate(rows) if i not in hit)
    tiles = regions()
    out = generate(rows, osm, sites, tiles, *inventory(tiles, sites), Path(sys.argv[3]))
    write(rows, out)

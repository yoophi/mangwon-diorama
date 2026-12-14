"""Generate wall and bay references from the SEMAS shop ZIP and built map tiles."""
import csv
import io
import json
import math
import re
import subprocess
import sys
import unicodedata
import zipfile
from array import array
from collections import Counter, defaultdict
from pathlib import Path

from shapely import LineString, Point, Polygon, STRtree


def brand(name, branch=""):
    s = re.sub(r"[\s()\-]", "", unicodedata.normalize("NFKC", name + branch).upper())
    if ("씨유" in s and "씨유통" not in s) or "CU" in s or s.startswith(("비지에프리테일", "비지에프휴먼넷")):
        return "CU"
    if re.search("세븐일레븐|7ELEVEN|코리아세븐", s) or (name.startswith("세븐") and branch == "코리아"):
        return "7-ELEVEN"
    if re.search("(GS|지에스)(25|이십오)", s):
        return "GS25"


CHAINS = {
    "emart24": ("이마트24", "EMART24"),
    "STARBUCKS": ("스타벅스", "STARBUCKS"),
    "McDonald's": ("맥도날드", "MCDONALD"),
    "LOTTERIA": ("롯데리아", "LOTTERIA"),
    "BURGER KING": ("버거킹", "BURGERKING"),
    "KFC": ("케이에프씨", "KFC"),
}


def chain(name):
    s = re.sub(r"[\s()\-]", "", unicodedata.normalize("NFKC", name).upper())
    return next((key for key, aliases in CHAINS.items() if any(alias in s for alias in aliases)), None)


def outlets(path):
    # Only use mapped outlets as evidence for SEMAS rows. A bus stop or a
    # rental station named after the café is not an additional storefront.
    import osmium
    nodes = osmium.FileProcessor(path).with_filter(osmium.filter.EntityFilter(osmium.osm.NODE))
    for node in nodes:
        tags = node.tags
        if tags.get("amenity") not in {"cafe", "fast_food", "restaurant"} and tags.get("shop") != "convenience":
            continue
        label = chain(tags.get("brand", "")) or chain(tags.get("name", ""))
        if label:
            yield label, Point((node.location.lon-126.9035)*88360, (37.5552-node.location.lat)*111000), tags.get("level", "")


def stores(path):
    with zipfile.ZipFile(path) as archive:
        for name in sorted(archive.namelist()):
            if not re.search(r"_(서울|경기|인천)_\d+\.csv$", name):
                continue
            stream = io.TextIOWrapper(archive.open(name), encoding="utf-8-sig")
            for r in csv.DictReader(stream):
                kind = r["상권업종소분류명"]
                if not r["경도"] or not r["위도"]:
                    continue
                if kind not in {"편의점", "슈퍼마켓", "카페", "피자", "버거", "치킨", "경양식", "백반/한정식",
                                "빵/도넛", "그 외 기타 상품 전문 소매업"}:
                    continue
                title = r["상호명"] + r["지점명"]
                label = chain(title)
                if label == "emart24" and kind not in {"편의점", "슈퍼마켓"}:
                    continue
                if label == "STARBUCKS" and kind != "카페":
                    continue
                if not label and kind == "편의점":
                    label = brand(r["상호명"], r["지점명"])
                if not label:
                    continue
                x = (float(r["경도"]) - 126.9035) * 88360
                z = (37.5552 - float(r["위도"])) * 111000
                if label and -13000 <= x < 25000 and -17000 <= z < 15000:
                    yield label, r["층정보"].strip(), Point(x, z), r["상가업소번호"]


def inventory(regions):
    # Use the same row order and exclusion list as the detail renderer.
    shapes, owners, paths, penalties, shops = [], [], [], [], defaultdict(list)
    terrain = {}
    for q in regions:
        key, x, z = q["id"], q["x"], q["z"]
        d = json.loads(Path("dist/map.json" if key == "c" else f"dist/tiles/{key}.json").read_bytes())
        terrain[key] = [array("f", row) for row in d["terrain"]]
        if key == "c":
            for item in ("guide", "walks"):
                d[item] = json.loads(Path(f"public/{item}.json").read_bytes())
        excluded = set(q["skip"]) | set(map(int, d.get("apartments", {})))
        for i, row in enumerate(d["buildings"]):
            poly = Polygon([(u+x, v+z) for u, v in row[0]])
            shapes.append(poly)
            # These standalone models bypass the shared landmark registry (metro-chunks.js).
            special = ((key == "x2z2" and row[1] == 60 and poly.contains(Point(x-752.69, z-75.99)))
                       or (key == "x9z2" and row[1] == 123 and row[3] == 555)
                       or (len(row) > 5 and row[5] == "서울월드컵경기장"))
            if special or i in excluded or (len(row) > 6 and row[6]) or not poly.is_valid:
                owners.append(None)
            else:
                owners.append((key, i, row[1] or 2, row[3], x, z))
        for kind, name, u, v, *_ in d["guide"]:
            if kind == "편의점" and (label := brand(name)):
                shops[label].append(Point(u+x, v+z))
        # Prefer mapped pavement. Use the near road edge when a sidewalk is missing.
        for kind, line, *_ in d["walks"]:
            if len(line) >= 2:
                paths.append(LineString([(u+x, v+z) for u, v in line]))
                penalties.append((0, 0))
        for line, width, _, _, kind, *_ in d["roads"]:
            if kind in {"residential", "living_street", "service", "tertiary", "secondary",
                        "primary", "unclassified", "pedestrian", "footway", "path"} and len(line) >= 2:
                paths.append(LineString([(u+x, v+z) for u, v in line]))
                penalties.append((width/2, 4 if kind == "service" else 2))
    return terrain, STRtree(shapes), owners, STRtree(paths), penalties, {k: STRtree(v) for k, v in shops.items()}


def clearance(grid, poly, ox, oz, levels, height):
    # Both the atlas and the 500 m streaming cell use the mean vertex elevation.
    # The latter clamps vertices to the owning cell before sampling its grid.
    vertices = [(x-ox, z-oz) for x, z in list(poly.exterior.coords)[:-1]]
    def cell(axis):
        mean = sum(p[axis] for p in vertices)/len(vertices)
        return min(500, max(-1000, 500*math.floor(mean/500)))
    def sample(x, z, left=-1000, north=-1000, size=2000):
        u = (max(left, min(left+size, x))+1000)*128/2000
        v = (max(north, min(north+size, z))+1000)*128/2000
        i, j = min(127, int(u)), min(127, int(v))
        def row(k):
            return grid[k][i]*(1-u+i)+grid[k][i+1]*(u-i)
        return row(j)*(1-v+j)+row(j+1)*(v-j)
    frames = [(), (cell(0), cell(1), 500)]
    bases = [sum(sample(x, z, *frame) for x, z in vertices)/len(vertices) for frame in frames]
    rise = ((height or levels*3.18+.5)+.03)/levels
    def fits(x, z, width):
        bottom = -.35+min(4.35, rise)-.05-min(width/5, rise*.245)
        return all(1.67 <= base+bottom-sample(x-ox, z-oz, *frame) <= 3.95
                   for base, frame in zip(bases, frames))
    return fits


def frontage(poly, anchor, buildings, streets, penalties, fits, occupied):
    # Local coordinates run east/south. The left normal of a clockwise ring is outside.
    ring = poly.exterior
    sign = -1 if ring.is_ccw else 1
    options = []
    for edge, ((a, b), (u, v)) in enumerate(zip(ring.coords, list(ring.coords)[1:])):
        length = math.hypot(u-a, v-b)
        if length < 2.5:
            continue
        dx, dz = (u-a)/length, (v-b)/length
        nx, nz = -dz*sign, dx*sign
        count = max(1, math.floor(length/3.8+.5))
        width = min(4.2, length/count-.24)
        # Test several bays near the shop rather than stretching one sign across a podium.
        closest = max(0, min(count-1, int(((anchor.x-a)*dx+(anchor.y-b)*dz)*count/length)))
        for bay in range(max(0, closest-2), min(count, closest+3)):
            along = (bay+.5)*length/count
            x, z = a+dx*along, b+dz*along
            def point(offset, t=0):
                return x+nx*offset+dx*t, z+nz*offset+dz*t
            ray = LineString([point(.03), point(38)])
            gap = math.hypot(anchor.x-x, anchor.y-z)
            for j in streets.query(ray, predicate="intersects"):
                radius, extra = penalties[j]
                dist = .03 + Point(ray.coords[0]).distance(streets.geometries[j].intersection(ray))
                walk = max(.6, dist-radius)
                if walk > 24:
                    continue
                cost = walk+extra+gap*.66
                options.append((cost, edge, bay, width, x, z, dx, dz, nx, nz, walk, extra))
    for _, edge, bay, width, x, z, dx, dz, nx, nz, walk, extra in sorted(options):
        # Reject blocked sightlines, internal corners and tile seams.
        if not fits(x, z, width):
            continue
        def corner(side, d):
            return x+nx*d+dx*side, z+nz*d+dz*side
        corners = [corner(s*width/2, d) for s, d in [(-1,.01),(1,.01),(1,.32),(-1,.32)]]
        panel = Polygon(corners)
        if any(panel.distance(other) < .10 for other in occupied):
            continue
        if buildings.query(panel, predicate="intersects").size:
            continue
        if buildings.query(LineString([corner(0,.02), corner(0,walk)]), predicate="intersects").size:
            continue
        occupied.append(panel)
        return edge, bay, x, z, extra == 0


def line_lengths(poly, edge, bay, buildings, streets, penalties, fits):
    """Extend the blank pattern along the same wall, stopping at the first gap."""
    ring = poly.exterior
    a, b = ring.coords[edge]
    u, v = ring.coords[edge+1]
    length = math.hypot(u-a, v-b)
    pitch = length/max(1, math.floor(length/3.8+.5))
    along, width = (bay+.5)*pitch, min(4.2, pitch-.24)
    dx, dz = (u-a)/length, (v-b)/length
    nx, nz = (dz, -dx) if ring.is_ccw else (-dz, dx)

    def point(t, offset):
        return a+dx*t+nx*offset, b+dz*t+nz*offset

    def facing(t):
        # A walking route alone does not establish a street frontage.
        start = point(t, .03)
        ray = LineString([start, point(t, 38)])
        for j in streets.query(ray, predicate="intersects"):
            radius, extra = penalties[j]
            if not extra:
                continue
            road = streets.geometries[j]
            distance = .03 + Point(start).distance(road.intersection(ray))
            gap = max(.6, distance-radius)
            if gap <= 24 and not buildings.query(LineString([start, point(t, gap)]),
                                                 predicate="intersects").size:
                return True
        return False

    def extend(direction, end):
        start = along+direction*width/2
        available = (end-start)*direction
        # A long podium can span many tenants. Keep the logo in its own bay
        # and carry the unlettered band into at most one adjacent bay per side.
        if length > 16 or poly.area >= 600:
            available = min(available, pitch)
        if available < .45:
            return 0
        end = start+direction*available
        steps = math.ceil(available/1.25)
        last = start
        for k in range(1, steps+1):
            t = start+(end-start)*k/steps
            if not fits(*point(t, 0), width) or not facing((last+t)/2):
                break
            strip = Polygon([point(last, .01), point(t, .01), point(t, .32), point(last, .32)])
            if buildings.query(strip, predicate="intersects").size:
                break
            last = t
        return math.floor(abs(last-start)*100)

    if not facing(along):
        return []
    left, right = extend(-1, .12), extend(1, length-.12)
    return [left, right] if left or right else []


def generate(records, regions, mapped):
    terrain, buildings, owners, streets, penalties, shops = inventory(regions)
    basement = set()
    for label, points in mapped.items():
        shops[label] = STRtree([pt for pt, _ in points])
        basement.update((label, pt) for pt, level in points if level in {"-1", "-2", "-3"})
    result, occupied = defaultdict(list), defaultdict(list)
    stats, candidates = Counter(), defaultdict(dict)
    known = {(label, pt) for label, raw, pt, _ in records if raw}
    # Confirmed storeys take precedence over duplicates without a floor number.
    for label, raw, pt, _ in sorted(records, key=lambda r: (not r[1], r[3])):
        stats[label] += 1
        if raw and (not raw.isdecimal() or int(raw) < 1):
            stats["underground"] += 1
            continue
        if not raw and (label, pt) in known:
            stats["duplicate"] += 1
            continue
        floor = int(raw or 1)
        index = shops[label]
        near = sorted((pt.distance(index.geometries[j]), j) for j in index.query(pt, predicate="dwithin", distance=28))
        hits = buildings.query(pt, predicate="within")
        if not hits.size:
            # Only accept a displaced point if there is one unambiguous wall close by.
            hits = buildings.query(pt, predicate="dwithin", distance=2.5)
        if len(hits) != 1 or owners[hits[0]] is None:
            stats["unassigned"] += 1
            continue
        key, i, levels, height, ox, oz = owners[hits[0]]
        poly = buildings.geometries[hits[0]]
        if floor > levels or (height and (height/levels < 2.25 or (floor > 1 and height/levels > 7))):
            stats["height"] += 1
            continue
        anchor = next((index.geometries[j] for _, j in near if poly.distance(index.geometries[j]) <= 1.8), pt)
        if not raw and poly.area > 1500 and anchor is pt:
            stats["uncertain"] += 1
            continue
        if (label, anchor) in basement and not raw:
            stats["underground"] += 1
            continue
        # A restaurant and a convenience store can occupy distinct bays on the same floor.
        group = candidates[int(hits[0]), floor, label if label in CHAINS else ""]
        if label in group:
            stats["duplicate"] += 1
            continue
        group[label] = raw, anchor, anchor is not pt
    # Count across floors, including competing brands and known neighbourhood shops.
    occupancy = Counter()
    for (idx, _, _), group in candidates.items():
        occupancy[owners[idx][:2]] += len(group)
    for shop in json.loads(Path("public/places.json").read_bytes()):
        occupancy["c", shop["index"]] += 1
    # Never settle a brand conflict by the ordering of business IDs.
    for (idx, floor, category), group in sorted(candidates.items()):
        # Do not overwrite a previously modelled convenience sign at a shared
        # address. A second convenience store needs a distinct mapped position.
        if category == "emart24" and (original := candidates.get((idx, floor, ""))):
            _, pos, mapped_store = group["emart24"]
            if not mapped_store or any(pos.distance(pt) < 4 for _, pt, _ in original.values()):
                stats["conflict"] += 1
                continue
        matches = [k for k, (_, _, corroborated) in group.items() if corroborated]
        if len(group) > 1 and len(matches) != 1:
            stats["conflict"] += len(group)
            continue
        stats["conflict"] += len(group)-1
        label = matches[0] if matches else next(iter(group))
        raw, anchor, corroborated = group[label]
        key, i, levels, height, ox, oz = owners[idx]
        poly = buildings.geometries[idx]
        fits = clearance(terrain[key], poly, ox, oz, levels, height)
        place = frontage(poly, anchor, buildings, streets, penalties, fits, occupied[idx, floor])
        if not place:
            stats["blocked"] += 1
            continue
        edge, bay, x, z, walk = place
        if (abs(x-ox) >= 999.99 or abs(z-oz) >= 999.99):
            stats["seam"] += 1
            continue
        strips = []
        if occupancy[key, i] == 1:
            strips = line_lengths(poly, edge, bay, buildings, streets, penalties, fits)
        # Surveyed corner entrance in Mangwon. The generic nearest-wall ray
        # finds the right wing, but the logo belongs over the chamfered door.
        if (key, i, label, floor) == ("c", 1062, "CU", 1) and occupancy[key, i] == 1:
            edge, bay = 3, 0
            (a, b), (u, v) = poly.exterior.coords[edge:edge+2]
            x, z = (a+u)/2, (b+v)/2
            assert math.hypot(x-ox+264.515, z-oz+.825) < .01
            strips = [0, 0, "corner"]
        if strips:
            stats["line "+label] += 1
            stats["sides"] += 2 if strips[-1] == "corner" else sum(n > 0 for n in strips)
        result[key].append([i, edge, bay, label, floor if raw else 0, round(x-ox, 2), round(z-oz, 2), *strips])
        stats["walk" if walk else "road"] += 1
        stats["osm"] += corroborated
        stats["installed "+label] += 1
        stats["above" if floor > 1 else "first" if raw else "inferred"] += 1
    print(stats)
    return result


if __name__ == "__main__":
    code = """
import {regions} from './src/regions.js'
import {sites,gangnamLandmarks} from './src/landmark-sites.js'
import {gangnamOrigin} from './src/city-sites.js'
import campuses from './src/campuses.json' with {type:'json'}
const city=regions.map(q=>({...q,skip:[
 ...sites.flatMap(s=>s.rows[q.id]||[]),...campuses.flatMap(c=>(c.rows[q.id]||[]).map(r=>r[0]))
]}))
const [x,z]=gangnamOrigin
console.log(JSON.stringify([city,{id:'gangnam',x,z,skip:gangnamLandmarks.flatMap(s=>s.rows.gangnam||[])}]))
"""
    city, solo = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", code]))
    records = list(stores(sys.argv[1]))
    mapped = defaultdict(list, {key: [] for key in CHAINS})
    for label, pt, level in outlets(sys.argv[2]):
        mapped[label].append((pt, level))
    result = generate(records, city, mapped)
    # The independent Gangnam view has its own local origin, buildings and row IDs.
    local = [r for r in records if abs(r[2].x-solo["x"]) < 1000 and abs(r[2].y-solo["z"]) < 1000]
    result.update(generate(local, [solo], mapped))
    rows = [json.dumps(k)+":"+json.dumps(sorted(v), separators=(",", ":")) for k,v in sorted(result.items())]
    Path("scripts/store-signs.json").write_text("{\n"+",\n".join(rows)+"\n}\n")

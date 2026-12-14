"""Preview one site in seoul-tour world metres. No downloads or map writes."""
import argparse
import json
import math
from pathlib import Path
import sys

import shapely as sh
from PIL import Image


def tile(x, z):
    # Same Web Mercator pixels as schools.sample, converted to zoom 17 tile IDs.
    lat = math.radians(37.5552 - z / 111000)
    return (int((306.9035 + x / 88360) / 360 * 2**17),
            int((1 - math.asinh(math.tan(lat)) / math.pi) * 2**16))


def check_views(site, views):
    # The production sampler fills missing tiles with black. Those edges can
    # mimic canopy contrast, so require even the 3 m filter margin here.
    l, n, r, b = site.bounds
    left, top = tile(math.floor(l) - 3, math.floor(n) - 3)
    right, bottom = tile(math.ceil(r) + 3, math.ceil(b) + 3)
    for i in range(left, right + 1):
        for j in range(top, bottom + 1):
            path = views / f"{i}-{j}.jpg"
            with Image.open(path) as image:
                if image.size != (256, 256):
                    raise ValueError(f"{path} must be 256 × 256")
                image.load()


def polygon(ring):
    if not isinstance(ring, list) or any(not isinstance(pt, list) or len(pt) != 2 for pt in ring):
        raise ValueError("Use a list of [x,z] pairs")
    p = sh.Polygon(ring)
    if p.is_empty or not p.is_valid or p.has_z or p.area <= 0:
        raise ValueError("Expected a valid [x,z] ring in world metres")
    return p


def probe(data, views, survey):
    sys.path.insert(0, str(Path("scripts").resolve()))
    import schools

    if not isinstance(data, dict):
        raise ValueError("Expected an object with a site ring")
    unknown = set(data) - {"site", "surfaces", "exclude"}
    if unknown:
        raise ValueError(f"Unknown keys: {sorted(unknown)}")
    site = polygon(data["site"])
    if not schools.bounds.covers(site):
        raise ValueError("Site outside seoul-tour world bounds")
    l, n, r, b = site.bounds
    if (r - l) * (b - n) > 4_000_000:
        raise ValueError("Split the survey into smaller sites (1 m grid)")
    surfaces = [(f"surface-{i}", polygon(p)) for i, p in enumerate(data.get("surfaces", []))]
    if not survey and not surfaces:
        raise ValueError("Provide surfaces or use --survey for a confirmed boundary")
    check_views(site, views)
    buildings, roads, trees, blocked = schools.inventory(schools.regions(), [(None, [], site)])
    obstacles = sh.union_all([p for _, _, p, *_ in buildings] + roads
                             + [polygon(p) for p in data.get("exclude", [])])
    exclusions = sh.union_all([p.buffer(3.6) for p in blocked]
                              + [sh.Point(x, z).buffer(6) for x, z in trees])
    fields, points = schools.landscape(site, views, surfaces, obstacles, exclusions, survey)
    return {
        "coordinates": "world-xz-metres",
        "surfaces": [{"source": key, "kind": kind, "tint": tint,
                      "ring": list(p.exterior.coords)[:-1]} for p, kind, tint, key in fields],
        "unmatched": [key for key, _ in surfaces if not any(f[3] == key for f in fields)],
        "trees": points,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path, help="JSON with site, surfaces and optional exclude rings")
    parser.add_argument("views", type=Path, help="Local directory of zoom 17 column-row.jpg tiles")
    parser.add_argument("--survey", action="store_true", help="Also infer open yards and trees within a verified site")
    args = parser.parse_args()
    if not Path("scripts/schools.py").is_file():
        parser.error("Run from the seoul-tour repository root")
    try:
        result = probe(json.loads(args.site.read_text()), args.views, args.survey)
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.error(str(error))
    print(json.dumps(result, ensure_ascii=False, allow_nan=False))

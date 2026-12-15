"""Flag sustained overlaps with opposite flows. Run on the baked tiles.
These are visual review candidates, never proof of a particular lane count.
"""

import json
import math
import statistics
from pathlib import Path
import shapely as sh


def tangent(line, t):
    a, b = line.interpolate(max(t - 3, 0)), line.interpolate(t + 3)
    return math.atan2(b.y - a.y, b.x - a.x)


def compare(data):
    groups = {}
    for i, (p, w, name, one, kind) in enumerate(data["roads"]):
        if not name or not one or w < 6 or kind not in (
            "primary", "trunk", "motorway", "secondary", "tertiary"
        ) or data["roadLevels"].get(str(i)):
            continue
        line = sh.LineString(p)
        if line.length >= 50:
            groups.setdefault(name, []).append((i, line, w))
    for name, group in groups.items():
        for i, line, width in group:
            if width < 19 or data["roadInfo"].get(str(i), [0])[0] < 6:
                continue
            samples = []
            for fraction in (.1, .3, .5, .7, .9):
                s = fraction * line.length
                samples.append((line.interpolate(s), tangent(line, s)))
            for j, other, w in group:
                if i == j or (w >= 19 and j < i and data["roadInfo"].get(str(j), [0])[0] >= 6):
                    continue
                if line.distance(other) > (width+w)/2:
                    continue
                gaps = []
                for point, angle in samples:
                    t = other.project(point)
                    if not 0 < t < other.length or math.cos(tangent(other, t) - angle) > -.95:
                        continue
                    gaps.append(point.distance(other))
                if len(gaps) >= 4 and max(gaps) <= (width+w)/2 - 1:
                    yield [name, i, j, width, w, round(statistics.median(gaps), 2),
                           round(line.distance(other), 2)]


if __name__ == "__main__":
    results = []
    for tile in json.loads(Path("scripts/road-ids.json").read_text()):
        file = "map" if tile == "c" else "tiles/"+tile
        data = json.loads(Path("dist/"+file+".json").read_text())
        results.extend([[tile, *r] for r in compare(data)])
    print(json.dumps(results, ensure_ascii=False, indent=1))

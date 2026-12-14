"""From the repo root run python3 -B scripts/borough-halls.py with Shapely 2."""
import csv
import json
import math
from pathlib import Path

from shapely import Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import polylabel

from building_footprint import footprint


def points(p):
    # Clockwise in X,Z. Edge (dx,dz) has outward normal (-dz,dx).
    return [[round(x, 2), round(z, 2)] for x, z in list(orient(p, -1).exterior.coords)[:-1]]


def frontage(path, hint):
    # Match by a point near the middle of the surveyed edge, never by its
    # position in a GEOS result, which can start at any corner.
    x, z = map(float, hint.split(','))
    edges = [(a, b) for a, b in zip(path, path[1:]+path[:1]) if math.dist(a, b) >= 9]
    return min(edges, key=lambda e: math.dist((x, z), [(a+b)/2 for a, b in zip(*e)]))


def bake(row):
    s = footprint(row)
    base = Polygon(s['outline'])
    assert base.is_valid and base.area > 0
    s['outline'] = points(base)
    s['door'] = frontage(s['outline'], row['door'])
    top = base
    if row['limits'] != '*':
        # Upper masses are visual estimates. Keep them inside the surveyed plinth.
        bounds = [list(map(float, pair.split(','))) for pair in row['limits'].split(';')]
        mask = box(*bounds[0]) if len(bounds) == 1 else Polygon(bounds)
        top = base.intersection(mask).simplify(.25)
        assert top.geom_type == 'Polygon' and top.area > base.area*.1, row['key']
        s['tower'] = points(top)
    s['face'] = frontage(s.get('tower', s['outline']), row['face'])
    hub = polylabel(top, tolerance=.1)
    s['plant'] = [round(v, 2) for v in (hub.x, hub.y, top.exterior.distance(hub))]
    for key in ('key', 'name', 'address', 'feature', 'style', 'palette', 'facade'):
        s[key] = row[key]
    s['source'] = 'register' if row['source'].isdigit() else row['source']
    s['podium'] = int(row['podium'])
    assert bool(s['podium']) == ('tower' in s)
    return s


if __name__ == '__main__':
    with open('scripts/borough-halls.tsv', encoding='utf-8') as f:
        data = [bake(row) for row in csv.DictReader(f, delimiter='\t')]
    assert len(set(s['key'] for s in data)) == len(data) == 25
    lines = [json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in data]
    Path('src/borough-halls.json').write_text('[\n'+',\n'.join(lines)+'\n]\n', encoding='utf-8')

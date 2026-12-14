"""Bake 100 hand-selected Seoul buildings. Run from the project root with shapely.
Pass the original OA-22424 CSV to verify the address, floors and height again.
"""
import csv
import json
import math
import subprocess
import sys
from functools import cache
from pathlib import Path

from shapely import Polygon, union_all
from shapely.affinity import rotate, translate

source = Path('scripts/tour-buildings.tsv')
records = list(csv.DictReader(source.open(), delimiter='\t'))
tiles = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import {regions} from './src/regions.js'; console.log(JSON.stringify(Object.fromEntries(regions.map(t=>[t.id,[t.x,t.z]]))))"]))


def verify_ledger(path):
    required = {(r['register'], r['address'], int(r['floors']), float(r['height']))
                for r in records if r['key'] != 'cathedral'}
    assert len(required) == 99
    # Secondary volumes sharing the main site polygon.
    required.update([('10251100190602', '올림픽로 240', 33, 128.65),
                     ('100312042', '을지로 30', 35, 146.8)])
    with open(path, encoding='cp949', errors='replace') as f:
        for row in csv.reader(f):
            if len(row) < 60 or row[18] != '주건축물' or not row[12]:
                continue
            address = row[9] + ' ' + row[12]
            if row[13] not in ('', '0'):
                address += '-' + row[13]
            required.discard((row[14], address, int(row[34] or 0), float(row[36] or 0)))
    if required:
        raise ValueError(f'Check building register for {sorted(required)}')
    print('Matched 99 primary and 2 secondary register IDs + address/floors/height in OA-22424')


@cache
def load(tile):
    return json.loads(Path(f'public/tiles/{tile}.json').read_text())


def ground(grid, u, v):
    x, z = [(p+1000)*.064 for p in (u,v)]
    i, j = [max(0, min(127, math.floor(v))) for v in (x,z)]
    def row(t):
        return grid[t][i] + (x-i)*(grid[t][i+1]-grid[t][i])
    return row(j) + (z-j)*(row(j+1)-row(j))


def build(record):
    key = record['key']
    shapes, indices = [], {}
    for ref in record['rows'].split(','):
        tile, index = ref.split(':')
        index = int(index)
        indices.setdefault(tile, []).append(index)
        p = load(tile)['buildings'][index][0]
        shapes.append(translate(Polygon(p).buffer(0), *tiles[tile]))
    # Two versions of the adjoining survey have slightly different cut lines.
    outline = union_all(shapes, grid_size=.05)
    if outline.geom_type != 'Polygon':
        outline = outline.buffer(.3, join_style='mitre').buffer(-.3, join_style='mitre')
    if outline.geom_type != 'Polygon':
        raise ValueError(f'{key} has disconnected footprints')
    box = outline.minimum_rotated_rectangle
    x, z = box.centroid.coords[0]
    a, b, c = list(box.exterior.coords)[:3]
    w, d = math.dist(a,b), math.dist(b,c)
    angle = math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))
    if w < d:
        w, d, angle = d, w, angle+90
    angle = (angle+90) % 180 - 90
    # Put the ceremonial entrance on local +Z.
    if key in ('war','saemoon','sejong'):
        w, d, angle = d, w, angle + (90 if key == 'war' else -90)
    ring = rotate(translate(outline,-x,-z),-angle,origin=(0,0))
    for tolerance in (.65,.3,.1,.02):
        simplified = ring.simplify(tolerance)
        if simplified.symmetric_difference(ring).area < .012*ring.area:
            break
    points = [[round(u,2),round(v,2)] for u,v in list(simplified.exterior.coords)[:-1]]
    tile = min(indices, key=lambda t:math.dist(tiles[t],(x,z)))
    tx, tz = tiles[tile]
    # Terrain Tiles include some rooftop returns. Sample along the perimeter
    # too, so a single tall sample doesn't suspend a tower above the street.
    levels = [ground(load(tile)['terrain'],x-tx,z-tz)]
    for t, ids in indices.items():
        for i in ids:
            path = Polygon(load(t)['buildings'][i][0]).exterior
            for j in range(32):
                point = path.interpolate(j/32, normalized=True)
                levels.append(ground(load(t)['terrain'],point.x,point.y))
    levels.sort()
    y = levels[len(levels)//2]
    depth = max(3,math.ceil(y-levels[0])+2)
    return dict(id='tour-'+key, name=record['name'], area=record['district'], address=record['address'],
                feature=record['feature'], tour=record['profile'], palette=record['palette'],
                x=round(x,2),z=round(z,2),angle=round(angle,3),w=round(w,2),d=round(d,2),
                ground=round(y,2),depth=depth,height=float(record['height']),floors=int(record['floors']),
                tile=tile,rows=indices,outline=points)


if __name__ == '__main__':
    if len(sys.argv)>1:
        verify_ledger(sys.argv[1])
    models = [build(r) for r in records]
    assert len(models) == len({s['id'] for s in models}) == 100
    print(len(models), 'models from',sum(len(r['rows'].split(',')) for r in records),'footprints')
    Path('src/tour-buildings.json').write_text('[\n'+',\n'.join(
        json.dumps(m,ensure_ascii=False,separators=(',',':')) for m in models)+'\n]\n')

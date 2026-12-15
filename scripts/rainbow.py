"""Join both cuts of Seoul OBJECTID 34020146. Run after npm run build."""
import csv
import json
import math
import sys
from pathlib import Path
from shapely import Polygon, box
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

if len(sys.argv) > 1:
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        rows = [r for r in csv.reader(f) if len(r)>36 and r[14]=='1023117260']
    row, = rows
    assert (row[0],row[9],row[12],row[18],row[27]) == ('서울특별시 서초구 서초동 1332-2','사임당로','151','주건축물','판매시설')
    assert tuple(map(float,(row[20],row[22],*row[34:37]))) == (1225.39,8993.25,6,2,0)

# The register contains a zero height. See docs/RAINBOW.md for the section estimate.
record = dict(key='rainbow-seocho',rows='x5z3:2367,x5z4:2047',gangnam='572',floors=6,height=24)
data = surveys([record])
m = footprint(record,source=data.__getitem__)
def part(tile,i):
    row = data[tile]['buildings'][i]
    assert row[1:5] == [0,'',None,'']
    return Polygon(row[0])

p = part('x5z3',2367).union(translate(part('x5z4',2047),0,2000))
g = part('gangnam',572)
assert p.geom_type=='Polygon' and abs(p.area-939.9235)<1
assert p.symmetric_difference(translate(g,1095.12,539.08)).area < p.area*.004
local = rotate(translate(p,10000-m['x'],6000-m['z']),-m['angle'],origin=(0,0))
points = [[round(x,2),round(z,2)] for x,z in list(local.simplify(.02).exterior.coords)[:-1]]
assert local.symmetric_difference(Polygon(points)).area < p.area*.001

# A standalone 2 km board has no neighbouring terrain. Support only the
# overhanging part, with an 8 cm overlap against the cut edge of the board.
aprons = {}
for tile,clip in [('x5z3',box(700,999.92,900,1100)),('x5z4',box(700,900,900,1000.08))]:
    pad = p.buffer(1.25,join_style='mitre').intersection(clip).simplify(.02)
    assert pad.covers(p.intersection(clip))
    ring = rotate(translate(pad,10000-m['x'],6000-m['z']),-m['angle'],origin=(0,0))
    aprons[tile] = [[round(x,2),round(z,2)] for x,z in list(ring.exterior.coords)[:-1]]
m['aprons'] = aprons

def foundation(poly,gangnam=False):
    heights = []
    for k in range(256):
        x,z = poly.exterior.interpolate(k/256,normalized=True).coords[0]
        tile = 'gangnam' if gangnam else 'x5z3' if z<=1000 else 'x5z4'
        heights.append(ground(data[tile]['terrain'],x,z-2000 if tile=='x5z4' else z))
    grade = round(sorted(heights)[128],2)
    print(poly.area,min(heights),grade,max(heights))
    return grade,math.ceil(grade-min(heights))+2

grade,depth = foundation(p)
m.update(ground=grade,depth=depth,outline=points,gangnam=[[572],*foundation(g,True)])
Path('src/rainbow.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

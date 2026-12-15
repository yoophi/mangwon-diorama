"""Bake the southern sports hall only. Run after npm run build."""
import csv
import json
import math
import sys
from pathlib import Path
from shapely import Polygon, box
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

# One road address, two distinct parcels. Zero denotes missing height.
if len(sys.argv) > 1:
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        records = {r[14]: (r[5],float(r[20]),float(r[22]),int(r[34]),int(r[35]),float(r[36]))
                   for r in csv.reader(f) if len(r)>36 and r[9]=='서초대로70길' and r[12]=='32'
                   and r[14] in ('1023114293','1023114285')}
    assert records == {'1023114293': ('0014',1990.4,9776.09,5,1,0),
                       '1023114285': ('0002',1620.9,9467.27,4,3,19.2)}, records

# Only the 15 m gym clearance is published. See docs/SPOREX.md.
deck = 4 + 15 + .5
record = dict(key='sporex-seocho', rows='x5z3:1886', gangnam='3980', floors=5, height=deck+11.5)
data = surveys([record])
m = footprint(record, source=data.__getitem__)
for tile, i in [('x5z3',1886),('gangnam',3980)]:
    row = data[tile]['buildings'][i]
    assert row[1:5] == [5,'철골철근콘크리트구조',None,'운동시설']
    p = Polygon(row[0])
    heights = sorted(ground(data[tile]['terrain'],*p.exterior.interpolate(k/256,normalized=True).coords[0])
                     for k in range(256))
    grade = round(heights[128],2)
    depth = math.ceil(grade-heights[0])+2
    print(tile,p.area,heights[0],grade,heights[-1],depth)
    if tile == 'gangnam':
        assert original.symmetric_difference(translate(p,1095.12,539.08)).area < original.area*.002
        m['gangnam'] = [[i],grade,depth]
        continue
    original = p
    local = rotate(translate(p,10000-m['x'],6000-m['z']),-m['angle'],origin=(0,0))
    points = [[round(x,2),round(z,2)] for x,z in list(local.exterior.coords)[:-1]]
    assert len(points)==29 and local.symmetric_difference(Polygon(points)).area < p.area*.001
    # Both roof spans must bear on the podium, including at the east notch.
    roofs = [[-27,17.8,-10.9,24.4],[17.8,27.5,4.9,24.4]]
    for x,u,z,v in roofs:
        assert local.contains(box(x,z,u,v))
    m.update(ground=grade,depth=depth,outline=points,deck=deck,roofs=roofs)
Path('src/sporex.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

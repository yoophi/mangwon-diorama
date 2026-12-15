"""Bake the Seoun Middle School classroom block after npm run build."""
import csv
import json
import math
import sys
from pathlib import Path
from shapely import Polygon
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

if len(sys.argv) > 1:
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        records = {r[14]: (r[17],float(r[20]),int(r[34]),float(r[36]))
                   for r in csv.reader(f) if len(r)>36 and r[9]=='서운로' and r[12]=='115'
                   and r[14] in ('1023114294','10231100206732')}
    assert records == {'1023114294': ('',2369.54,4,14.85),
                       '10231100206732': ('다목적강당',1118.38,2,16.4)}, records

record = dict(key='seoun-main', rows='x5z3:1080', gangnam='714', floors=4, height=14.85)
data = surveys([record])
m = footprint(record, source=data.__getitem__)
for tile, i in [('x5z3',1080),('gangnam',714)]:
    row = data[tile]['buildings'][i]
    assert (row[1],row[3],row[4]) == (4,None,'교육연구시설')
    p = Polygon(row[0])
    heights = sorted(ground(data[tile]['terrain'],*p.exterior.interpolate(k/256,normalized=True).coords[0])
                     for k in range(256))
    grade = round(heights[128],2)
    depth = math.ceil(grade-heights[0])+2
    print(tile, p.area, heights[0], grade, heights[-1], depth)
    if tile == 'gangnam':
        assert original.symmetric_difference(translate(p,1095.12,539.08)).area < original.area*.002
        m['gangnam'] = [[i],grade,depth]
        m['gangnamRise'] = round(heights[-1]-grade,2)
        continue
    original = p
    assert len(row[0]) == 34 and abs(p.area-2267)<2
    # Orient +Z towards the pitch using the long classroom elevation.
    (x,z),(u,v) = row[0][27:29]
    angle = round(math.degrees(math.atan2(v-z,u-x)),3)
    assert -22 < angle < -20
    local = rotate(translate(p,10000-m['x'],6000-m['z']),-angle,origin=(0,0))
    def ring(q):
        assert q.geom_type == 'Polygon' and q.is_valid
        return [[round(x,2),round(z,2)] for x,z in list(q.exterior.coords)[:-1]]
    l,t,r,b = local.bounds
    m.update(ground=grade,rise=round(heights[-1]-grade,2),depth=depth,angle=angle,w=round(r-l,2),d=round(b-t,2),
             outline=ring(local),deck=ring(local.buffer(-.52,join_style='mitre')))
    assert Polygon(m['outline']).contains(Polygon(m['deck']))
    assert local.symmetric_difference(Polygon(m['outline'])).area < p.area*.001
Path('src/seoun.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

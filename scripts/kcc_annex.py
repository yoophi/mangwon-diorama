"""KCC Seocho annex, Seoul 34022740. See docs/KCC-ANNEX.md."""
import csv
import json
import math
import sys
from pathlib import Path

from shapely import Polygon
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

record = dict(key='kcc-annex',rows='x5z3:1769',gangnam='823',floors=2,height=9.4)
if len(sys.argv)>1:
    with open(sys.argv[1],encoding='cp949',errors='replace') as f:
        r, = [r for r in csv.reader(f) if len(r)>36 and r[14]=='10231100283595']
    assert (r[0],r[9],r[12],r[13],r[18],r[25],r[27]) == (
        '서울특별시 서초구 서초동 1301','사평대로','334','2','주건축물','일반철골구조','업무시설')
    assert tuple(map(float,(r[20],r[22],*r[34:37]))) == (464.23,911.56,record['floors'],0,record['height'])

data = surveys([record])
m = footprint(record,source=data.__getitem__)
for tile,i,dx,dz in [('x5z3',1769,0,0),('gangnam',823,1095.12,539.08)]:
    row = data[tile]['buildings'][i]
    assert row[1:5] == [2,'일반철골구조',9.4,'업무시설']
    p = Polygon(row[0])
    terrain = data[tile]['terrain']
    heights = sorted(ground(terrain,*p.exterior.interpolate(k/256,normalized=True).coords[0])
                     for k in range(256))
    # The street below the west wall is several metres lower than the east
    # entrance court. Seat the two landings on their own terrain samples.
    a = math.radians(m['angle'])
    def pad(start,stop):
        levels = [ground(terrain,m['x']-10000-dx+x*math.cos(a)-z*math.sin(a),
                         m['z']-6000-dz+x*math.sin(a)+z*math.cos(a))
                  for x in range(start,stop+1) for z in range(-14,-6)]
        return round(max(levels)+.12,2)
    grade = pad(-18,2)
    rise = round(pad(2,18)-grade,2)
    depth = math.ceil(grade-heights[0])+1
    print(tile,p.area,heights[0],heights[128],heights[-1],grade,depth,rise)
    if tile=='gangnam':
        assert original.symmetric_difference(translate(p,dx,dz)).area < original.area*.002
        m.update(gangnam=[[i],grade,depth],gangnamRise=rise)
        continue
    original = p
    local = rotate(translate(p,10000-m['x'],6000-m['z']),-m['angle'],origin=(0,0))
    assert len(m['outline'])==8 and local.symmetric_difference(Polygon(m['outline'])).area < p.area*.001
    assert 0 < rise < 1.8 and 72 < m['angle'] < 74
    m.update(ground=grade,depth=depth,rise=rise)
Path('src/kcc-annex.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

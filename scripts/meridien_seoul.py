"""Former Le Méridien Seoul, survey 34027129. See docs/MERIDIEN-SEOUL.md."""
import csv
import json
import math
import sys
from pathlib import Path

from shapely import Polygon, box, union_all, LineString
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground, tiles
from commercial import surveys

record = dict(key='meridien-seoul', rows='x5z3:374,x6z3:2', gangnam='1334',
              floors=0, height=4.5)
if len(sys.argv) > 1:
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        r, = [r for r in csv.reader(f) if len(r)>36 and r[14]=='1024117066']
    assert (r[0], r[9], r[12], r[17], r[18], r[27]) == (
        '서울특별시 강남구 역삼동 602', '봉은사로', '120', '르메르디앙서울호텔', '주건축물', '숙박시설')
    # Below-grade remnant only. Do not take 0.1 m for the historical roof.
    assert r[34:37] == ['0','7','0.1']

data = surveys([record])
m = footprint(record, source=data.__getitem__)
origins = {**tiles, "gangnam": (11095.12,6539.08)}
pieces = {}
for tile,i in [('x5z3',374), ('x6z3',2), ('gangnam',1334)]:
    row = data[tile]['buildings'][i]
    assert row[1:5] == [0,'',None,'']
    pieces[tile] = translate(Polygon(row[0]), *origins[tile])
    print(tile, pieces[tile].area)
p = union_all([pieces['x5z3'],pieces['x6z3']])
assert p.geom_type == 'Polygon' and abs(p.area-4270.78) < 3
assert pieces['gangnam'].symmetric_difference(p).area < 5
local = rotate(translate(p,-m['x'],-m['z']),-m['angle'],origin=(0,0))
base = Polygon(m['outline'])
assert local.symmetric_difference(base).area < 8 and -21 < m['angle'] < -20
# Illustrative hoarding aligned to the road block. Chamfer the corner
# by the eastern access and keep the entire model in the Gangnam survey.
columns = [(-73,-40),(-36,-40),(0,-40),(38,-40),(73,-26)]
yard = Polygon([*columns,(73,25),(-73,25)])
assert yard.covers(base)
world = translate(rotate(yard,m['angle'],origin=(0,0)),m['x'],m['z'])
m.update(columns=columns,walk={})
for name,i in [('x5z3',374),('x6z3',2),('gangnam',1334)]:
    tx,tz = origins[name]
    cell = box(-1000,-1000,1000,1000)
    plot = translate(world,-tx,-tz).intersection(cell)
    d = json.loads(Path('public/tiles/'+name+'.json').read_bytes())
    gap = min(plot.distance(LineString(path))-width/2 for path,width,*_ in d['roads'] if len(path)>1)
    print(name, 'road clearance',gap)
    assert gap > .65
    assert not any(plot.intersects(Polygon(row[0]).buffer(0)) for j,row in enumerate(d['buildings']) if j!=i)
    if name!='gangnam':
        m['walk'][name] = [[round(x,3),round(z,3)] for x,z in list(plot.simplify(.01).exterior.coords)[:-1]]
    else:
        assert abs(plot.area-yard.area)<.01

# Piecewise planes set just above the corrected ground. The two city cells
# share one profile. Gangnam uses a steeper independent terrain survey.
a = math.radians(m['angle'])
for name,datum in [('x5z3',42.2), ('gangnam',51.4)]:
    def sample(x,z):
        u = m['x']+x*math.cos(a)-z*math.sin(a)
        v = m['z']+x*math.sin(a)+z*math.cos(a)
        key = 'x6z3' if name=='x5z3' and u>11000 else name
        tx,tz = origins[key]
        return ground(data[key]['terrain'],u-tx,v-tz)-datum
    values = [sample(x,0) for x,n in columns]
    grade = values[:]
    low = 0
    for j,((l,n),(r,t)) in enumerate(zip(columns,columns[1:])):
        delta = 0
        for x in range(l,r+1):
            f = (x-l)/(r-l)
            for z in range(math.floor(n+(t-n)*f),26):
                terrain = sample(x,z)
                low = min(low,terrain)
                delta = max(delta,terrain-(values[j]*(1-f)+values[j+1]*f+z*.022))
        for k in (j,j+1):
            grade[k] = max(grade[k], values[k]+delta+.23)
    grade = [round(y,3) for y in grade]
    # The upper edge of the east wall at z=25 is the highest point.
    height = round(max(grade)+25*.022+4.5,3)
    depth = math.ceil(-low)+1
    print(name,datum,grade,depth,height,yard.area)
    if name=='gangnam':
        m.update(gangnam=[[1334],datum,depth],gangnamGrade=grade,gangnamHeight=height)
    else:
        m.update(ground=datum,depth=depth,grade=grade,height=height)
Path('src/meridien-seoul.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

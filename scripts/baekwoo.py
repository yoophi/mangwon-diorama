"""Rejoin Seoul OBJECTID 34027769, Gangnam-gu Samseong-dong 116."""
import csv
import json
import sys
from pathlib import Path

from shapely import Polygon, Point, LineString, box, union_all
from shapely.affinity import rotate, translate
from building_footprint import footprint, tiles, ground
from commercial import surveys

record = dict(key='baekwoo', rows='x7z2:596,x6z2:2673', gangnam='', floors=5, height=16.4)
if len(sys.argv)>1:
    with open(sys.argv[1],encoding='cp949',errors='replace') as f:
        r, = [r for r in csv.reader(f) if len(r)>36 and r[14]=='102417540']
    assert (r[0],r[9],r[12],r[18],r[27]) == (
        '서울특별시 강남구 삼성동 116','봉은사로','466','주건축물','제1종근린생활시설')
    assert tuple(map(float,(r[20],r[22],*r[34:36])))==(465.03,2645.4,5,1)
    assert not float(r[36] or 0)

d=surveys([record])
s=footprint(record,source=d.__getitem__)
parts=[]
for tile, (i,) in s['rows'].items():
    row=d[tile]['buildings'][i]
    assert row[1:5]==[5,'철근콘크리트구조',None,'업무시설']
    parts.append(translate(Polygon(row[0]),*tiles[tile]))
assert parts[0].contains(Point(13007.31,4791.79))
assert abs(parts[0].intersection(parts[1]).length-16.94)<.01
p=union_all(parts)
local=rotate(translate(p,-s['x'],-s['z']),-s['angle'],origin=(0,0))
# Retain the individual angled shop windows. Remove only redundant cut vertices.
ring=local.simplify(.025)
s['outline']=[[round(x,2),round(z,2)] for x,z in list(ring.exterior.coords)[:-1]]
baked=Polygon(s['outline'])
print('areas, difference',*[g.area for g in parts],p.area,baked.area,local.symmetric_difference(baked).area)
assert p.is_valid and baked.is_valid and local.symmetric_difference(baked).area<.5
assert baked.contains(box(1.5,2,9.46,7))  # estimated position of the 39.8 m² penthouse
levels=[]
for j in range(512):
    x,z=p.exterior.interpolate(j/512,normalized=True).coords[0]
    tile='x7z2' if x>=13000 else 'x6z2'
    tx,tz=tiles[tile]
    levels.append(ground(d[tile]['terrain'],x-tx,z-tz))
print('ground range',min(levels),max(levels))
assert s['ground']-s['depth']<min(levels) and max(levels)<s['ground']+2
for tile, (index,) in s['rows'].items():
    data=json.loads(Path(f'public/tiles/{tile}.json').read_bytes())
    a=translate(p,*[-n for n in tiles[tile]])
    assert all(i==index or not a.intersects(Polygon(b[0]).buffer(0)) for i,b in enumerate(data['buildings']))
    print(tile,[(name,round(a.distance(LineString(line)),2)) for line,w,name,*_ in data['roads']
                if len(line)>1 and a.distance(LineString(line))<30])
Path('src/baekwoo.json').write_text(json.dumps(s,separators=(',',':'))+'\n')

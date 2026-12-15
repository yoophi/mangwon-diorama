"""Hotel Samjung, Seoul survey 34027133. See docs/SAMJUNG-HOTEL.md."""
import csv
import json
import math
import sys
from pathlib import Path

from shapely import LineString, Polygon, box
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground, tiles
from commercial import surveys

record = dict(key='samjung-hotel', rows='x6z3:2828', gangnam='', floors=11, height=37.1)
if len(sys.argv)>1:
    with open(sys.argv[1],encoding='cp949',errors='replace') as f:
        r, = [r for r in csv.reader(f) if len(r)>36 and r[14]=='1024120603']
    assert (r[0],r[9],r[12],r[18],r[25],r[27]) == (
        '서울특별시 강남구 역삼동 604-7','봉은사로','150','주건축물','철근콘크리트구조','숙박시설')
    assert tuple(map(float,(r[20],r[22],*r[34:37]))) == (2900.63,15535.14,record['floors'],2,record['height'])

data = surveys([record])
m = footprint(record,source=data.__getitem__)
source = data[m['tile']]
row = source['buildings'][2828]
assert row[1:5] == [0,'',None,'']
tx,tz = tiles[m['tile']]
a = math.radians(m['angle'])
def local(p):
    return rotate(translate(p,tx-m['x'],tz-m['z']),-m['angle'],origin=(0,0))

actual = local(Polygon(row[0]))
outline = Polygon(m['outline'])
assert len(m['outline'])==12 and -22<m['angle']<-21
assert abs(actual.area-2370.1968)<2 and actual.symmetric_difference(outline).area<4
assert Polygon(row[0]).bounds[3]+tz < 6539.08-1000  # outside the independent Gangnam map
print('survey, baked, difference',actual.area,outline.area,actual.symmetric_difference(outline).area)

# OSM 1435211137 gives an approximately 47.5 m long upper wing.
# Shift it inside the Seoul footprint. Derive depths from floor area.
m['tower'] = [15.25,5.25,47.5]
m['areas'] = [740.4,741.9,741.9,713.8,713.8,713.8,713.8,713.8,702.6]
x,z,w = m['tower']
for area in m['areas']:
    d = area/w
    assert outline.contains(box(x-w/2,z-d/2,x+w/2,z+d/2))

def sample(x,z):
    return ground(source['terrain'],m['x']-tx+x*math.cos(a)-z*math.sin(a),
                  m['z']-tz+x*math.sin(a)+z*math.cos(a))
levels = sorted(sample(*actual.exterior.interpolate(k/512,normalized=True).coords[0]) for k in range(512))
# Set the entrance court above the high point at the centre of the north wall.
grade = round(max(sample(x,z) for x in range(-11,20) for z in range(-23,-11))+.15,2)
m.update(ground=grade,depth=math.ceil(grade-levels[0])+1)
print('low, median, high, entry, depth',levels[0],levels[256],levels[-1],grade,m['depth'])
assert grade<sample(0,0) and levels[-1]<grade+2
# The curved porte-cochere extends beyond the mapped lobby.
apron = box(-10.6,-23,18.7,-12).union(box(-16,-42,46,-18.5))
for x in range(-16,47):
    for z in range(-42,-18):
        assert grade-m['depth'] < sample(x,z) < grade+.2+.043*(z+18.5)
tile = json.loads(Path('public/tiles/x6z3.json').read_bytes())
assert all(i==2828 or not local(Polygon(b[0]).buffer(0)).intersects(apron)
           for i,b in enumerate(tile['buildings']))
assert all(local(LineString(path)).distance(apron)>width/2 for path,width,*_ in tile['roads'] if len(path)>1)
Path('src/samjung-hotel.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

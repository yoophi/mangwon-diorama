"""Bake the Saimdang-ro 158 retail building, Seoul OBJECTID 34020148."""
import csv
import json
import math
import sys
from pathlib import Path

from shapely import Polygon
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

# The cadastral number changed. Match the retail register, not the apartment towers.
floors, height, area = 5, 29.45, 1375.59
if len(sys.argv) > 1:
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        row, = [r for r in csv.reader(f) if len(r)>36 and r[14]=='10231100288456']
    assert (row[0],row[9],row[12],row[17],row[18]) == ('서울특별시 서초구 서초동 1755-1','사임당로','158','상가동','주건축물')
    assert tuple(map(float,(row[20],row[22],*row[34:37]))) == (area,13355.81,floors,3,height)

record = dict(key='leaders-one',rows='x5z4:1340',gangnam='574',floors=floors,height=height)
data = surveys([record])
m = footprint(record,source=data.__getitem__)
for tile,i in [('x5z4',1340),('gangnam',574)]:
    row = data[tile]['buildings'][i]
    assert row[1:5] == [0,'',None,'']
    p = Polygon(row[0])
    assert abs(p.area-area)<area*.002
    heights = sorted(ground(data[tile]['terrain'],*p.exterior.interpolate(k/256,normalized=True).coords[0])
                     for k in range(256))
    grade = round(heights[128],2)
    depth = math.ceil(grade-heights[0])+2
    print(tile,p.area,heights[0],grade,heights[-1],depth)
    if tile=='gangnam':
        assert original.symmetric_difference(translate(p,1095.12,-1460.92)).area < original.area*.002
        m['gangnam'] = [[i],grade,depth]
        continue
    original = p
    # Preserve the shallow step in the south wall lost by default simplification.
    local = rotate(translate(p,10000-m['x'],8000-m['z']),-m['angle'],origin=(0,0))
    points = [[round(x,2),round(z,2)] for x,z in list(local.exterior.coords)[:-1]]
    assert len(points)==6 and local.symmetric_difference(Polygon(points)).area < p.area*.001
    m.update(ground=grade,depth=depth,outline=points)
Path('src/leaders-one.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

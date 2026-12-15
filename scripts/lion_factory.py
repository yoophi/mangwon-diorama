"""Seoul OBJECTID 34027584. Keep the other pieces on lot 1323-1 separate."""
import csv
import json
import math
import sys
from pathlib import Path

from shapely import Polygon, box
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

if len(sys.argv)>1:
    with open(sys.argv[1],encoding='cp949',errors='replace') as f:
        row, = [r for r in csv.reader(f) if len(r)>36 and r[14]=='1023114284']
    assert (row[0],row[9],row[12],row[18],row[27]) == ('서울특별시 서초구 서초동 1323-1','서초대로70길','6','주건축물','공장')
    assert tuple(map(float,(row[20],row[22],row[23],*row[34:37]))) == (971.97,1274.75,1161.76,2,1,0)

upper_area = 189.79
if len(sys.argv)>2:
    # OA-22425, either the original download or a UTF-8 extract.
    with open(sys.argv[2],'rb') as f:
        encoding = 'utf-8-sig' if '대지위치'.encode() in f.readline() else 'cp949'
    with open(sys.argv[2],encoding=encoding,errors='replace') as f:
        levels = {(r[16],r[17]): float(r[23]) for r in csv.reader(f) if len(r)>23 and r[15]=='1023114284'}
    assert levels == {('지하','1'):112.99,('지상','1'):971.97,('지상','2'):upper_area}

# Relative height and placement of the partial upper floor are estimates.
record = dict(key='lion-factory',rows='x5z3:252',gangnam='1384',floors=2,height=8.6)
data = surveys([record])
m = footprint(record,source=data.__getitem__)
for tile,i in [('x5z3',252),('gangnam',1384)]:
    row = data[tile]['buildings'][i]
    assert row[1:5] == [2,'철근콘크리트구조',None,'공장']
    p = Polygon(row[0])
    heights = sorted(ground(data[tile]['terrain'],*p.exterior.interpolate(k/256,normalized=True).coords[0])
                     for k in range(256))
    grade = round(heights[128],2)
    depth = math.ceil(grade-heights[0])+2
    print(tile,p.area,heights[0],grade,heights[-1],depth)
    if tile=='gangnam':
        assert original.symmetric_difference(translate(p,1095.12,539.08)).area < original.area*.002
        m['gangnam'] = [[i],grade,depth]
        continue
    original = p
    local = rotate(translate(p,10000-m['x'],6000-m['z']),-m['angle'],origin=(0,0))
    points = [[round(x,2),round(z,2)] for x,z in list(local.exterior.coords)[:-1]]
    assert len(points)==7 and local.symmetric_difference(Polygon(points)).area < p.area*.001
    upper = [9,-16.85,19.7,round(-16.85+upper_area/10.7,4)]
    assert abs(box(*upper).area-upper_area)<.001
    assert Polygon(points).contains(box(*upper).buffer(.1))
    m.update(ground=grade,depth=depth,outline=points,upper=upper)
Path('src/lion-factory.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

"""Run after npm run build. Reconcile the two independent Gangnam surveys."""
import csv
import json
import sys
from pathlib import Path
from shapely import Polygon
from shapely.affinity import translate
from building_footprint import footprint, ground
from commercial import surveys

properties = [
    ('science-centre', 2808, 2945, 13, 57.04, '', '1024117163'),
    ('youth-library', 2069, 3373, 4, 20.9, '제1종근린생활시설', '1024114983')
]
if len(sys.argv) > 1:
    targets = {k:(n,h) for _,_,_,n,h,_,k in properties}
    targets['1000000000000001065310'] = (11,52.87)
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        observed = {r[14]:(int(r[34]),float(r[36])) for r in csv.reader(f)
                    if r[14] in targets and r[9]=='테헤란로7길' and r[12] in ('21','22')}
    assert observed == targets

records = [dict(key=k, rows=f'x6z3:{i}', gangnam=str(j), floors=n, height=h)
           for k,i,j,n,h,*_ in properties]
source = surveys(records)
models = []
for r, (key,i,j,n,h,use,_) in zip(records,properties):
    m = footprint(r, source=source.__getitem__)
    m['id'] = key
    original = None
    for tile, index, origin in [('x6z3',i,(12000,6000)),('gangnam',j,(11095.12,6539.08))]:
        row = source[tile]['buildings'][index]
        assert (row[1],row[3],row[4]) == (n,None,use)
        shape = Polygon(row[0])
        world = translate(shape,*origin)
        if original is None:
            original = world
        assert original.symmetric_difference(world).area < .001 * world.area
        grid = source[tile]['terrain']
        values = sorted(ground(grid,*shape.exterior.interpolate(v/128,normalized=True).coords[0])
                        for v in range(128))
        grade = round(values[64],2)
        assert grade-5 < values[0] and values[-1] < grade+4
        m['depth'] = 5
        if tile == 'gangnam':
            m['gangnam'] = [[j],grade,5]
        else:
            m['ground'] = grade
    models.append(m)
Path('src/yeoksam.json').write_text(json.dumps(models,separators=(',',':'))+'\n')

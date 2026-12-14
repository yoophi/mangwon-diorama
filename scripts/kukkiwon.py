"""Regenerate after npm run build. Use corrected terrain and both independent surveys."""
from pathlib import Path
import json
from statistics import median
from shapely import Polygon
from shapely.affinity import translate
from building_footprint import footprint, ground, load

record = dict(key='kukkiwon',rows='x6z3:60',floors=3,height=17.5)
model = footprint(record)
base = translate(Polygon(load('x6z3')['buildings'][60][0]),12000,6000)
for key,index,x,z in [('x6z3',60,12000,6000),('gangnam',2947,11095.12,6539.08)]:
    ring, floors, _, height, use, *_ = load(key)['buildings'][index]
    assert (floors,height,use)==(3,None,'제1종근린생활시설')
    shape = Polygon(ring)
    assert translate(shape,x,z).symmetric_difference(base).area < base.area*.001
    grid = json.loads(Path('dist/tiles/'+key+'.json').read_text())['terrain']
    samples = [ground(grid,*shape.exterior.interpolate(i/64,normalized=True).coords[0]) for i in range(64)]
    grade = round(median(samples),2)
    assert max(samples)-min(samples)<3 and grade-min(samples)<2
    model['ground' if key=='x6z3' else 'gangnamGround']=grade
model['depth']=4
Path('src/kukkiwon.json').write_text(json.dumps(model,separators=(',',':'))+'\n')

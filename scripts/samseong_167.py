"""Bake the GBC worksite fragment on Seoul OBJECTID 34028922. See docs/SAMSEONG-167.md."""
import json
import math
from pathlib import Path

from shapely import Point, Polygon, box
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

# No matching building register height. Carry the existing estimated height.
record = dict(key='samseong-167',rows='x7z2:1133',gangnam='',floors=0,height=6.9)
data = surveys([record])
m = footprint(record,source=data.__getitem__)
tile = data[m['tile']]
row = tile['buildings'][1133]
assert row[1:5] == [0,'',None,'']
local = rotate(translate(Polygon(row[0]),14000-m['x'],4000-m['z']),-m['angle'],origin=(0,0))
p = Polygon(m['outline'])
assert len(m['outline'])==4 and local.symmetric_difference(p).area < p.area*.001
assert 65 < m['angle'] < 67 and 3671 < p.area < 3674

# The cut cannot be drawn below the shared terrain. Approximate the sloping
# work platform with four facets and leave a level patch under both sheds.
def rise(x,z):
    return max(0,4-x)*.104 + max(0,z-7)*.098

a = math.radians(m['angle'])
def sample(x,z):
    return ground(tile['terrain'],m['x']-14000+x*math.cos(a)-z*math.sin(a),
                  m['z']-4000+x*math.sin(a)+z*math.cos(a))
samples = [(x,z) for x in range(-41,42) for z in range(-24,25) if p.covers(Point(x,z))]
samples += [p.exterior.interpolate(i/256,normalized=True).coords[0] for i in range(256)]
grade = round(max(sample(x,z)-rise(x,z) for x,z in samples)+.2,2)
low,high = min(sample(*q) for q in samples),max(sample(*q) for q in samples)
facets = []
for x,u in [(-42,4),(4,42)]:
    for z,v in [(-25,7),(7,25)]:
        face = p.intersection(box(x,z,u,v))
        facets.append([[round(i,3),round(rise(i,j),4),round(j,3)] for i,j in list(face.exterior.coords)[:-1]])
assert all(len(f)==4 for f in facets)
assert all(p.contains(box(9,z-4,38,z+4)) for z in [-6.8,2.5])
m.update(ground=grade,depth=math.ceil(grade-low)+1,facets=facets)
print(p.area,low,high,grade,m['depth'])
Path('src/samseong-167.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

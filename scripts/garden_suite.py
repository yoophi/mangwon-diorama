"""Bake Seocho Garden Suite from the two surveys after npm run build."""
import csv
import json
import math
import sys
from pathlib import Path
from shapely import Polygon, box
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

# Seoul register IDs, building area, storeys and height in metres.
register = {'1023117229': ('1동', 902.73, 23, 84.6),
            '1023117228': ('2동', 1135.31, 23, 84.6),
            '1023117230': ('3동', 471.2, 4, 20.4)}
if len(sys.argv) > 1:
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        observed = {r[14]: (r[17], float(r[20]), int(r[34]), float(r[36]))
                    for r in csv.reader(f) if len(r)>36 and r[14] in register
                    and r[9]=='서운로' and r[12]=='122'}
    assert observed == register, observed

record = dict(key='garden-suite', rows='x5z3:726', gangnam='717', floors=23, height=84.6)
data = surveys([record])
m = footprint(record, source=data.__getitem__)
for tile, i in [('x5z3', 726), ('gangnam', 717)]:
    row = data[tile]['buildings'][i]
    assert (row[1],row[3],row[4]) == (4,None,'공동주택')
    shape = Polygon(row[0])
    values = sorted(ground(data[tile]['terrain'], *shape.exterior.interpolate(j/256, normalized=True).coords[0])
                    for j in range(256))
    grade = round(values[128], 2)
    depth = math.ceil(grade-values[0])+2
    print(tile, min(values), grade, max(values), depth)
    if tile == 'x5z3':
        raw = row[0]
        original = shape
        m.update(ground=grade, depth=depth)
    else:
        other = translate(shape, 1095.12, 539.08)
        assert original.symmetric_difference(other).area < .002*original.area
        m['gangnam'] = [[i], grade, depth]


def profile(p):
    assert p.is_valid and p.geom_type == 'Polygon'
    return [[round(x,2),round(z,2)] for x,z in list(p.exterior.coords)[:-1]]


# The necks stay on the common podium. Match the three lobes by area.
assert len(raw) == 76
m["outline"] = profile(rotate(translate(original,10000-m["x"],6000-m["z"]), -m["angle"], origin=(0,0)))
parts = [raw[:13]+raw[67:], raw[24:55], raw[14:24]+raw[55:66]]
m['wings'] = []
for points, (name,area,floors,height) in zip(parts, register.values()):
    p = Polygon(points)
    assert abs(p.area-area) < .01*area and original.buffer(.01).covers(p)
    local = rotate(translate(p,10000-m['x'],6000-m['z']), -m['angle'], origin=(0,0))
    if name == '3동':
        m['rotunda'] = dict(outline=profile(local),height=height,floors=floors)
        continue
    # Approximate stepped roof terraces by cutting across the curved wing.
    axis = rotate(local,30,origin=(0,0))
    lo,_,hi,_ = axis.bounds
    tiers = [profile(local)]
    for left,right in [(.11,.94),(.23,.79),(.37,.65)]:
        clip = box(lo+left*(hi-lo),-100,lo+right*(hi-lo),100)
        tier = rotate(axis.intersection(clip),-30,origin=(0,0))
        assert Polygon(tiers[-1]).buffer(.02).covers(tier)
        tiers.append(profile(tier))
    core = Polygon(tiers[-1]).centroid
    print(name,core,core.distance(Polygon(tiers[-1]).boundary))
    assert core.distance(Polygon(tiers[-1]).boundary)>5
    m['wings'].append(dict(tiers=tiers, core=[round(core.x,2),round(core.y,2)]))
Path('src/garden-suite.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

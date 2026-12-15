"""Bake the Seocho-daero forecourt and Gallery L. See docs/SEOCHO-GALLERY.md."""
import json
import math
from pathlib import Path

from shapely import Polygon
from shapely.affinity import rotate, translate
from building_footprint import footprint, ground
from commercial import surveys

# © OpenStreetMap contributors, ODbL. Way 606127879, in x5z3 metres.
hall = Polygon([(641.8,518.75),(644.39,526.78),(647.71,529.73),(646.65,533.38),
                (660.08,568.29),(687.8,557.69),(672.12,516.97),(666.91,514.13),
                (655.65,518.39),(649.96,516.14)])
record = dict(key='seocho-gallery',rows='x5z3:681',gangnam='156,1393,3646',floors=0,height=23)
data = surveys([{**record,'rows':'x5z3:681,x5z3:2322,x5z3:1489'}])
m = footprint(record,source=data.__getitem__)
cx, cz = m['x']-10000, m['z']-6000

def local(poly):
    ring = rotate(translate(poly,-cx,-cz),-m['angle'],origin=(0,0))
    pts = [[round(x,2),round(z,2)] for x,z in list(ring.exterior.coords)[:-1]]
    assert ring.symmetric_difference(Polygon(pts)).area < poly.area*.001
    return pts

for tile,rows,dx,dz,slope in [('x5z3',[681,2322,1489],0,0,.09),('gangnam',[156,1393,3646],1095.12,539.08,0)]:
    apron, *old = [translate(Polygon(data[tile]['buildings'][i][0]),dx,dz) for i in rows]
    assert all(data[tile]['buildings'][i][1:5] == [0,'',None,''] for i in rows)
    assert all(hall.buffer(.02).covers(p) for p in old)
    assert 5 < apron.distance(hall) < 6
    if tile=='x5z3':
        original = apron
        m.update(outline=local(apron), gallery=local(hall), walk=list(hall.exterior.coords)[:-1],
                 rows={tile:rows}, slope=slope)
    else:
        assert original.symmetric_difference(apron).area < original.area*.003
    # Fit a continuous ramp from the sloping kerb to the entry landing at z=14.
    angle = math.radians(m['angle'])
    def sample(x,z):
        return ground(data[tile]['terrain'],cx-dx+x*math.cos(angle)-z*math.sin(angle),
                      cz-dz+x*math.sin(angle)+z*math.cos(angle))
    ramp = [sample(x,z)-max(0,14-z)*slope for x in range(-17,18) for z in range(-8,15)]
    grade = round(max(ramp)+.12,2)
    lowest = min(sample(x,z) for x in range(-17,18) for z in range(-8,67))
    depth = math.ceil(grade-lowest)+2
    if tile=='x5z3':
        m.update(ground=grade,depth=depth)
    else:
        m['gangnam'] = [rows,grade,depth]
    print(tile,apron.area,hall.area,grade,depth)
Path('src/seocho-gallery.json').write_text(json.dumps(m,separators=(',',':'))+'\n')

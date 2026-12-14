"""Estimate grove distribution, never individual surveyed trees, from the
Seoul aerial view. Inputs and registration are documented in OLYMPIC-TREE.md.
Run with the original image and the three map control points, in that order.
"""
import json
import sys
from pathlib import Path

import numpy as np
import shapely as sh
from PIL import Image
from scipy.ndimage import uniform_filter

image = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
(control, view, *_) = json.loads(Path(sys.argv[2]).read_text())
origin, right, down = np.array(control)
matrix = np.column_stack((right-origin, down-origin)) / 100
assert image.shape[:2] == (1920, 2600)
assert np.allclose(matrix, np.eye(2), atol=.01)

# Use the two clipped park boundaries, then subtract water, built areas,
# roads and street tree buffers on both sides of the seam.
park, exclude = [], []
for tile, area, offset in [('x9z2', 12, 18000), ('x10z2', 8, 20000)]:
    data = json.loads(Path('public/tiles/'+tile+'.json').read_text())
    def global_points(p):
        return [(x+offset, z+4000) for x, z in p]
    ring, kind, *_ = data['areas'][area]
    assert kind == 'park'
    park.append(sh.Polygon(global_points(ring)).buffer(0))
    for ring, kind, *_ in data['areas']:
        if len(ring) >= 3 and kind in ('water', 'swimming_pool', 'pitch', 'stadium'):
            exclude.append(sh.Polygon(global_points(ring)).buffer(3))
    for ring, *_ in data['buildings']:
        if len(ring) >= 3:
            exclude.append(sh.Polygon(global_points(ring)).buffer(3))
    for line, width, *_ in data['roads']:
        if len(line) >= 2:
            exclude.append(sh.LineString(global_points(line)).buffer(width/2+1.8))
    for x,z,*_ in data['street']:
        exclude.append(sh.Point(x+offset,z+4000).buffer(5))

boundary = sh.union_all(park)
# Reject screenshots clipped by the map panel or viewport.
u,v = np.linalg.solve(matrix,(sh.get_coordinates(boundary)-origin).T)
assert u.min() >= view['left'] and u.max() <= view['right']
assert v.min() >= view['top'] and v.max() <= view['bottom']
# Work on the whole park at once, not one grid per tile. Mapped lawns
# may have trees along the edges. Only protect the verified open cores.
exclude.append(sh.Point(19163.2,3603).buffer(80))
surfaces = json.loads(Path('src/olympic-surface.json').read_text())
for code,kind,ring,*_ in surfaces:
    poly = sh.Polygon(ring)
    if kind in ('farm','pitch','clearing','grassland'):
        exclude.append(poly.buffer(2))
    elif code == 469354406:  # 88 lawn, trees line the outer walk
        exclude.append(poly.buffer(-19))
    elif kind == 'square':
        exclude.append(poly.buffer(-17))
    elif kind in ('apron','parking','lawn'):
        exclude.append(poly.buffer(-5))
# Respect the rose garden and the approach to Olympic Hall.
a = np.deg2rad(-20.5)
axis = sh.LineString([(19805.5,4693.4),(19805.5+126*np.sin(a),4693.4-126*np.cos(a))])
exclude.extend([sh.Point(19805.5,4693.4).buffer(44),axis.buffer(9)])
mask = sh.STRtree(exclude)
sh.prepare(boundary)

# One pixel is about one metre. Use the local canopy fraction to reject
# uniform turf and roofs. Small gaps in continuous crowns are not clearings.
r,g,b = np.moveaxis(image, 2, 0)
canopy = (g>r+10) & (g>b+12) & (r<130) & (g<152) & (b<117)
cover = uniform_filter(canopy.astype(float),size=7)
light = uniform_filter(g,size=9)
variation = uniform_filter(g*g,size=9)-light*light
rows,cols = np.nonzero(canopy & (cover>.54) & (variation>20) & (light<151))
rng = np.random.default_rng(1988)
choice = rng.permutation(len(rows))[::5]
rows,cols = rows[choice],cols[choice]
centres = np.round(origin+(np.column_stack((cols,rows))+.5)@matrix.T,1)
ok = sh.contains_xy(boundary,*centres.T)
ok[np.unique(mask.query(sh.points(centres),predicate='intersects')[0])] = False

# Keep the 15 existing OSM anchors fixed. Other candidates are visited in
# a repeatable shuffled order. Spacing increases at the canopy edge.
bins = {}
result = []
def plant(x,z,spacing):
    i,j = int(x//10),int(z//10)
    for u in range(i-1,i+2):
        for v in range(j-1,j+2):
            for a,b,gap in bins.get((u,v),()):
                if (x-a)**2+(z-b)**2 < ((spacing+gap)/2)**2:
                    return
    bins.setdefault((i,j),[]).append((x,z,spacing))
    result.append([x,z])

# Two mapped clusters stand within the Mongchon meadow. Keep these
# along with the other mapped positions rather than clearing them.
for _,x,z in json.loads(Path('scripts/olympic-tree-nodes.json').read_text()):
    plant(x,z,6)
for i in np.flatnonzero(ok):
    x,z = centres[i]
    plant(float(x),float(z),7.0+2.8*(1-cover[rows[i],cols[i]]))
result.sort(key=lambda p:(p[1],p[0]))
Path('scripts/olympic-groves.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print(len(result), 'stands', min(np.hypot(x-19163.2,z-3603) for x,z in result))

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
# The one dark crown inside this open lawn is the separately owned thuja.
exclude.append(sh.Point(19163.2, 3603).buffer(64))
# OSM way 620998340, inner farm. Aerial green netting resembles foliage.
farm = [(109,-81),(65,-69),(49,-7),(24,51),(71,70),(162,2),(167,-22),(140,-35)]
exclude.append(sh.Polygon([(19163.2+x,3603+z) for x,z in farm]).buffer(2))
mask = sh.STRtree(exclude)
result = []
# Sample one stand per 10 m cell. Use the centroid of candidate tree cover
# rather than the centre of the grid. Blue roofs, pools and uniform lawns
# must not be classified as woodland.
for z in range(3280,4770,10):
    for x in range(18550,20140,10):
        if not boundary.contains(sh.Point(x+5,z+5)):
            continue
        i,j = np.rint(np.linalg.solve(matrix, [x,z]-origin)).astype(int)
        assert i >= view['left'] and j >= view['top']
        r,g,b = np.moveaxis(image[j:j+10,i:i+10], 2, 0)
        canopy = (g>r+10) & (g>b+12) & (r<130) & (g<152) & (b<117)
        if canopy.sum() < 43 or g.std() < 4:
            continue
        v,u = np.nonzero(canopy)
        a,c = np.round(origin+matrix@[i+u.mean()+.5,j+v.mean()+.5], 1)
        p = sh.Point(a,c)
        if boundary.contains(p) and not len(mask.query(p,predicate='intersects')):
            result.append([a,c])

Path('scripts/olympic-groves.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print(len(result), 'stands', min(np.hypot(x-19163.2,z-3603) for x,z in result))

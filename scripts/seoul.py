"""Render the north-up atlas directly from the 3D tiles' metre coordinates."""
import json
import argparse
from math import dist
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
data = root / 'public'
parser = argparse.ArgumentParser()
parser.add_argument('--land-only', action='store_true', help='Only render a water-free local 3D background from built terrain')
dry = parser.parse_args().land_only
tiles = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))"
], cwd=root))
# Use the same corrected heights for baked hill shading and the 3D surface.
if not dry:
    subprocess.run(['node','scripts/terrain.js'], cwd=root, check=True)
    # Resolve the use codes through the same classifier as the live 3D model.
    uses = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {buildingLayer} from './src/model-layers.js'
        import {regions} from './src/regions.js'
        import fs from 'node:fs'
        const uses={}
        for(const {id} of regions){
          const file=id==='c'?'map':'tiles/'+id
          for(const b of JSON.parse(fs.readFileSync('public/'+file+'.json')).buildings)
            uses[b[4]]=buildingLayer(b)
        }
        console.log(JSON.stringify(uses))
        """
    ], cwd=root))
left = min(t['x'] for t in tiles) - 1000
top = min(t['z'] for t in tiles) - 1000
cols = (max(t['x'] for t in tiles) + 1000 - left) // 2000
rows = (max(t['z'] for t in tiles) + 1000 - top) // 2000
step = 128
size = (cols * step, rows * step)
heights = np.zeros((size[1]+1, size[0]+1), dtype=np.float32)
land = Image.new('L', size)
cover = ImageDraw.Draw(land)
streets = Image.new('L', (size[0]*2, size[1]*2))
lines = ImageDraw.Draw(streets)
green = {'park','wood','forest','scrub','pitch','grass','cemetery','meadow','golf_course'}
masks = {key:Image.new('1', size) for key in ('homes','business','other','trees')}
pens = {k:ImageDraw.Draw(v) for k,v in masks.items()}
trips = []
widths = {'motorway':5,'trunk':4,'primary':3,'secondary':2,'tertiary':1}
for t in tiles:
    src = root / 'dist' / ('map.json' if t['id']=='c' else 'tiles/'+t['id']+'.json')
    tile = json.loads(src.read_bytes())
    i = (t['x']-1000-left)*step//2000
    j = (t['z']-1000-top)*step//2000
    heights[j:j+step+1,i:i+step+1] = tile['terrain']
    def points(path, k=1):
        return [(round((i+(x+1000)*step/2000)*k),round((j+(z+1000)*step/2000)*k)) for x,z in path]
    if dry:
        for path,kind in tile['areas']:
            if kind in green and len(path)>=3:
                cover.polygon(points(path),1)
        continue
    for b in tile['buildings']:
        pens[uses[b[4]]].polygon(points(b[0]),1)
    for key in ('trees','walks','canopy'):
        if key not in tile:
            tile[key] = json.loads((data/(key+'.json')).read_bytes())
    street = tile.get('street') if t['id']!='c' else json.loads((data/'trees.json').read_bytes())
    planted = [(x,z) for n,(x,z,*_) in enumerate(street) if tile['canopy'].get(str(n),6)>=.6]
    pens['trees'].point(points(tile['trees']+planted),1)
    # Two representative paths per cell for the zoomed-out motion symbols.
    for kind,paths in [('car',[r[0] for r in tile['roads'] if r[1]>=6]),
                       ('walk',[r[1] for r in tile['walks']])]:
        route = max(paths,key=lambda p:sum(dist(a,b) for a,b in zip(p,p[1:])),default=[])
        pts = points(route)
        if len(pts)>1:
            trips.append([kind,pts])
    # As in geography.mangwonAreas, the original Mangwon file stores the
    # Han separately from parks, pitches and small bodies of water.
    if t['id'] == 'c':
        tile['areas'].append([tile['water'], 'water'])
    for path,kind in sorted(tile['areas'],key=lambda pair:pair[1]=='water'):
        if len(path)>=3 and (kind=='water' or kind in green):
            cover.polygon(points(path), 2 if kind=='water' else 1)
    for path,_,_,_,kind in tile['roads']:
        if kind in widths:
            lines.line(points(path,2), 255 if widths[kind]>1 else 150,widths[kind],joint='curve')

# Use the continuous height grid before resampling to avoid lighting seams.
south,east = np.gradient(heights,2000/step)
light = np.clip((south+east)*.42 - (south*south+east*east)*.18,-.31,.22)[:-1,:-1]
h = heights[:-1,:-1]
slope = np.hypot(south,east)[:-1,:-1]
cover = np.asarray(land)
hills = np.clip((h-45)/100 + slope*.85,0,1)
hills = np.maximum(hills,(cover==1)*.64)
rgb = np.empty((*h.shape,3),dtype=np.uint8)
for c,(paper,forest) in enumerate(zip((239,232,212),(125,174,139))):
    channel = (paper+(forest-paper)*hills+np.clip((h-230)/500,0,1)*29)*(1+light)
    rgb[:,:,c] = np.clip(channel,0,255)
rgb[cover==2] = [91,166,191]
chart = Image.fromarray(rgb)
# Compact, independent alpha masks let the grid keep its full extent at every zoom.
masks['roads'] = streets.resize(size,Image.Resampling.LANCZOS)
if not dry:
    for key,mask in masks.items():
        overlay = Image.new('RGBA',size,'white')
        overlay.putalpha(mask.convert('L'))
        overlay.save(data/('seoul-'+key+'.webp'),lossless=True)
    (data/'seoul-trips.json').write_text(json.dumps(trips,separators=(',',':'))+'\n')
# Same Seoul outline as EXPANSION.md, rounded to the nearest local metre.
ring = json.loads((root/'scripts/seoul-ring.json').read_bytes())
border = [(round((x-left)*step/2000),round((z-top)*step/2000)) for x,z in ring]
outside = Image.new('L',size,110)
ImageDraw.Draw(outside).polygon(border,0)
chart.paste((239,241,227),mask=outside)
draw = ImageDraw.Draw(chart)
draw.line(border,(251,250,232),8,joint='curve')
draw.line(border,(42,98,83),4,joint='curve')
if dry:
    folder = root/'dist/hydro'
    folder.mkdir(exist_ok=True, parents=True)
    chart.save(folder/'land.webp',quality=90)
else:
    chart.save(data/'seoul.webp',quality=90)

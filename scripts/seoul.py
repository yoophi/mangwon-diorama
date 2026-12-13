"""Render the north-up atlas directly from the 3D tiles' metre coordinates."""
import json
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
data = root / 'public'
tiles = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))"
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
widths = {'motorway':5,'trunk':4,'primary':3,'secondary':2,'tertiary':1}
for t in tiles:
    src = data / ('map.json' if t['id']=='c' else 'tiles/'+t['id']+'.json')
    tile = json.loads(src.read_bytes())
    i = (t['x']-1000-left)*step//2000
    j = (t['z']-1000-top)*step//2000
    heights[j:j+step+1,i:i+step+1] = tile['terrain']
    def points(path, k=1):
        return [(round((i+(x+1000)*step/2000)*k),round((j+(z+1000)*step/2000)*k)) for x,z in path]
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
chart.paste((255,254,246),mask=streets.resize(size,Image.Resampling.LANCZOS))
# Same Seoul outline as EXPANSION.md, rounded to the nearest local metre.
ring = json.loads((root/'scripts/seoul-ring.json').read_bytes())
border = [(round((x-left)*step/2000),round((z-top)*step/2000)) for x,z in ring]
outside = Image.new('L',size,110)
ImageDraw.Draw(outside).polygon(border,0)
chart.paste((239,241,227),mask=outside)
draw = ImageDraw.Draw(chart)
draw.line(border,(251,250,232),8,joint='curve')
draw.line(border,(42,98,83),4,joint='curve')
chart.save(data/'seoul.webp',quality=90)

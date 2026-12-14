"""Match mapped entrances with Seoul Metro's 2025 canopy survey. See CITY-MODELS.md."""
import csv
import json
import math
import re
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

import osmium
from shapely import LineString, Point, STRtree

pbf, filename = sys.argv[1:]
stations = json.loads(subprocess.check_output([
    'node','--input-type=module','-e',
    "import {stations} from './src/subway.js';console.log(JSON.stringify(stations))"]))
def key(name):
    return re.sub(r'\(.*?\)|\s','',name).removesuffix('역')

records = defaultdict(list)
with open(filename,encoding='cp949',newline='') as f:
    for row in list(csv.reader(f))[2:]:
        _, line, title, ref, _, width, _, kind, _ = row
        records[key(title),ref.strip()].append((line,float(width) if width.replace(".","",1).isdigit() else 0,kind))

def xy(p):
    return round((p.lon-126.9035)*88360,2),round((37.5552-p.lat)*111000,2)

gates, steps, roads = [], [], []
for obj in osmium.FileProcessor(pbf).with_locations():
    t=obj.tags
    if obj.is_node() and t.get('railway')=='subway_entrance':
        x,z=xy(obj.location)
        if -13000<=x<25000 and -17000<=z<15000:
            gates.append((x,z,dict(t)))
    elif obj.is_way() and len(obj.nodes)>1 and t.get('highway') in (
            'steps','primary','secondary','tertiary','trunk','residential','unclassified','service'):
        if not obj.nodes[0].location.valid(): continue
        x,z=xy(obj.nodes[0].location)
        if not (-15000<x<27000 and -19000<z<17000): continue
        if all(n.location.valid() for n in obj.nodes):
            line=LineString([xy(n.location) for n in obj.nodes])
            if line.length>1:
                (steps if t['highway']=='steps' else roads).append(line)

stairs,streets=STRtree(steps),STRtree(roads)
out=[]
for x,z,t in gates:
    pt=Point(x,z)
    text=t.get('description:ko',t.get('description',t.get('name','')))
    match=re.search(r'(.+?역)\s*([0-9-]+)',text)
    ref=t.get('ref',match[2] if match else '').strip()
    if not re.fullmatch(r'\d+(-\d+)?',ref): ref=''
    def distance(s):return math.hypot(s['x']-x,s['z']-z)
    near=[s for s in stations if distance(s)<650]
    candidates=[s for s in near if match and key(match[1])==key(s['name'])]
    station=min(candidates or near,key=distance) if near else None
    # Unmatched POIs keep their point, never borrow a distant station's canopy.
    if station and not candidates and (match or distance(station)>310):station=None
    choices=[] if not station else [r for r in records[key(station['name']),ref]
                                     if r[0] in [l['badge'] for l in station['lines']]]
    number,width,roof=choices[0] if len(choices)==1 else ('',0,'')
    stair=steps[stairs.nearest(pt)]
    if stair.distance(pt)<3:
        a,b=stair.coords[0],stair.coords[-1]
        if math.dist(a,(x,z))>math.dist(b,(x,z)):a,b=b,a
        # The mapped entrance denotes the street end of the staircase.
        dx,dz=a[0]-b[0],a[1]-b[1]
    else:
        street=roads[streets.nearest(pt)]
        u=street.project(pt)
        a=street.interpolate(max(0,u-5))
        b=street.interpolate(u+5)
        dx,dz=b.x-a.x,b.y-a.y
        if station and dx*(x-station['x'])+dz*(z-station['z'])<0:dx,dz=-dx,-dz
    if t.get('highway')=='elevator':roof='승강기'
    out.append([x,z,round(math.degrees(math.atan2(dz,dx)),1),ref,width,roof,
                station['railId'] if station else None,number])
# Avoid assigning one survey row to multiple physical mouths.
counts=Counter((r[6],r[3]) for r in out if r[7])
for r in out:
    if counts[r[6],r[3]]>1:
        r[4],r[5],r[7]=0,'',''
print(len(out),Counter(r[5] for r in out),sum(1 for r in out if r[4]),'widths')
Path('src/exit-data.json').write_text('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in out)+'\n]\n')

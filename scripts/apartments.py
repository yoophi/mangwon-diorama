"""Rebuild compact per-building geometry in the matched housing inventory.
Use corrected dist terrain. Optional second argument checks OA-22424.
"""
import csv
import json
import math
import sys
from collections import Counter
from pathlib import Path
from shapely import Polygon, union_all
from shapely.affinity import translate
from commercial import surveys, tiles, plant, ground, ring

file = Path('scripts/apartments.tsv')
with open(sys.argv[1] if len(sys.argv)>1 else file, encoding='utf8') as f:
    rows = list(csv.DictReader(f, delimiter='\t'))

if len(sys.argv)>2:
    with open(sys.argv[2], encoding='cp949', errors='replace') as f:
        ledger = {r[14]:r for r in csv.reader(f) if r[18]=='주건축물' and
                  r[27] in ('공동주택','단독주택') and int(r[34] or 0)>=15}
    assert len(ledger)==14353
    seen=set()
    for r in rows:
        if not r['register']:
            continue
        k=r['register']
        assert k not in seen
        seen.add(k)
        t=ledger[k]
        assert t[34]==r['floors'] and t[17].strip()==r['unit']
        if r['source']=='register':
            assert float(t[36])==float(r['height'])
    print(len(seen),'linked of',len(ledger))

source = surveys(rows)
def geometry(refs):
    parts,levels=[],[]
    for ref in refs:
        t,i=ref.split(':')
        d=source[t]
        p=Polygon(d['buildings'][int(i)][0])
        x,z=tiles.get(t,(11095.12,6539.08))
        parts.append(translate(p.buffer(0),x,z))
        levels.extend(ground(d['terrain'],*pt) for pt in p.exterior.coords[:-1])
    p=union_all(parts,grid_size=.05)
    if p.geom_type!='Polygon':
        p=p.buffer(.24,join_style='mitre').buffer(-.24,join_style='mitre')
    if p.geom_type!='Polygon' or p.area<60 or p.interiors:
        return
    a,b,c=list(p.minimum_rotated_rectangle.exterior.coords)[:3]
    if math.dist(a,b)<math.dist(b,c):
        a,b=b,c
    angle=math.atan2(b[1]-a[1],b[0]-a[0])
    ratio=math.dist(a,b)**2/p.minimum_rotated_rectangle.area
    core=plant(p)
    levels.sort()
    y=round(levels[len(levels)//2],2)
    args=[y,round(levels[0]-1.6,2),*core,round(angle,4)]
    # Only split buildings need a second outline for their single metro owner.
    if len(refs)>1:
        outline=ring(p.simplify(.09))
        if not Polygon(outline).is_valid:
            return
        args.append(outline)
    return args,ratio

output=[]
for r in rows:
    geo=geometry(r['rows'].split(','))
    if not geo:
        print('review',r['object'])
        continue
    shape,ratio=geo
    floors=int(r['floors'])
    assert floors>=15 and 2.25*floors<=float(r['height'])<=5*floors
    r['profile']='crown' if floors>=35 else 'slab' if ratio>=2.2 else 'tower'
    r['shape']=json.dumps(shape,separators=(',',':'))
    r['solo']='-'
    if r['gangnam']:
        alt=geometry(['gangnam:'+i for i in r['gangnam'].split(',')])
        if alt:r['solo']=json.dumps(alt[0],separators=(',',':'))
    output.append(r)
print(len(output),Counter(r['profile'] for r in output),Counter(r['source'] for r in output))
with file.open('w',encoding='utf8') as f:
    writer=csv.DictWriter(f,fieldnames=list(output[0]),delimiter='\t',lineterminator='\n')
    writer.writeheader()
    writer.writerows(output)

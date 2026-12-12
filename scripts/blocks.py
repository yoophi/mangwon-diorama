"""Build atlas tiles from the separate survey extracts. Run from repository root."""
import json,sys
from pathlib import Path
from shapely.geometry import Polygon,LineString,box
from shapely import get_parts,STRtree
from shapely.ops import unary_union
def paths(d):
 boundary=box(-999,-999,999,999)
 buildings=[Polygon(b[0]).buffer(.55) for b in d['buildings']]
 index=STRtree(buildings)
 rows=[]
 for coords,w,name,one,k in d['roads']:
  line=LineString(coords)
  if k in ('footway','pedestrian','path'):lines=[line]
  elif k in ('residential','living_street','secondary','tertiary') and name:
   lines=[line.offset_curve(sign*(w/2+(.85 if w>=7 else -.42))) for sign in (-1,1)]
  else:continue
  for curve in lines:
   hits=index.query(curve,predicate='intersects')
   if len(hits):curve=curve.difference(unary_union([buildings[i] for i in hits]))
   for part in get_parts(curve.intersection(boundary)):
    if part.length>=15:rows.append([k,[[round(x,2),round(z,2)] for x,z in part.coords]])
 return rows
def pack(key):
 root=Path(sys.argv[1])/key
 read=lambda n:json.loads((root/(n+'.json')).read_text())
 d=read('base')
 d.update(buildings=read('buildings'),street=read('trees'),canopy=read('canopy'),flow=read('flow'),guide=read('extra')+read('guide'))
 if (root/'origins.json').exists():d['origins']=read('origins')
 index=STRtree([Polygon(row[0]).buffer(3) for row in d['buildings']])
 from shapely.geometry import Point
 d['trees']=[p for p in d['trees'] if not len(index.query(Point(*p[:2]),predicate='intersects'))]
 d['walks']=paths(d)
 out=Path('public/tiles');out.mkdir(exist_ok=True)
 tmp=out/(key+'.tmp.json')
 tmp.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
 tmp.replace(out/(key+'.json'))
 print(key,len(d['buildings']),len(d['walks']),flush=True)
 # Use the same surface renderer with the available land-use polygons.
 from subprocess import run
 run([sys.executable,'scripts/paint.py','--tile',str(root)],check=True)
for key in sys.argv[2:]:pack(key)

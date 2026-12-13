from bulk import ring,center
from pathlib import Path
from collections import Counter
import json,gzip,sqlite3,time,re,sys
import shapely as sh
import numpy as np
from shapely.geometry import Polygon,box
from shapely.geometry.polygon import orient
clip=box(-1000,-1000,1000,1000)
def save(p,d):
 tmp=p.with_suffix('.tmp');tmp.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'),allow_nan=False));tmp.replace(p)
def packed(p,d):
 temp=p.with_suffix('.tmp')
 with gzip.open(temp,'wt',compresslevel=2) as f:f.write(json.dumps(d,ensure_ascii=False,separators=(',',':'),allow_nan=False))
 temp.replace(p)
def ix(k):return tuple(map(int,k[1:].split('z')))
def parts(g):
 if g.is_empty:return
 if not g.is_valid:g=g.buffer(0)
 if not clip.contains(g):g=g.intersection(clip)
 for p in ([g] if g.geom_type=='Polygon' else sh.get_parts(g)):
  if p.geom_type!='Polygon' or p.area<3:continue
  p=p.simplify(.09)
  if p.exterior.is_ccw:p=sh.reverse(p)
  q=sh.get_coordinates(p.exterior)[:-1].round(2)
  if len(q)<3:continue
  poly=Polygon(q)
  if not poly.is_valid or poly.area<2 or poly.exterior.is_ccw:continue
  yield q.tolist()
db=sqlite3.connect('file:register.db?mode=ro',uri=True)
db.execute('PRAGMA cache_size=-28000')
def key(a):
 n=str(a['DBJSFLOOR'] or '').strip()
 return (a['ADDRESS'],int(float(n)) if n.replace('.','',1).isdigit() else 0,str(a['SAYONG_YEA'] or '').strip()[:4],round(a['DBYUNMYUN'] or 0,1))
def city(k):
 p=Path(k);dst=p/'municipal.gz'
 if dst.exists():return
 lat,lon=center(k)
 rows=json.load(gzip.open(p/'city.gz'))
 counts=Counter(key(f['attributes']) for f in rows)
 buildings=[];seen=set();skipped=[]
 for f in rows:
  if not f.get('geometry'):continue
  a=f['attributes'];oid=a['OBJECTID'];pnu,n,yr,area=key(a);name=(a['BLDG_NAME'] or '').strip()
  if oid in seen:continue
  seen.add(oid)
  if n<0 or n>130:n=0
  matches=[]
  if area>0 and pnu and counts[key(a)]==1:
   matches=db.execute("SELECT height,base FROM registers WHERE pnu=? AND floors=? AND (?='' OR yr=?) AND abs(area-?)<0.15",(pnu,n,yr,yr,area)).fetchall()
  if not n and ((len(matches)==1 and matches[0][1]==0) or '지하주차장' in name or ('역' in name and ('지하철' in name or '호선' in name) and (a['SHAPE.AREA'] or 0)>350)):
   skipped.append([oid,name]);continue
  measured=matches[0][0] if n and len(matches)==1 and 2.2*n<=matches[0][0]<=6*n+2 else None
  polys=[]
  for ring0 in f['geometry']['rings']:
   if len(ring0)<4:continue
   q=Polygon([(round((x-lon)*88360,2),round((lat-y)*111000,2)) for x,y,*_ in ring0])
   if not q.is_valid:q=q.buffer(0)
   if q.area>0:polys.append(q)
  if not polys:continue
  g=polys[0]
  for extra in polys[1:]:g=g.symmetric_difference(extra)
  for outline in parts(g):
   buildings.append([oid,outline,n,(a['DBGJCD'] or '').strip(),measured,(a['DBJYDCD'] or '').strip()])
 packed(dst,buildings);save(p/'excluded.json',skipped)
 print(k,len(rows),len(buildings),sum(bool(b[4]) for b in buildings),flush=True)
if __name__=='__main__':
 for r in range(int(sys.argv[1]),int(sys.argv[2])+1):
  remain=ring(r)
  while remain:
   for k in list(remain):
    if (Path(k)/'city.gz').exists():city(k);remain.remove(k)
   if remain:time.sleep(2)
  print('municipal',r,'ready',flush=True)

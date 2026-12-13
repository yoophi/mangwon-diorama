"""Compute light, reusable summaries as building data become available."""
from regional import *
import numpy as np
import shapely as sh
def read_json(p):return json.loads(p.read_text())
def digest(buf):return hashlib.sha256(buf).hexdigest()
def prep(i):
 directory=data/i
 roads=workspace/(i+'.trees.json')
 t=read_json(roads)
 bbuf=(directory/'buildings.json').read_bytes();bh=digest(bbuf)
 p=workspace/(i+'.extra.json')
 eb=p.read_bytes();eh=digest(eb);features=json.loads(eb)
 meta=workspace/(i+'.report.json')
 if meta.exists():
  old=read_json(meta)
  if old['buildings']==bh and old['extra']==eh and (workspace/(i+'.canopy.json')).exists():return
 b=json.loads(bbuf)
 caps={};features_report=[]
 if b:
  pts=np.asarray([q for row in b for q in row[0]],dtype=np.float64)
  idx=np.repeat(np.arange(len(b)),[len(row[0]) for row in b])
  polygons=sh.polygons(sh.linearrings(pts,indices=idx))
  invalid=~sh.is_valid(polygons)
  if invalid.any():polygons[invalid]=sh.buffer(polygons[invalid],0)
  tree=sh.STRtree(polygons)
  if t:
   q=sh.points([[x,z]for x,z,*_ in t])
   gaps=sh.distance(q,polygons[tree.nearest(q)])
   caps={str(j):round(max(0,float(gaps[j])-.2),2) for j in np.nonzero(gaps<6)[0]}
   # Independently compare first and last limited trees with an unindexed distance scan.
   for j in list(caps)[:1]+list(caps)[-1:]:
    assert caps[j]==round(max(0,float(np.nanmin(sh.distance(polygons,q[int(j)])))-.2),2)
  for kind,name,x,z,addr,info,url in features:
   point=sh.Point(x,z);j=int(tree.nearest(point));gap=float(point.distance(polygons[j]))
   features_report.append([name,x,z,round(gap,2),j if gap<1e-6 else None,b[j][1] if gap<1e-6 else None,url])
 write(workspace/(i+'.canopy.json'),caps)
 write(meta,dict(buildings=bh,extra=eh,count=len(b),caps=len(caps),hidden=sum(g<.6 for g in caps.values()),points=features_report))
 print(i,len(b),len(t),len(caps),len(features),flush=True)
def sweep(ids,wait):
 todo=list(ids)
 while todo:
  for i in list(todo):
   if not (data/i/'origins.json').exists() or not (workspace/(i+'.extra.json')).exists():continue
   try:prep(i)
   except json.decoder.JSONDecodeError:continue
   todo.remove(i)
  if todo and wait:time.sleep(3)
  else:break
if __name__=='__main__':
 for r in list(map(int,sys.argv[1:])) or RINGS:
  sweep(RINGS[r],True)
  print('ready',r,flush=True)

from outer import *
from fix import clean,read,put,ref
import numpy as np
import shapely as sh
from collections import Counter,defaultdict
def staged(k,n):
 return json.load(open(Path('work')/k/(n+'.json')))
def ready():
 # When the other data pipeline is still working, expose only fully checked blocks.
 if not os.getenv('WAIT_BUILDINGS'):
  yield from outer
  return
 pending=list(outer)
 while pending:
  available=[k for k in pending if (Path('../data')/k/'origins.json').exists() and (Path('../data')/k/'buildings.json').exists()]
  if available:
   for k in available:
    pending.remove(k)
    yield k
  else:time.sleep(3)
def finalize():
 n=radius*256+129
 grid=np.zeros((n,n))
 def sub(k):
  dx,dz=allkeys[k]
  row=(radius+dz)*128;col=(radius+dx)*128
  return grid[row:row+129,col:col+129]
 for k in outer:sub(k)[:]=np.load(k+'.npy')
 for k in outer:
  water=sh.unary_union([sh.Polygon(p)for i,p in staged(k,'land')['polygons'] if i==7 and sh.Polygon(p).area>100000])
  if water.is_empty:continue
  xx,zz=np.meshgrid(np.arange(129)*15.625-1000,np.arange(129)*15.625-1000)
  mask=sh.contains_xy(water,xx,zz)&(sub(k)<20)
  sub(k)[mask]=5
 for k in allkeys:
  if k not in outer:sub(k)[:]=ref['terrain'] if k=='c' else read(k,'base')['terrain']
 for k in ready():
  dest=Path('../data')/k
  dest.mkdir(exist_ok=True,parents=True)
  d=staged(k,'base')
  d['terrain']=sub(k).tolist()
  g=staged(k,'guide')
  rows=[];same=defaultdict(list)
  for v in g:
   cat,n,x,z,addr,h,src=v
   if cat=='화장실':
    same[x,z].append(v);continue
   if cat=='공원' and not any(t in n for t in ['공원','숲길','생태숲','수목원','근린숲','문화숲','서울숲','자연휴양림','시민의숲','서울식물원']):continue
   if cat in ('공원','교통') and any(r[:2]==v[:2] for r in rows):continue
   rows.append(v)
  for xy,group in same.items():
   v=group[0]
   if len(group)>1:
    if len({r[4] for r in group})!=1 or not v[4]:continue
    v[1]=v[4]+' 개방화장실'
    if len({r[5]for r in group})!=1:v[5]='서울시 등록 정보 · 개방시간 현장 확인'
   rows.append(v)
  put(k,'land',staged(k,'land'))
  put(k,'guide',sorted(rows))
  candidates=d['trees'];bad=set()
  if (dest/'buildings.json').exists():
   t=sh.STRtree([sh.Polygon(b[0])for b in read(k,'buildings')])
   if candidates:bad=set(t.query(sh.points(candidates),predicate='dwithin',distance=2.7)[0])
   d['trees']=[p for i,p in enumerate(candidates)if i not in bad]
  else:print('BUILDINGS PENDING',k,flush=True)
  put(k,'base',d)
  print(k,'trees',len(candidates),'-',len(bad),'poi',len(rows),flush=True)
if __name__=='__main__':finalize()

from common import *
import numpy as np
from shapely import Polygon,unary_union,contains_xy
def read(k,n):return json.load(open(Path('../data')/k/(n+'.json')))
root=Path('../../mangwon-diorama/public')
ref=json.load(open(root/'map.json'))
def put(k,n,q):
 f=Path('../data')/k/(n+'.json')
 f.with_suffix('.temp').write_text(json.dumps(q,separators=(',',':'),ensure_ascii=False,allow_nan=False));f.with_suffix('.temp').replace(f)
def kernel(h,r):return np.lib.stride_tricks.sliding_window_view(np.pad(h,(r,r),mode='reflect'),(2*r+1,)*2)
def clean(h):
 # Isolated Terrarium voids are not terrain depressions.
 for _ in range(3):
  err=h<0
  if not err.any():break
  m=kernel(h,2)[err]
  m[m<0]=np.nan
  h[err]=np.nanmedian(m,axis=(1,2))
 h[~np.isfinite(h)]=5
 # Trim isolated peaks and pits of less than two samples.
 k=kernel(h,1)
 h=np.clip(h,np.quantile(k,.25,axis=(2,3)),np.quantile(k,.75,axis=(2,3)))
 return h.round(1)
def roads(k,d):
 axis=0 if k in ('w','e') else 1
 sign=1 if k in ('n','w') else -1
 ends=[p[1-axis] for path,*_ in ref['roads'] for p in [path[0],path[-1]] if p[axis]==-1000*sign]
 for path,*_ in d['roads']:
  for p in [path[0],path[-1]]:
   if abs(p[axis]-sign*1000)>.35:continue
   nearest=min(ends,key=lambda t:abs(t-p[1-axis]))
   if abs(p[1-axis]-nearest)<.26:
    p[1-axis]=nearest;p[axis]=sign*1000
def filterguide(k):
 g=read(k,'guide')
 result=[]
 for p in g:
  cat,n,x,z,*_=p
  if cat=='공원' and ('공원' not in n and '숲길' not in n and '새빛문화숲' not in n or n=='가좌여린이공원'):continue
  if cat in ('공원','교통') and any(r[:2]==p[:2] for r in result):continue
  result.append(p)
 put(k,'guide',result)
def run():
 h=np.zeros((385,385))
 for k,(x,z) in tiles.items():
  iz=128*(z+1);ix=128*(x+1)
  h[iz:iz+129,ix:ix+129]=np.load(k+'.npy')
 h[128:257,128:257]=ref['terrain']
 h=clean(h)
 # Flat river level estimated from median water pixels, preserving terrain at shores.
 for k,(x,z) in tiles.items():
  iz=128*(z+1);ix=128*(x+1)
  water=unary_union([Polygon(p).buffer(0)for i,p in read(k,'land')['polygons'] if i==7 and Polygon(p).area>100000])
  if water.is_empty:continue
  xx,zz=np.meshgrid(np.arange(129)*15.625-1000,np.arange(129)*15.625-1000)
  use=contains_xy(water,xx,zz)
  part=h[iz:iz+129,ix:ix+129]
  part[use]=5
 h[128:257,128:257]=ref['terrain']
 for k,(x,z) in tiles.items():
  iz=128*(z+1);ix=128*(x+1)
  d=read(k,'base');d['terrain']=h[iz:iz+129,ix:ix+129].tolist()
  if len(k)==1:roads(k,d)
  put(k,'base',d)
  filterguide(k)
 # Urban high-rise interference in satellite elevation: conservative local ground envelope.
 g=clean(np.load('gangnam.npy'))
 envelope=np.quantile(kernel(g,7),.15,axis=(2,3))
 ground=np.quantile(kernel(envelope,7),.85,axis=(2,3))
 g=np.minimum(g,ground)
 g=np.mean(kernel(g,1),axis=(2,3)).round(1)
 d=read('gangnam','base');d['terrain']=g.tolist()
 put('gangnam','base',d)
 filterguide('gangnam')
if __name__=='__main__':run()

from bulk_tile import *
from fix import ref
from shapely import affinity
from functools import lru_cache
def coord(k):
 if k.startswith('x'):return tuple(map(int,k[1:].split('z')))
 return (0,0)if k=='c' else tiles[k]
def inspect(k):
 b=ref if k=='c' else read(k,'base')
 g=read(k,'guide') if k.startswith('x') else []
 land=read(k,'land')
 H=np.array(b['terrain']);assert H.shape==(129,129) and np.isfinite(H).all()
 edges=defaultdict(set)
 for path,*t in b['roads']:
  assert len(path)>=2 and all(a!=b for a,b in zip(path,path[1:])) and max(abs(q)for p in path for q in p)<=1000
  for point in [path[0],path[-1]]:
   for i in [0,1]:
    if abs(point[i])==1000:edges[i,int(point[i])].add(point[1-i])
 water=sh.unary_union([Polygon(p)for i,p in land['polygons'] if i==7])
 invalid=[p for i,p in land['polygons']if not Polygon(p).is_valid]
 assert not invalid,k
 assert all(abs(x)<=1000 and abs(z)<=1000 and src.startswith('https://') and n for kind,n,x,z,addr,h,src in g)
 assert len({(x,z)for kind,n,x,z,*_ in g if kind=='화장실'})==sum(kind=='화장실'for kind,*_ in g)
 cat=collections.Counter(p[0]for p in g)
 counts=[len(b['roads']),len(land['polygons']),len(b['trees']),len(g),cat['교통'],cat['공원'],cat['화장실'],cat['편의점'],cat['자전거'],cat['공공시설']]
 return H,edges,water,counts
def wet(w,axis,side):
 line=LineString([((side,i) if not axis else (i,side)) for i in [-1000,1000]])
 return affinity.translate(w.intersection(line),-side*(1-axis),-side*axis)
def pairs(r):
 for k in blocks(r):
  x,z=coord(k)
  for dx,dz in [(1,0),(0,1),(-1,0),(0,-1)]:
   i,j=x+dx,z+dz
   if not (-6<=i<=12 and -8<=j<=7):continue
   if max(abs(i),abs(j))>r or (max(abs(i),abs(j))==r and dx+dz<0):continue
   yield k,key(i,j),int(dx==0),1000*(dx+dz)
def audit(r):
 results={};matched=count=0;errors=[]
 for k in blocks(r):results[k]=inspect(k)
 for k,j,axis,side in pairs(r):
  if j not in results:results[j]=inspect(j)
  h,e,w,_=results[k];hh,ee,ww,_=results[j]
  a=(h if axis==0 else h.T)[:,0 if side<0 else -1]
  b=(hh if axis==0 else hh.T)[:,0 if side>0 else -1]
  delta=float(max(abs(a-b)))
  diff=wet(w,axis,side).symmetric_difference(wet(ww,axis,-side)).length
  x=e[axis,side];y=ee[axis,-side]
  if delta or diff>.01 or x!=y:errors.append([k,j,axis,side,delta,round(diff,4),sorted(x-y),sorted(y-x)])
  matched+=len(x&y);count+=1
 rows=[[k,*results[k][3]]for k in blocks(r)]
 combined=list(map(int,np.sum([q[1:]for q in rows],axis=0)))
 rows.append(['합계',*combined])
 report=dict(radius=r,rows=rows,errors=errors,matched=matched,count=count,min=min(results[k][0].min()for k in blocks(r)),max=max(results[k][0].max()for k in blocks(r)))
 put(Path('.'),f'audit{r}',report)
 print('checked',r,'pairs',count,'roads',matched,'totals',combined,'errors',len(errors),str(errors)[:1200],flush=True)
 return report
if __name__=='__main__':
 for r in map(int,sys.argv[1:]):audit(r)

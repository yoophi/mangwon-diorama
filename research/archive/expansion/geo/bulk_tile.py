from bulk_index import *
from fix import read
from collections import defaultdict
def block(k):
 dx,dz=map(int,k[1:].split('z'))
 f=Path(os.getenv('BUCKETS','bins'))/(k+'.pickle')
 with f.open('rb') as src:lines,footprints,poi=pickle.load(src)
 out=Path(os.getenv('TARGET','../data'))/k;out.mkdir(exist_ok=True,parents=True)
 x0=dx*2000;z0=dz*2000
 def points(seq):
  result=[]
  for x,z in seq:
   p=[round(n,3) if 999.95<abs(n)<1000 else round(n,1) for n in (x-x0,z-z0)]
   if not result or p!=result[-1]:result.append(p)
  return result
 R=box(x0-1000,z0-1000,x0+1000,z0+1000)
 sh.prepare(R)
 guideRows=[]
 for cat,n,x,z,*other in poi:
  if not (-1000<=x-x0<1000 and -1000<=z-z0<1000):continue
  if any(r[0]==cat and r[1]==n and math.hypot(r[2]+x0-x,r[3]+z0-z)<(85 if cat=='교통' else 6) for r in guideRows):continue
  guideRows.append([cat,n,round(x-x0,2),round(z-z0,2),*other])
 put(out,'guide',tidy(sorted(guideRows)))
 roads=[];rail=[];areas=[];polys=[];water=[];trees=[];exclude=[];green=[];bridges=[]
 for line,w,n,ow,hw,train,bridge,tunnel in lines:
  if not R.intersects(line):continue
  for q in sh.get_parts(line.intersection(R)):
   if q.geom_type!='LineString' or q.length<.001:continue
   p=points(q.simplify(.35).coords)
   if len(p)<2:continue
   if train:rail.append((q.length,p));continue
   if tunnel:continue
   if bridge:bridges.append(len(roads))
   roads.append([p,w,n if w>=5 else '',ow,hw])
   exclude.append(q.buffer(w*.5+1.6,quad_segs=2))
 for poly,tag,n in footprints:
  if not R.intersects(poly):continue
  for q in polygons(poly.intersection(R)):
   if q.area<5 and use[tag]!=7:continue
   p=points(q.simplify(.35).exterior.coords)
   if use[tag]==7 and any(abs(a-x0)==1000 or abs(b-z0)==1000 for a,b in q.exterior.coords):
    p=points(q.exterior.coords)
   if len(p)<4 or not Polygon(p).is_valid:p=points(q.exterior.coords)
   if len(p)<4 or not Polygon(p).is_valid:
    p=[[round(a-x0,5),round(b-z0,5)]for a,b in q.exterior.coords]
    assert Polygon(p).is_valid,(k,n,tag,q.area)
   i=use[tag]
   polys.append((q.area,[i,p]))
   if i==7:water.append((q.area,p[:-1]))
   if i in (2,3,4,7):areas.append([p[:-1],tag if i!=7 else 'water'])
   if tag in ('forest','park','wood','garden','scrub','cemetery'):
    green.append((q,tag))
   else:exclude.append(q)
 if green:
  rng=np.random.default_rng(111+dx*4+dz)
  seen=[]
  for q,tag in sorted(green,key=lambda a:a[0].area):
   # Visual vegetation only, not surveyed street trees.
   a,b,c,d=q.bounds
   count=int((c-a)*(d-b)/(90 if tag in ('forest','wood') else 170))
   pts=sh.points(rng.uniform(a,c,count),rng.uniform(b,d,count));pts=pts[sh.contains(q,pts)]
   if seen and len(pts):
    keep=np.ones(len(pts),dtype=bool)
    keep[sh.STRtree(seen).query(pts,predicate='within')[0]]=False
    pts=pts[keep]
   seen.append(q)
   trees.extend(pts)
  if trees and exclude:
   tree=sh.STRtree(exclude)
   mask=np.ones(len(trees),dtype=bool)
   mask[tree.query(trees,predicate='intersects')[0]]=False
   trees=np.array(trees)[mask]
 trees=points([(p.x,p.y) for p in trees])
 put(out,'land',dict(classes=L['classes'],polygons=[p for _,p in sorted(polys,reverse=True)],lots={}))
 h=np.load(k+'.npy')
 # Eliminate only isolated river spikes. Never modify a shared DEM sample.
 waterMask=sh.unary_union([Polygon(p) for area,p in water if area>100000])
 if not waterMask.is_empty:
  xx,zz=np.meshgrid(np.arange(1,128)*15.625-1000,np.arange(1,128)*15.625-1000)
  mask=sh.contains_xy(waterMask,xx,zz)&(h[1:-1,1:-1]<20)
  h[1:-1,1:-1][mask]=5
 d=dict(terrain=h.tolist(),roads=roads,areas=areas,water=max(water,default=(0,[]))[1],trees=trees,rail=max(rail,default=(0,[]))[1])
 size=len(trees)
 if (out/'buildings.json').exists():protect(d,k)
 put(out,'base',d)
 print(k,len(roads),len(polys),len(guideRows),'removed',size-len(d['trees']),flush=True)
def tidy(g):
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
 return sorted(rows)
def protect(d,k):
 candidates=d['trees']
 if not candidates:return 0
 t=sh.STRtree([sh.Polygon(b[0])for b in read(k,'buildings')])
 bad=set(t.query(sh.points(candidates),predicate='dwithin',distance=2.7)[0])
 d['trees']=[p for i,p in enumerate(candidates)if i not in bad]
 return len(bad)
def blocks(r):
 return [key(x,z)for z in range(-8,8)for x in range(-6,13)if max(abs(x),abs(z))==r]
if __name__=='__main__':
 for k in sys.argv[1:]:block(k)

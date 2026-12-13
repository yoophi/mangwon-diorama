from finish_outer import *
from shapely.geometry import Polygon,LineString
from shapely import STRtree,points,affinity
import sys
fast='--edges' in sys.argv
rows=[];base={'c':ref};w={};matched=0;count=0;errors=[];cut=0;near=[]
for k in allkeys:
 if k!='c':base[k]=staged(k,'base') if fast and k in outer else read(k,'base')
 if os.getenv('PATCH_DIR') and (Path(os.environ['PATCH_DIR'])/k/'base.json').exists():
  base[k]=json.load(open(Path(os.environ['PATCH_DIR'])/k/'base.json'))
 b=base[k];land=staged(k,'land') if fast and k in outer else read(k,'land')
 w[k]=sh.unary_union([Polygon(p)for i,p in land['polygons'] if i==7])
 if k not in outer or fast:continue
 assert np.asarray(b['terrain']).shape==(129,129)
 assert 0<=np.min(b['terrain'])<=np.max(b['terrain'])<=1000
 for p,*_ in b['roads']:
  assert len(p)>=2 and all(max(map(abs,q))<=1000 for q in p)
  assert all(a!=b for a,b in zip(p,p[1:]))
 g=read(k,'guide')
 assert all(abs(x)<=1000 and abs(z)<=1000 and src.startswith('https://') and n for kind,n,x,z,addr,h,src in g)
 assert len({(x,z)for kind,n,x,z,*_ in g if kind=='화장실'})==sum(kind=='화장실'for kind,*_ in g)
 assert all(Polygon(p).is_valid for i,p in land['polygons'])
 t=STRtree([Polygon(b[0]) for b in read(k,'buildings')])
 if b['trees']:assert not len(t.query(points(b['trees']),predicate='dwithin',distance=2.7)[0]),k
 cut+=len(staged(k,'base')['trees'])-len(b['trees'])
 cats=Counter(i[0] for i in g)
 rows.append((k,len(b['roads']),len(land['polygons']),len(b['trees']),len(g),cats['교통'],cats['공원'],cats['화장실'],cats['편의점'],cats['자전거'],cats['공공시설']))
for k,(x,z) in allkeys.items():
 for j,(a,b) in allkeys.items():
  if k not in outer and j not in outer:continue
  if (a-x,b-z) not in [(0,1),(1,0)]:continue
  axis=int(a==x)
  def edge(q,side):
   line=LineString([((side,i) if not axis else (i,side)) for i in [-1000,1000]])
   return affinity.translate(w[q].intersection(line),-side*(1-axis),-side*axis)
  def roads(q,side):
   return {p[1-axis] for path,*_ in base[q]['roads'] for p in [path[0],path[-1]] if p[axis]==side}
  def terrain(q):return np.asarray(base[q]['terrain']).T if axis else np.asarray(base[q]['terrain'])
  assert np.array_equal(terrain(k)[:,-1],terrain(j)[:,0]),(k,j)
  miss=roads(k,1000)^roads(j,-1000)
  wd=edge(k,1000).symmetric_difference(edge(j,-1000)).length
  for v in miss:
   target,side=(j,-1000) if v in roads(k,1000) else (k,1000)
   dist=min(math.hypot(p[axis]-side,p[1-axis]-v) for path,*_ in base[target]['roads'] for p in (path[0],path[-1]))
   if dist>.5:errors.append((k,j,v,dist))
   else:near.append((k,j,v,round(dist,3)))
  if wd>.01:errors.append((k,j,'water',wd))
  matched+=len(roads(k,1000)&roads(j,-1000))
  count+=1
print('edges',count,'roads',matched,'cut',cut,'errors',errors,'near',near)
Path(f'near{radius}.json').write_text(json.dumps(near))
assert not errors
if fast:quit()
rows.append(('합계',*np.sum([q[1:]for q in rows],axis=0)))
with open(f'table{radius}.md','w') as f:
 for row in rows:print('| '+' | '.join(map(str,row))+' |',file=f)

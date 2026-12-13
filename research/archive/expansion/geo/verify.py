from fix import *
from shapely.geometry import LineString
from shapely import STRtree,points,affinity
from collections import Counter
base={'c':ref};w={};rows=[];count=0
for k in ['c',*centers]:
 if k!='c':base[k]=read(k,'base')
 b=base[k];land=read(k,'land')
 w[k]=unary_union([Polygon(p) for i,p in land['polygons'] if i==7])
 if k=='c':continue
 assert np.asarray(b['terrain']).shape==(129,129)
 assert 0<=np.min(b['terrain'])<=np.max(b['terrain'])<=200
 for p,*_ in b['roads']:
  assert len(p)>=2 and all(max(map(abs,q))<=1000 for q in p)
  assert all(a!=b for a,b in zip(p,p[1:]))
 g=read(k,'guide')
 assert all(abs(x)<=1000 and abs(z)<=1000 and src.startswith('https://') and n for kind,n,x,z,addr,h,src in g)
 assert len({(x,z)for kind,n,x,z,*_ in g if kind=='화장실'})==sum(kind=='화장실'for kind,*_ in g)
 ib=[p for i,p in land['polygons'] if not Polygon(p).is_valid]
 print(k,'invalid polygons',len(ib))
 t=STRtree([Polygon(b[0]).buffer(0) for b in read(k,'buildings')])
 assert not len(t.query(points(b['trees']),predicate='dwithin',distance=2.7)[0])
 cats=Counter(i[0] for i in g)
 rows.append((k,len(b['roads']),len(land['polygons']),len(b['trees']),len(g),cats['교통'],cats['공원'],cats['화장실'],cats['편의점'],cats['자전거'],cats['공공시설']))
tiles['c']=(0,0)
for k,(x,z) in tiles.items():
 for j,(a,b) in tiles.items():
  if (a-x,b-z) not in [(0,1),(1,0)]:continue
  axis=int(a==x)
  def edge(q,side):
   line=LineString([((side,i) if not axis else (i,side)) for i in [-1000,1000]])
   return affinity.translate(w[q].intersection(line),-side*(1-axis),-side*axis)
  def roads(q,side):
   return {p[1-axis] for path,*_ in base[q]['roads'] for p in [path[0],path[-1]] if p[axis]==side}
  def terrain(q):return np.asarray(base[q]['terrain']).T if axis else np.asarray(base[q]['terrain'])
  assert np.array_equal(terrain(k)[:,-1],terrain(j)[:,0])
  assert roads(k,1000)==roads(j,-1000)
  assert edge(k,1000).symmetric_difference(edge(j,-1000)).length<.01
  count+=len(roads(k,1000))
print('matched',count)
rows.append(('합계',*np.sum([q[1:]for q in rows],axis=0)))
with open('table.md','w') as f:
 for row in rows:print('| '+' | '.join(map(str,row))+' |',file=f)

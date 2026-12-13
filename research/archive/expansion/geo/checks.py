from common import *
from shapely.geometry import Polygon,LineString
from shapely import unary_union
import numpy as np
M={};W={};C={};G={}
for k in ['c',*centers]:
 p=Path('../../mangwon-diorama/public') if k=='c' else Path('../data')/k
 D=json.load(open(p/('map.json' if k=='c' else 'base.json')))
 M[k]=np.asarray(D['terrain'])
 raw=[Polygon(r)for i,r in json.load(open(Path('../data')/k/'land.json'))['polygons'] if i==7]
 W[k]=unary_union([w.buffer(0) for w in raw])
 C[k]=[(x,z)for path,*_ in D['roads'] for x,z in [path[0],path[-1]] if abs(x)==1000 or abs(z)==1000]
 G[k]=json.load(open(p/'guide.json'))
 print(k, round(W[k].area),sum(not a.is_valid for a in raw),round(M[k].min(),1),round(M[k].max(),1),[(g[0],g[1])for g in G[k] if g[0] in ['교통','공원']])
tiles['c']=(0,0)
for k,(x,z) in tiles.items():
 for j,(a,b) in tiles.items():
  if (a-x,b-z) not in [(0,1),(1,0)]:continue
  axis=int(a==x)
  mm=M[k].T if axis else M[k]
  nn=M[j].T if axis else M[j]
  assert np.array_equal(mm[:,-1],nn[:,0])
  def edge(q,side):
   line=LineString([((side,i) if not axis else (i,side)) for i in [-1000,1000]])
   return [tuple(round(t,1) for t in l)for l in W[q].intersection(line).bounds] if False else round(W[q].intersection(line).length,1)
  def roads(q,side):
   return {p[1-axis] for p in C[q] if p[axis]==side}
  print(k,j,edge(k,1000),edge(j,-1000),len(roads(k,1000)),len(roads(j,-1000)),roads(k,1000)^roads(j,-1000))

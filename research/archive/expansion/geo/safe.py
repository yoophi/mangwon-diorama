from fix import *
from shapely import STRtree,points
import csv
def annotate():
 toilets={}
 for row in csv.reader(open('../../research/22586.csv',encoding='cp949',errors='replace')):
  if len(row)>5 and row[2].strip():toilets[(row[5],row[3],row[4])]=row[2].strip().replace('서울특별시 ','')
 for k,(lat,lon) in centers.items():
  g=read(k,'guide')
  g=[v for v in g if not (v[0]=='화장실' and v[1] in ['신설동역(2)','신정제7동주민센터','월드컵경기장역(1)','신논현역 화장실(9호선)'])]
  for v in g:
   if v[0]=='화장실' and not v[4].strip():
    add=[a for (n,x,y),a in toilets.items() if n==v[1] and abs((float(x)-lon)*X-v[2])<1 and abs((lat-float(y))*Y-v[3])<1]
    v[4]=add[0] if len(add)==1 else ''
  put(k,'guide',g)
  d=read(k,'base')
  tree=STRtree([Polygon(b[0]).buffer(0) for b in read(k,'buildings')])
  candidates=d['trees'];bad=set(tree.query(points(candidates),predicate='dwithin',distance=2.7)[0])
  print(k,len(candidates),len(bad),flush=True)
  d['trees']=[p for i,p in enumerate(candidates)if i not in bad]
  put(k,'base',d)
if __name__=='__main__':annotate()

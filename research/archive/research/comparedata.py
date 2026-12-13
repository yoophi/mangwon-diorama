import json, numpy as np,shapely as sh
from shapely.geometry import Point,Polygon
d=json.load(open('../mangwon/dist/map.json'))
polys=[Polygon(p).buffer(0) for p,*_ in d['buildings']]
tree=sh.STRtree(polys)
for source in (d['trees'],json.load(open('../mangwon/dist/trees.json'))):
 pts=sh.points([r[:2] for r in source])
 ids,house=tree.query(pts,predicate='intersects')
 print(len(source),len(ids),sum(house==4481),len(tree.query(pts,predicate='dwithin',distance=2)[0]))
for i,g in enumerate(polys):
 if i==4481 or g.distance(polys[4481])<4: print(i,np.round(g.bounds).astype(int),d['buildings'][i][1:])

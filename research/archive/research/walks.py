import json,math
from shapely.geometry import Polygon,LineString,Point,box
from shapely import get_parts
from shapely.ops import unary_union
dest='../mangwon/dist/'
D=json.load(open(dest+'map.json'))
obstacles=unary_union([Polygon(p).buffer(.52) for p,*_ in D['buildings']])
axis=LineString([(426.1,-317.5),(592.54,-83.99),(603.12,-69.2),(727.6,103.6)])
paths=[]
def route(line,kind):
 for g in get_parts(line.intersection(box(-998,-998,998,998)).difference(obstacles)):
  if g.length<15:continue
  paths.append([kind,[[round(x,2),round(y,2)] for x,y in g.simplify(.05).coords]])
for p,w,name,one,k in D['roads']:
 line=LineString(p)
 if k in ('footway','pedestrian','path'):route(line,k)
 elif name=='월드컵로' and line.distance(Point(592,-84))<150:continue
 elif k in ['residential','living_street','tertiary','secondary'] and name:
  for side in [-1,1]:route(line.offset_curve(side*(w*.5+(.9 if w>=7 else -.43))),'edge')
for side in [-1,1]:route(axis.offset_curve(side*7.31),'station')
route(LineString([[264,-6],[248,-70],[219,-177],[185,-315],[171,-351],[143,-405]]),'market')
import collections
print(collections.Counter(k for k,l in paths))
json.dump(paths,open(dest+'walks.json','w'),separators=(',',':'))

from inspectparcel import *
import shapely as sh
from shapely import affinity
import numpy as np
from pathlib import Path
S=Path('../mangwon/dist')
if not Path('before.json').exists():Path('before.json').write_bytes((S/'map.json').read_bytes())
D=json.load(open('before.json'))
t=pyproj.Transformer.from_crs(5174,4326,always_xy=True)
def convert(x,y):
 lon,lat=t.transform(x,y);return ((np.asarray(lon)-126.9035)*88360,(37.5552-np.asarray(lat))*111000)
R=box(-1000,-1000,1000,1000)
pnus=[];land=[];category=[];shopParcel={}
for row in s.iterShapeRecords(bbox=(190380,449300,192420,451360)):
 n=row.record[1].strip()
 if not n:continue
 g=ops.transform(convert,shape(row.shape.__geo_interface__)).buffer(0).intersection(R)
 if g.area<1:continue
 for poly in sh.get_parts(g):
  if poly.area<1:continue
  if row.record[0].startswith('11440123') and n[:-1].strip() in nums:shopParcel[nums.index(n[:-1].strip())]=len(land)
  pnus.append(row.record[0]);land.append(poly);category.append(n[-1])
print(len(land),collections.Counter(category))
def outline(g):return [[round(x,2),round(y,2)] for x,y in list(g.exterior.coords)[:-1]]
tree=sh.STRtree(land)
print('shops',[(p['name'],round(land[shopParcel[i]].distance(Point(p['x'],p['z'])),2)) for i,p in enumerate(shops[:11])])
if __name__=='__main__':
 data=[[category[i],outline(p)] for i,p in enumerate(land)]
 json.dump(data,open('parcels.json','w'),ensure_ascii=False,separators=(',',':'))
 P=[Polygon(p).buffer(0) for p,f,k in D['buildings']]
 stats=collections.Counter()
 for i,g in enumerate(P):
  ids=tree.query(g,predicate='intersects')
  if not len(ids):continue
  parts=[(g.intersection(land[j]).area/g.area,j) for j in ids]
  r,j=max(parts)
  stats[(category[j],int(r*5))]+=1
 print(stats)

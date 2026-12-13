import json,collections
from shapely import Polygon,Point
stats=json.load(open('results.json'));totals=sum((collections.Counter(v) for v in stats.values()),collections.Counter())
print(totals,totals-collections.Counter(stats['gangnam']))
ids=collections.defaultdict(list)
for k in stats:
 buildings=json.load(open(f'../data/{k}/buildings.json'));meta=json.load(open(k+'/metadata.json'))
 assert len(buildings)==len(meta['ids'])
 for b,oid in zip(buildings,meta['ids']):
  poly=Polygon(b[0]);assert poly.is_valid and not poly.exterior.is_ccw and poly.area>=2 and all(abs(v)<=1000 for a in b[0] for v in a)
  assert not b[3] or 2.2*b[1]<=b[3]<=6*b[1]+2
  ids[oid].append((k,b))
 if k=='gangnam':
  matches=[b for b in buildings if Polygon(b[0]).contains(Point(0,0))];assert len(matches)==1 and matches[0][3]==98.79
print('unique ids',len(ids))
seam=collections.Counter();mismatch=[]
for oid,rows in ids.items():
 if len(rows)==1:continue
 adjacent={k for k,b in rows}
 if len(adjacent)<2:continue
 seam[tuple(sorted(adjacent))]+=1
 if len(set(tuple(b[1:]) for k,b in rows))!=1:mismatch.append(oid)
print(seam,mismatch)

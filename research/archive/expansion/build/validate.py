import collections,json,sys
from pathlib import Path
import shapely as sh
def ring(r):
 if r==1:return ['nw','n','ne','w','e','sw','s','se']
 return [f'x{x}z{z}' for z in range(-r,r+1) for x in range(-r,r+1) if max(abs(x),abs(z))==r]
def validate(r):
 stats={};groups=collections.defaultdict(dict);tiles=ring(r)
 for k in tiles+ring(r-1):
  ref=Path(k)
  meta=json.load(open(ref/'metadata.json'))
  ids=meta['ids']+(json.load(open(ref/'overlap.json')) if (ref/'overlap.json').exists() else [])
  houses=json.load(open('../data/'+k+'/buildings.json'))
  for oid,b in zip(ids,houses):groups[oid][k]=b[1:]
  assert len(ids)==len(houses) and len(set(ids))>0,k
  if k not in tiles:continue
  stats[k]=collections.Counter(json.load(open(ref/('total.json' if (ref/'total.json').exists() else 'stats.json'))))
  assert len(houses)==stats[k]['all']==sum(stats[k][p] for p in ['register','floors','unknown'])
  assert sum(bool(b[3]) for b in houses)==stats[k]['register'] and sum(not b[1] for b in houses)==stats[k]['unknown']
  for i,b in enumerate(houses):
   g=sh.Polygon(b[0]);assert g.is_valid and not g.exterior.is_ccw and g.area>=2 and all(abs(v)<=1000 for t in b[0] for v in t),(k,i,b[:2])
   assert not b[3] or 2.2*b[1]<=b[3]<=6*b[1]+2
 counts=sum(stats.values(),collections.Counter());print('totals',counts)
 new={oid:v for oid,v in groups.items() if any(k in tiles for k in v)}
 shared={oid:v for oid,v in new.items() if len(v)>1}
 different={oid:v for oid,v in shared.items() if len(set(tuple(b)for b in v.values()))>1}
 print('unique, shared, conflicts',len(new),len(shared),len(different),list(different.items())[:3])
 json.dump(stats,open(f'results{r}.json','w'))
 json.dump({'counts':counts,'unique':len(new),'shared':len(shared),'different':different},open(f'summary{r}.json','w'),ensure_ascii=False)
 assert not different
if __name__=='__main__':validate(int(sys.argv[1]))

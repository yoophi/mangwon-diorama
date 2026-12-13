from validate import *
import numpy as np
from align import align
import time,os
def check(r):
 stats={};groups=collections.defaultdict(dict);tiles=ring(r)
 for k in tiles+ring(r-1):
  ref=Path(k)
  if r==3 and k in ('x3z-1','x3z1','x3z2','x1z3','x2z3','x3z3'):
   while not (ref/'updated').exists():time.sleep(1)
  while not (Path('../data')/k/'origins.json').exists():time.sleep(1)
  data=Path('../data')/k
  meta=json.load(open(ref/'metadata.json'))
  extra=json.load(open(ref/'overlap.json')) if (ref/'overlap.json').exists() else []
  ids=meta['ids']+extra
  origins=json.load(open(data/'origins.json'))
  assert len(origins)==len(extra)
  for i,oid in enumerate(extra,len(meta['ids'])):assert origins[str(i)]==('OSM' if oid.startswith('osm-') else 'Overture')
  houses=json.load(open(data/'buildings.json'))
  assert len(ids)==len(houses) and len(houses)>0,k
  for oid,b in zip(ids,houses):groups[oid][k]=b[1:]
  if k not in tiles:continue
  stats[k]=collections.Counter(json.load(open(ref/('total.json' if (ref/'total.json').exists() else 'stats.json'))))
  assert len(houses)==stats[k]['all']==sum(stats[k][p] for p in ['register','floors','unknown'])
  assert sum(bool(b[3]) for b in houses)==stats[k]['register'] and sum(not b[1] for b in houses)==stats[k]['unknown']
  assert all(not b[3] or 2.2*b[1]<=b[3]<=6*b[1]+2 for b in houses)
  coords=np.asarray([q for b in houses for q in b[0]])
  idx=np.repeat(np.arange(len(houses)),[len(b[0]) for b in houses])
  assert np.max(np.abs(coords))<=1000,k
  ex=sh.linearrings(coords,indices=idx);g=sh.polygons(ex)
  assert np.all(sh.is_valid(g)) and np.all(~sh.is_ccw(ex)) and np.min(sh.area(g))>=2,k
  print('ok',k,len(houses))
 counts=sum(stats.values(),collections.Counter());print('totals',counts)
 new={oid:v for oid,v in groups.items() if any(k in tiles for k in v)}
 shared={oid:v for oid,v in new.items() if len(v)>1}
 different={oid:v for oid,v in shared.items() if len(set(tuple(b)for b in v.values()))>1}
 print('unique, shared, conflicts',len(new),len(shared),len(different),list(different.items())[:3])
 json.dump(stats,open(f'results{r}.json','w'))
 json.dump({'counts':counts,'unique':len(new),'shared':len(shared),'different':different},open(f'summary{r}.json','w'),ensure_ascii=False)
 return different
if __name__=='__main__':
 r=int(sys.argv[1])
 if check(r):
  align(r);assert not check(r)

from pathlib import Path
import time,sys,json,gzip,collections
from shapely import Polygon
extra=json.load(open('regs3extra.json'))
def write(p,d):
 t=p.with_suffix('.tmp');t.write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False));t.replace(p)
def key(a):
 return (a['ADDRESS'],int(float((a['DBJSFLOOR'] or '').strip() or 0)),str(a['SAYONG_YEA'] or '').strip()[:4],round(a['DBYUNMYUN'] or 0,1))
def update(k):
 data=Path('../data')/k;ref=Path(k)
 if (ref/'updated').exists():return
 meta=json.load(open(ref/'metadata.json'));houses=json.load(open(data/'buildings.json'));origins=json.load(open(data/'origins.json'))
 summary=json.load(open(ref/'stats.json'))
 assert len(meta['ids'])==len(houses) and not origins,k
 attrs=[f['attributes'] for p in ref.glob('*.gz') for f in json.load(gzip.open(p))]
 counts=collections.Counter(key(a) for a in attrs)
 mapping={a['OBJECTID']:a for a in attrs}
 ids=[];new=[];filtered=[]
 for i,(oid,b) in enumerate(zip(meta['ids'],houses)):
  a=mapping[oid]
  name=a['BLDG_NAME'].strip()
  if not b[1] and '호선' in name and '역' in name and a['SHAPE.AREA']>200:
   print(k,'exclude',oid,name,a['SHAPE.AREA']);filtered.append(oid)
   meta['boundary'].pop(str(oid),None)
   continue
  pnu,n,yr,area=key(a)
  if pnu in extra and n>0 and b[3] is None and counts[key(a)]==1:
   matches=[r for r in extra[pnu] if n==r[0] and (not yr or yr==r[2]) and area>0 and abs(area-r[5])<.15]
   if len(matches)==1 and 2.2*n<=matches[0][1]<=6*n+2:b[3]=matches[0][1]
  ids.append(oid);new.append(b)
 meta['ids']=ids
 summary.update(all=len(new),register=sum(bool(b[3]) for b in new),floors=sum(bool(b[1]) and not b[3] for b in new),unknown=sum(not b[1] for b in new))
 write(ref/'total.json',summary);write(ref/'metadata.json',meta);write(data/'buildings.json',new)
 print(k,summary)
 write(ref/'updated',filtered)
for k in ['x3z-1','x3z1','x3z2','x1z3','x2z3','x3z3']:
 while not (Path('../data')/k/'origins.json').exists():time.sleep(1)
 update(k)

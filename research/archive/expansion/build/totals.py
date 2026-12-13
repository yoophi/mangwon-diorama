from collections import Counter
from pathlib import Path
import json,sys
from bulk import ring
def totals(r):
 data={}
 core=json.load(open('../../mangwon-diorama/public/map.json'))['buildings']
 data['c']={'all':len(core),'register':sum(bool(q[3]) for q in core),'floors':sum(bool(q[1]) and not q[3] for q in core),'unknown':sum(not q[1] for q in core)}
 for j in range(1,r+1):
  d=json.load(open('results.json' if j==1 else f'results{j}.json'))
  d.pop('gangnam',None)
  if j>1:assert set(d)==set(ring(j))
  assert not data.keys()&d.keys()
  data.update(d)
 checks={(0,0)}
 for k,q in data.items():
  if k=='c':continue
  if k[0]=='x':dx,dz=map(int,k[1:].split('z'))
  else:dx,dz=int('e'in k)-int('w'in k),int('s'in k)-int('n'in k)
  assert (dx,dz) not in checks
  checks.add((dx,dz))
  assert q['all']==sum(q.get(name,0) for name in ['register','floors','unknown'])
 assert checks=={(x,z)for x in range(-6,13)for z in range(-8,8) if max(abs(x),abs(z))<=r}
 s=sum((Counter(v)for v in data.values()),Counter())
 print(r,len(checks),dict(s))
 return s
if __name__=='__main__':totals(int(sys.argv[1]))

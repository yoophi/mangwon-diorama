from regional import *
from prepare import read_json
from selection import observations
from datetime import datetime
alltiles={i:(x,z)for z,row in enumerate([['nw','n','ne'],['w','c','e'],['sw','s','se']],-1)for x,i in enumerate(row,-1)}
alltiles.update({f'x{x}z{z}':(x,z)for z in range(-8,8)for x in range(-6,13)if 2<=max(abs(x),abs(z))<=int(sys.argv[1])})
seen=set();sources={};spe=Counter();stids=set();total=Counter();per_ring=defaultdict(Counter);nomatch=[];far=[]
core=root.parent.parent/'mangwon-diorama'/'public'
for i,(dx,dz) in alltiles.items():
 r=max(abs(dx),abs(dz))
 p=core if i=='c' else data/i
 def read(n):return read_json(p/(n+'.json'))
 t,c,f=map(read,['trees','canopy','flow'])
 extra=read('extra') if i!='c' else []
 if r>=4:
  rpt=read_json(workspace/(i+'.report.json'))
  # Detect changes after canopy generation.
  if rpt['buildings']!=hashlib.sha256((p/'buildings.json').read_bytes()).hexdigest():nomatch.append(i)
  assert rpt['extra']==hashlib.sha256((p/'extra.json').read_bytes()).hexdigest()
 for x,z,n,*_ in t:
  point=(round((x+dx*2000)*100),round((z+dz*2000)*100))
  assert point not in seen,(i,point)
  seen.add(point);spe[n]+=1
 for v in extra:
  if v[-1] in sources: print('repeated source',i,sources[v[-1]],v[1],v[-1])
  sources[v[-1]]=i
 stids.update(f['stations'])
 counts=dict(tiles=1,trees=len(t),caps=len(c),hidden=sum(x<.6 for x in c.values()),empty_trees=int(not t),landmarks=sum(e[0]=='주요 명소' for e in extra),shops=sum(e[0]!='주요 명소' for e in extra))
 total.update(counts)
 per_ring[r].update(counts)
print('modified buildings',nomatch)
print('unique stations',len(stids),'species',len(spe),'trees',len(seen),'sources',len(sources))
print(total)
for r in sorted(per_ring):print(r,per_ring[r])

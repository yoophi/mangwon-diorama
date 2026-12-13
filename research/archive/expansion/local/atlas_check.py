from rings import *
import re
core=root.parent.parent/'mangwon-diorama'/'public'
initial={i:(dx,dz)for dz,row in enumerate([['nw','n','ne'],['w','c','e'],['sw','s','se']],-1)for dx,i in enumerate(row,-1)}
tiles={**initial,**{f'x{x}z{z}':(x,z) for z in range(-R,R+1) for x in range(-R,R+1) if max(abs(x),abs(z))>=2}}
assert len(tiles)==(2*R+1)**2
seen=set();count=Counter();station=set();species=Counter();places=set()
for k,(dx,dz) in tiles.items():
 p=core if k=='c' else data/k
 def read(n):return json.load(open(p/(n+'.json')))
 t=read('trees');caps=read('canopy');flow=read('flow')
 extra=[] if k=='c' else read('extra')
 assert all(0<=int(j)<len(t) for j in caps)
 for x,z,name,*_ in t:
  pt=(round(x+2000*dx,2),round(z+2000*dz,2))
  assert pt not in seen,(k,pt)
  assert name and name!='공분' and '그늘막' not in name
  species[name]+=1
  seen.add(pt)
 for v in extra:
  assert v[-1] not in places,(k,v)
  places.add(v[-1])
 station.update(flow['stations'])
 count.update(trees=len(t),caps=len(caps),hidden=sum(v<.6 for v in caps.values()),landmarks=len(extra))
print(len(tiles),'tiles',count,len(station),'stations',len(species),'species',len(seen),'distinct trees')

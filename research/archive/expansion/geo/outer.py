from common import *
import os
radius=int(os.getenv('RING','2'))
assert radius>=2
def ring(r):return {f'x{x}z{z}':(x,z) for z in range(-r,r+1) for x in range(-r,r+1) if max(abs(x),abs(z))==r}
outer=ring(radius)
newcenters={k:(origin[0]-z*2000/Y,origin[1]+x*2000/X)for k,(x,z) in outer.items()}
allkeys={**tiles,'c':(0,0)}
for ring_index in range(2,radius+1):allkeys.update(ring(ring_index))
def files(k):return [Path(k+'.json')] if Path(k+'.json').exists() else [Path(k+'-'+str(j)+'.json') for j in range(4)]
def fetch(k,lat,lon,span):
 dest=k+'.json'
 if Path(dest).exists():return True
 bbox=','.join(str(round(q,7)) for q in (lon-span/X,lat-span/Y,lon+span/X,lat+span/Y))
 for trial in range(3):
  try:
   r=requests.get('https://api.openstreetmap.org/api/0.6/map.json?bbox='+bbox,headers={'User-Agent':'MangwonDiorama/1.0 (+https://github.com/yoophi/mangwon-diorama)'},timeout=60)
   if r.status_code==400 and 'too many nodes' in r.text:return False
   if r.status_code in [403,429,509]:raise SystemExit((r.status_code,r.text[:200]))
   r.raise_for_status()
   temp=Path(dest+'.part')
   temp.write_bytes(r.content);temp.replace(dest);print(dest,len(r.content),flush=True)
   return True
  except requests.RequestException as e:
   print(e,flush=True);time.sleep(2**(trial+1))
 raise SystemExit(f'retry {k}')
if __name__=='__main__':
 for k,(lat,lon) in newcenters.items():
  if all(p.exists() for p in files(k)):continue
  if not fetch(k,lat,lon,1030):
   print('split',k,flush=True)
   for j in range(4):
    time.sleep(1)
    if not fetch(k+'-'+str(j),lat+(-1 if j<2 else 1)*507/Y,lon+(-1 if j%2 else 1)*507/X,521):raise RuntimeError(f'OSM requires smaller query for {k}-{j}')
  time.sleep(1)

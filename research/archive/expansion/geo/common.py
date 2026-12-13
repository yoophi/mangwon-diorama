from pathlib import Path
import requests,json,time,math
X=88360; Y=111000
origin=(37.5552,126.9035)
tiles={y+x:(dx,dy) for dy,y in [(-1,'n'),(0,''),(1,'s')] for dx,x in [(-1,'w'),(0,''),(1,'e')] if dx or dy}
centers={k:(origin[0]-dy*2000/Y,origin[1]+dx*2000/X) for k,(dx,dy) in tiles.items()}
centers['gangnam']=(37.4962895,127.0290672)
def get(url,dest):
 p=Path(dest)
 if p.exists():return p
 for attempt in range(4):
  try:
   r=requests.get(url,headers={'User-Agent':'MangwonDiorama/1.0 (+https://github.com/yoophi/mangwon-diorama)'},timeout=55)
   if r.status_code in [400,413,509,403]:
    print(r.status_code,dest,r.text[:100],flush=True);return None
   r.raise_for_status()
   p.write_bytes(r.content);print(dest,len(r.content),flush=True)
   return p
  except Exception as e:print(e,flush=True)
  time.sleep(2**(attempt+1))
def download(k,lat,lon,span=1030):
 bbox=','.join(str(round(a,7)) for a in (lon-span/X,lat-span/Y,lon+span/X,lat+span/Y))
 r=get('https://api.openstreetmap.org/api/0.6/map.json?bbox='+bbox,k+'.json')
 if not r and span>1000:
  for j in range(4):
   download(k+str(j),lat+(-1 if j<2 else 1)*507/Y,lon+(-1 if j%2 else 1)*507/X,521)
if __name__=='__main__':
 for k in ['gangnam','sw','s','w','nw','n','ne','e','se']:
  download(k,*centers[k]);time.sleep(1)

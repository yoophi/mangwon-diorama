import fetch
import concurrent.futures
from pathlib import Path
def center(k):
 dx,dz=map(int,k[1:].split('z'))
 assert max(abs(dx),abs(dz))==2
 return 37.5552-dz*2000/111000,126.9035+dx*2000/88360
blocks=[f'x{dx}z{dz}' for dx in [2,1,-2,0,-1] for dz in [-1,1,0,-2,2] if max(abs(dx),abs(dz))==2]
fetch.center=center
def data(k):
 fetch.fetch(k)
 (Path(k)/'downloaded').touch()
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  list(pool.map(data,blocks))

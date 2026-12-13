from bulk_tile import *
from concurrent.futures import ProcessPoolExecutor
def ready(k):
 f=Path('bins')/(k+'.pickle')
 while not f.exists():time.sleep(1)
 try:
  block(k)
 except Exception as e:
  print('ERROR',k,e,flush=True)
  raise
if __name__=='__main__':
 with ProcessPoolExecutor(max_workers=int(os.getenv('GEO_WORKERS','2'))) as pool:
  for r in range(int(os.getenv('BEGIN','4')),13):
   for z in pool.map(ready,blocks(r)):pass
   print('DONE',r,time.time(),flush=True)

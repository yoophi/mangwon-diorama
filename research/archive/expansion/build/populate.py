import bulk,time,sys,concurrent.futures
from pathlib import Path
for r in range(5,13):
 todo=bulk.ring(r)
 for attempt in range(3):
  with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
   futures={pool.submit(bulk.load,k):k for k in todo}
   for f in concurrent.futures.as_completed(futures):
    try:f.result()
    except Exception as e:print(futures[f],repr(e))
  todo=[k for k in todo if not (Path(k)/'city.gz').exists()]
  if not todo:break
  time.sleep(10)
 if todo:raise SystemExit(('could not download',todo))
 print('finished sources',r)
 time.sleep(3)

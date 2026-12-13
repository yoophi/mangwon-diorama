from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import time,sys,subprocess,os,hashlib,json
os.chdir(Path(__file__).resolve().parent.parent/'mangwon-diorama')
r=int(sys.argv[1])
keys={f'x{x}z{z}' for x in range(-min(r,6),min(12,r)+1) for z in range(-min(r,8),min(r,7)+1) if max(abs(x),abs(z))==r}
stamps=Path('../research/tile-stamps')
stamps.mkdir(exist_ok=True)
def current(key):
 root=Path('../expansion/data')/key
 files=[root/(n+'.json') for n in ['base','land','guide','trees','flow','canopy','extra','buildings','origins']]
 if not all(f.exists() for f in files):return None
 h=hashlib.sha256()
 for p in files:h.update(p.read_bytes())
 return h.hexdigest()
def pack(item):
 key,stamp=item
 subprocess.run([sys.executable,'scripts/blocks.py','../expansion/data',key],check=True)
 (stamps/key).write_text(stamp)
with ThreadPoolExecutor(2) as pool:
 for attempt in range(1800):
  ready=[];missing=[]
  for k in sorted(keys):
   s=current(k)
   if not s:missing.append(k)
   elif not (stamps/k).exists() or (stamps/k).read_text()!=s:ready.append((k,s))
  if ready:
   print('building',len(ready),flush=True)
   list(pool.map(pack,ready))
  elif not missing:break
  else:
   if not attempt%6:print('missing',missing,flush=True)
   time.sleep(5)
 else:raise RuntimeError('missing '+str(missing))
 print('complete',len(keys),flush=True)

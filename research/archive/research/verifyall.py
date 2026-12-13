import json,hashlib
from pathlib import Path
root=Path(__file__).resolve().parent.parent
public=root/'mangwon-diorama/public'
def read(f): return json.loads(f.read_bytes())
keys={k for i in range(2,13) for k in read(root/f'research/names{i}.json')}
assert len(keys)==295
bad=[]
for k in sorted(keys):
 f=root/'expansion/data'/k
 data=read(public/f'tiles/{k}.json')
 base=read(f/'base.json')
 defs={name:val for name,val in base.items() if name not in ('trees','buildings','guide')}
 for key,filename in [('street','trees'),('canopy','canopy'),('flow','flow'),('buildings','buildings'),('origins','origins')]:
  defs[key]=read(f/(filename+'.json'))
 defs['guide']=read(f/'extra.json')+read(f/'guide.json')
 for field,value in defs.items():
  if value!=data[field]:bad.append([k,field])
print(len(keys),'tiles inspected. differences:',len(bad),bad[:20],flush=True)
assert not bad

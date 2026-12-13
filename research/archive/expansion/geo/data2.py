from outer import *
D={}
def ingest(path):
 for v in json.load(open(path))['elements']:
  ty,i=v['type'],v['id']
  if ty=='relation' and v.get('tags',{}).get('type')!='multipolygon':continue
  D[(ty,i)]={k:v[k] for k in ('lat','lon','tags','id','nodes','members') if k in v}
for k in outer:
 for p in files(k):
  if not p.exists():raise FileNotFoundError(p)
  ingest(p)
for p in sorted(Path('.').glob('rel-*.json'))+sorted(Path('.').glob('edge-rel-*.json')):ingest(p)
if __name__=='__main__':
 for (ty,i),a in tuple(D.items()):
  if ty!='relation':continue
  t=a['tags']
  if not any(k in t for k in ['amenity','natural','leisure','landuse','waterway']):continue
  missing=[m['ref'] for m in a['members'] if m['type']=='way' and ('way',m['ref']) not in D]
  if not missing:continue
  print(i,t.get('name',''),t.get('natural',''),len(missing),len(a['members']),flush=True)
  if len(a['members'])<100:
   path=get(f'https://api.openstreetmap.org/api/0.6/relation/{i}/full.json',f'edge-rel-{i}.json')
   if path:ingest(path)
   time.sleep(1)

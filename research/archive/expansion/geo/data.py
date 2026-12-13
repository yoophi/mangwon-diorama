from common import *
D={}
for f in [Path('../../research/osm.json')]+[p for k in centers for p in Path('.').glob(k+'*.json') if p.stem.rstrip('0123')==k]+list(Path('.').glob('rel-*.json')):
 for a in json.load(open(f))['elements']:D[(a['type'],a['id'])]=a
if __name__=='__main__':
 for (ty,i),a in D.items():
  if ty!='relation' or a.get('tags',{}).get('type')!='multipolygon':continue
  t=a['tags']
  missing=[m['ref'] for m in a['members'] if m['type']=='way' and ('way',m['ref']) not in D]
  if missing and (t.get('natural')=='water' or 'leisure' in t or 'landuse' in t or 'amenity' in t or 'natural' in t):print(i,t.get('name',''),t.get('natural',''),t.get('leisure',''),t.get('landuse',''),len(missing),len(a['members']))

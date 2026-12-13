from data import *
for (ty,i),a in D.items():
 if ty!='relation' or a.get('tags',{}).get('type')!='multipolygon':continue
 t=a['tags']
 missing=[m['ref'] for m in a['members'] if m['type']=='way' and ('way',m['ref']) not in D]
 if missing and ('leisure' in t or 'landuse' in t or 'amenity' in t or 'natural' in t):
  print(i,t.get('name',''),len(missing),len(a['members']))
  if len(a['members'])<75:get('https://api.openstreetmap.org/api/0.6/relation/'+str(i)+'/full.json','rel-'+str(i)+'.json')

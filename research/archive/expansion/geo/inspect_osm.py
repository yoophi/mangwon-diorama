from data import *
import collections
for k,(lat,lon) in centers.items():
 def xy(v):
  return (v['lon']-lon)*X,(lat-v['lat'])*Y
 nodes={i for (ty,i),a in D.items() if ty=='node' and max(map(abs,xy(a)))<=1000}
 roads=collections.Counter();stations=[];parks=[]
 for (ty,i),v in D.items():
  t=v.get('tags',{})
  if ty=='node' and i not in nodes or ty=='way' and not nodes.intersection(v['nodes']) or ty=='relation':continue
  if t.get('highway') in ('motorway','primary','trunk','secondary','tertiary') and 'name' in t:roads[t['name']]+=1
  if t.get('railway') in ('station','halt') and 'name' in t:stations.append(t['name'])
  if t.get('leisure')=='park' and 'name' in t:parks.append(t['name'])
 print(k,roads.most_common(5),stations,parks[:9])

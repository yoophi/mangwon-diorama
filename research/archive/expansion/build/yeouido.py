from load_ring import center
from shapely import Polygon,STRtree
import json
k='x1z2'
lat,lon=center(k)
houses=json.load(open('../data/'+k+'/buildings.json'))
polys=[Polygon(r[0]) for r in houses];tree=STRtree(polys)
objects=json.load(open('../geo/'+k+'.json'))['elements']
nodes={r['id']:((r['lon']-lon)*88360,(lat-r['lat'])*111000) for r in objects if r['type']=='node'}
for r in objects:
 t=r.get('tags',{})
 if r['type']!='way' or not ('building' in t or 'building:part' in t):continue
 if len(r['nodes'])<4:continue
 p=Polygon([nodes[n] for n in r['nodes']]).buffer(0)
 x,z=p.centroid.xy
 if not (-170<x[0]<340 and -1000<z[0]<-550):continue
 print(r['id'],t.get('name'),t.get('name:en'),t.get('building:levels'),t.get('height'),round(p.area),[(int(j),round(p.intersection(polys[j]).area/p.union(polys[j]).area,2)) for j in tree.query(p) if p.intersects(polys[j])])

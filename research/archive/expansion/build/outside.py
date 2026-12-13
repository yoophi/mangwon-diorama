from pathlib import Path
import json,pickle,sys,collections,hashlib
import shapely as sh
from shapely import affinity
from shapely.geometry import shape,box,LineString,Polygon
from shapely.geometry.polygon import orient
seoul=shape(json.load(open('../../research/seoul-bounds.geojson'))['features'][0]['geometry'])
bounds=box(-1000,-1000,1000,1000)
def decode(k):
 dx,dz=map(int,k[1:].split('z'))
 return 37.5552-dz*2000/111000,126.9035+dx*2000/88360
def save(file,d):
 tmp=file.with_suffix('.tmp');tmp.write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False));tmp.replace(file)
ov=[]
for wkb,height,f,source in pickle.load(open('ov-00505.pkl','rb')):
 if source!='OpenStreetMap':ov.append((sh.from_wkb(wkb),'ov-'+hashlib.sha256(wkb).hexdigest()[:14]))
def fill(k):
 lat,lon=decode(k);ref=Path(k);dst=Path('../data')/k/'buildings.json'
 def project(g):return affinity.affine_transform(g,[88360,0,0,-111000,-lon*88360,lat*111000])
 mask=project(seoul)
 if mask.contains(bounds):return
 if not (ref/'upis.json').exists():(ref/'upis.json').write_bytes(dst.read_bytes())
 houses=json.load(open(ref/'upis.json'));stats=json.load(open(ref/'stats.json'));old=[Polygon(b[0]) for b in houses]
 records=list({(r['type'],r['id']):r for path in Path('../geo').glob(k+'*.json') for r in json.load(open(path))['elements']}.values())
 nodes={n['id']:((n['lon']-lon)*88360,(lat-n['lat'])*111000) for n in records if n['type']=='node'}
 hard=[];osm=[]
 for r in records:
  t=r.get('tags',{})
  if r['type']!='way' or len(r['nodes'])<=1 or any(i not in nodes for i in r['nodes']):continue
  p=[nodes[i] for i in r['nodes']]
  if t.get('highway') in ['motorway','trunk','primary','secondary','tertiary','residential','unclassified','service'] and 'tunnel' not in t:hard.append(LineString(p).buffer(2,quad_segs=2))
  if len(p)<4 or p[0]!=p[-1]:continue
  if t.get('natural')=='water':hard.append(Polygon(p).buffer(0))
  if not t.get('building') or t['building'] in ('no','construction','roof','ruins','demolished') or t.get('location')=='underground':continue
  floor=int(t['building:levels']) if t.get('building:levels','').isdigit() and int(t['building:levels'])<90 else 0
  osm.append((Polygon(p).buffer(0),floor,'osm-'+str(r['id'])))
 built=sh.STRtree(old);extra=[];oids=[];boundary=mask.buffer(1)
 def add(g,f,oid,tree):
  if not g.intersects(bounds) or boundary.contains(g.representative_point()):return
  for part in sh.get_parts(g.intersection(bounds)):
   if part.area<3 or part.geom_type!='Polygon':continue
   if len(tree.query(part.buffer(-.2),predicate='intersects')):continue
   poly=orient(part.simplify(.09),sign=-1)
   p=[[round(x,2),round(z,2)] for x,z in list(poly.exterior.coords)[:-1]]
   if len(p)<3 or not Polygon(p).is_valid or Polygon(p).area<2:continue
   extra.append(poly);houses.append([p,f,'',None,'']);oids.append(oid)
   key='ovOther' if oid.startswith('ov') else 'osmOther'
   stats[key]=stats.get(key,0)+1
   which='floors' if f else 'unknown'
   stats[which]=stats.get(which,0)+1
   stats['all']+=1
 for g,f,oid in osm:add(g,f,oid,built)
 tree=sh.STRtree(extra+old+hard)
 for g,oid in ov:
  poly=project(g).buffer(0)
  if poly.area>=30:add(poly,0,oid,tree)
 save(ref/'overlap.json',oids);save(ref/'total.json',stats);save(dst,houses)
 print(k,stats)
for k in sys.argv[1:]:fill(k)

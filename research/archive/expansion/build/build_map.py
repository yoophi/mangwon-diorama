from city import *
from ov_batch import boundary,outside,s
import duckdb,hashlib
from shapely import affinity
from shapely.geometry import LineString
duckdb.sql("set threads=2;set memory_limit='300MB'")
seoul=affinity.affine_transform(s,[88360,0,0,-111000,-126.9035*88360,37.5552*111000]).buffer(1)
sh.prepare(seoul)
def render(k,pbf):
 src=Path(k);dest=Path('../data')/k;dest.mkdir(exist_ok=True,parents=True)
 if (dest/'origins.json').exists():return
 dx,dz=ix(k);lat,lon=center(k);ox=dx*2000;oz=dz*2000
 records=json.load(gzip.open(src/'municipal.gz'))
 ids=[b[0] for b in records];houses=[b[1:] for b in records]
 beyond=outside(k)
 osm=[];ways=[];barriers=[]
 def is_outer(g):
  pt=g.representative_point()
  return not sh.contains_xy(seoul,pt.x+ox,pt.y+oz)
 for oid,kind,coords,tags in pbf.execute('SELECT oid,kind,points,tags FROM ways WHERE tile=?',(k,)):
  p=[(x-ox,z-oz) for x,z in json.loads(coords)]
  if kind=='road':
   if beyond:barriers.append(LineString(p).buffer(2,quad_segs=2))
   continue
  g=Polygon(p)
  if not g.is_valid:g=g.buffer(0)
  if g.area<3:continue
  if kind=='water':
   if beyond:barriers.append(g)
   continue
  tag=json.loads(tags)
  if tag[0] and g.area>=8:ways.append((g,tag))
  if beyond and is_outer(g):osm.append((g,tag[0],'osm-'+str(oid)))
 stats=Counter()
 if ways:
  tree=sh.STRtree([row[0] for row in ways])
  for b in houses:
   if b[1] or any(abs(v)==1000 for pair in b[0] for v in pair):continue
   geom=Polygon(b[0])
   matches=[]
   for j in tree.query(geom):
    g,tag=ways[j]
    if not g.contains(geom.centroid) or not geom.contains(g.centroid):continue
    inter=g.intersection(geom).area;ratio=inter/(g.area+geom.area-inter)
    if ratio<.73:continue
    matches.append(tag)
   if len(matches)!=1:continue
   f,addr,year,ht=matches[0]
   road=db.execute('SELECT floors,height,yr,structure,usage FROM registers WHERE road=?',(addr,)).fetchall() if addr.strip() else []
   if len(road)==1:
    n,h,yr,material,use=road[0]
    if ht.isdigit() and year and year==yr and abs(float(ht)-h)<=1 and abs(f-n)<=1 and 2.2*n<=h<=6*n+2:
     b[1:5]=[n,material,h,use];stats['road']+=1;continue
    if n!=f:continue
   b[1]=f;stats['osm']+=1
 extras=[];origins={}
 if beyond:
  built=[Polygon(b[0]) for b in houses]
  def add(g,f,oid,tree):
   for q in parts(g):
    poly=Polygon(q)
    if len(tree.query(poly.buffer(-.2),predicate='intersects')):continue
    built.append(poly)
    origins[str(len(houses))]='Overture' if oid.startswith('ov-') else 'OSM'
    stats['ovOther' if oid.startswith('ov-') else 'osmOther']+=1
    extras.append(oid);houses.append([q,f,'',None,''])
  tree=sh.STRtree(built)
  for g,f,oid in osm:add(g,f,oid,tree)
  tree=sh.STRtree(built+barriers)
  x,y,X,Y=boundary(k).bounds
  data=duckdb.sql(f"""SELECT g FROM 'ov_batch.parquet' WHERE x<{X} AND x2>{x} AND y<{Y} AND y2>{y}""").fetchall()
  if data:
   geoms=sh.from_wkb([row[0] for row in data])
   geoms=sh.transform(geoms,lambda a:(a-[lon,lat])*[88360,-111000])
   for j in np.nonzero(sh.area(geoms)>=30)[0]:
    g=geoms[j]
    if not is_outer(g):continue
    oid='ov-'+hashlib.sha256(data[j][0]).hexdigest()[:14]
    add(g,0,oid,tree)
 stats.update(all=len(houses),register=sum(bool(b[3]) for b in houses),floors=sum(bool(b[1]) and not b[3] for b in houses),unknown=sum(not b[1] for b in houses))
 assert all(not b[3] or 2.2*b[1]<=b[3]<=6*b[1]+2 for b in houses)
 save(src/'stats.json',stats);save(src/'metadata.json',{'ids':ids});save(src/'overlap.json',extras)
 save(dest/'buildings.json',houses);save(dest/'origins.json',origins)
 print(k,dict(stats),flush=True)
if __name__=='__main__':
 while not Path('pbf.db').exists():time.sleep(2)
 pbf=sqlite3.connect('file:pbf.db?mode=ro',uri=True)
 for r in range(int(sys.argv[1]),int(sys.argv[2])+1):
  todo=ring(r)
  while todo:
   for k in list(todo):
    if (Path(k)/'municipal.gz').exists():
     render(k,pbf);todo.remove(k)
   if todo:time.sleep(2)
  import subprocess
  subprocess.run([sys.executable,'verify_batch.py',str(r)],check=True)
  print('PASS',r,flush=True)

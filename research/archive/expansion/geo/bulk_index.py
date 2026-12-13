# Geographic buckets are immutable after writing and local to this processing run.
from common import *
from collections import defaultdict
from dem_bulk import key
import os,pickle,csv,collections,sys
import numpy as np
from shapely.geometry import Point,LineString,box,Polygon
from shapely import ops
import shapely as sh
import osmium as osm
L=json.load(open('../../mangwon-diorama/public/land.json'))
types=['residential','commercial retail marketplace','school kindergarten university college','park forest wood grass garden scrub cemetery grassland meadow village_green','pitch sports_centre swimming_pool recreation_ground playground fitness_station stadium','parking','library police townhall post_office social_facility fire_station','water riverbank reservoir']
use={k:i for i,ws in enumerate(types) for k in ws.split()}
widths=dict(motorway=14,trunk=13,primary=13,secondary=12,tertiary=8,residential=5.2,living_street=4.1,service=3.5,pedestrian=4,footway=1.7,cycleway=3,path=1.6,steps=1.4,track=2,unclassified=5)
def typ(t):
 return next((t[k] for k in ['natural','leisure','amenity','landuse','waterway'] if t.get(k) in use),None)
def put(out,name,o):
 f=out/(name+'.json')
 f.with_suffix('.tmp').write_text(json.dumps(o,separators=(',',':'),ensure_ascii=False,allow_nan=False))
 f.with_suffix('.tmp').replace(f)
def polygons(p):
 for a in sh.get_parts(p):
  if a.geom_type=='Polygon' and a.area>.00001:
   if not len(a.interiors):yield a
   else:
    x,z=a.interiors[0].coords[0]
    Z=Polygon(a.interiors[0]).representative_point().y
    for b in ops.split(a,LineString([(-50000,Z),(50000,Z)])).geoms:yield from polygons(b)
def makeindex(source):
 lat0,lon0=origin
 def pos(lat,lon):return round((lon-lon0)*X,3),round((lat0-lat)*Y,3)
 def project(nodes):
  return [pos(v.lat,v.lon) for v in nodes]
 footprints=[];lines=[];poi=[]
 bounds=box(-13000,-17000,25000,15000)
 def guide(t,loc,kind,i):
  n=t.get('name','').strip()
  if not n or not loc.intersects(bounds):return
  if t.get('railway') in ('station','halt') and t.get('station')!='disused':cat='교통';n=n if n.endswith('역') else n+'역'
  elif t.get('leisure')=='park':cat='공원'
  elif t.get('shop')=='convenience':cat='편의점'
  elif t.get('amenity')=='bicycle_rental':cat='자전거'
  elif t.get('amenity') in ['library','police','townhall','post_office','fire_station'] or n.endswith('주민센터'):cat='공공시설'
  else:return
  p=loc.representative_point()
  addr=' '.join(t.get(key,'') for key in ['addr:street','addr:housenumber']).strip()
  poi.append([cat,n,p.x,p.y,addr,'OpenStreetMap 등록 지점',f'https://www.openstreetmap.org/{kind}/{i}'])
 categories=['railway','shop','amenity','highway','landuse','leisure','natural','waterway']
 filters=osm.filter.KeyFilter(*categories)
 fp=osm.FileProcessor(source).with_areas().with_filter(filters)
 for v in fp:
  if v.is_relation():continue
  if v.is_area() and v.from_way():continue
  if v.is_node() and not v.tags.get('name'):continue
  t=dict(v.tags)
  i=v.id;n=t.get('name','')
  if v.is_node():
   guide(t,Point(pos(v.location.lat,v.location.lon)),'node',i)
   continue
  tag=typ(t)
  if v.is_area():
   if not tag:continue
   shapes=[Polygon(project(ext),[project(r)for r in v.inner_rings(ext)]).buffer(0)for ext in v.outer_rings()]
   if not shapes:continue
   poly=sh.unary_union(shapes)
   if poly.is_empty:continue
   guide(t,poly,'relation',v.orig_id())
   footprints.append((poly,tag,n))
   continue
  if not v.is_way():continue
  if not (t.get('highway') or t.get('railway')=='subway' or tag or (n and v.is_closed())):continue
  ty='way'
  try:pts=project(v.nodes)
  except osm.InvalidLocationError:continue
  if len(pts)<2:continue
  hw=t.get('highway',''); railway=t.get('railway')=='subway'
  if (hw in widths or hw.endswith('_link') or railway) and t.get('area')!='yes':
   w=widths.get(hw,5.5)
   if t.get('lanes','').isdigit() and w>=8:w=max(6,int(t['lanes'])*3.2+.6)
   if t.get('oneway')=='-1':pts=pts[::-1]
   g=LineString(pts)
   if g.intersects(bounds):
    lines.append((g,round(w,1),n,t.get('oneway') in ('yes','1','true','-1') or t.get('junction')=='roundabout',hw,railway,t.get('bridge') not in (None,'no'),t.get('tunnel') not in (None,'no')))
  if len(pts)>=4 and pts[0]==pts[-1] and (n or tag):
   if not tag and not any(t.get(key) for key in ['railway','leisure','shop','amenity']) and not n.endswith('주민센터'):continue
   poly=Polygon(pts).buffer(0)
   if poly.is_empty or not poly.intersects(bounds):continue
   if n:guide(t,poly,ty,i)
   if tag and 'building' not in t:footprints.append((poly,tag,n))
 for row in csv.reader(open('../../research/22586.csv',encoding='cp949',errors='replace')):
  try:x,z=pos(float(row[4]),float(row[3]))
  except:continue
  if not row[5].strip():continue
  poi.append(['화장실',row[5],x,z,(row[1].strip() or row[2].strip()).replace('서울특별시 ',''),row[8].strip('|')+' · '+row[9].strip('|'),'https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do'])
 print('entities',len(lines),len(footprints),len(poi),flush=True)
 def bucket(x,z):return math.floor((x+1000)/2000),math.floor((z+1000)/2000)
 grid={(x,z):[[],[],[]]for x in range(-6,13)for z in range(-8,8) if max(abs(x),abs(z))>=2}
 for row in poi:
  loc=bucket(row[2],row[3])
  if loc in grid:grid[loc][2].append(row)
 for j,items in enumerate([lines,footprints]):
  for row in items:
   a,b,c,d=row[0].bounds
   x,z=bucket(a,b);u,v=bucket(c,d)
   for i in range(max(-6,x),min(12,u)+1):
    for l in range(max(-8,z),min(7,v)+1):
     if (i,l)in grid:grid[i,l][j].append(row)
 cache=Path(os.getenv('BUCKETS','bins'));cache.mkdir(exist_ok=True)
 for x,z in sorted(grid,key=lambda q:max(abs(q[0]),abs(q[1]))):
  k=key(x,z)
  dest=cache/(k+'.pickle')
  temp=dest.with_suffix('.part')
  with temp.open('wb') as f:pickle.dump(grid[x,z],f,protocol=5)
  temp.replace(dest)
if __name__=='__main__':makeindex(sys.argv[1] if len(sys.argv)>1 else 'seoul.osm.pbf')

from data2 import *
from shapely.geometry import Point,LineString,box,Polygon
from shapely import ops,affinity
import shapely as sh
import collections,numpy as np,csv,sys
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
  if a.geom_type=='Polygon' and a.area>.3:
   if not len(a.interiors):yield a
   else:
    x,z=a.interiors[0].coords[0]
    Z=Polygon(a.interiors[0]).representative_point().y
    for b in ops.split(a,LineString([(-50000,Z),(50000,Z)])).geoms:yield from polygons(b)
def extract(c,ids):
 lat0,lon0=c
 def pos(lat,lon):return round((lon-lon0)*X,3),round((lat0-lat)*Y,3)
 N={i:pos(v['lat'],v['lon']) for (ty,i),v in D.items() if ty=='node'}
 W={i:[N[j] for j in v['nodes']] for (ty,i),v in D.items() if ty=='way'}
 footprints=[];lines=[];poi=[]
 extent=radius*2000+1250
 bounds=box(-extent,-extent,extent,extent)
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
 for (ty,i),v in D.items():
  t=v.get('tags',{})
  if not t:continue
  n=t.get('name','')
  if ty=='node':
   if n and (t.get('railway') or t.get('leisure') or t.get('shop') or t.get('amenity') or n.endswith('주민센터')):guide(t,Point(N[i]),ty,i)
   continue
  tag=typ(t)
  if ty=='relation':
   if t.get('type')!='multipolygon' or not tag:continue
   def area(role):
    members=[LineString(W[m['ref']]) for m in v['members'] if m['type']=='way' and (m['role'] or 'outer')==role and m['ref'] in W]
    return sh.unary_union(list(ops.polygonize(members)))
   poly=area('outer').difference(area('inner')).buffer(0)
   if poly.is_empty:continue
   guide(t,poly,ty,i)
   footprints.append((poly,tag,n))
   continue
  pts=W[i]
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
 for k in ids:
  out=Path('work')/k;out.mkdir(exist_ok=True,parents=True)
  dx,dz=outer[k];x0=dx*2000;z0=dz*2000
  def points(seq):
   result=[]
   for x,z in seq:
    p=[round(x-x0,1),round(z-z0,1)]
    if not result or p!=result[-1]:result.append(p)
   return result
  R=box(x0-1000,z0-1000,x0+1000,z0+1000)
  sh.prepare(R)
  guideRows=[]
  for cat,n,x,z,*other in poi:
   if not (-1000<=x-x0<1000 and -1000<=z-z0<1000):continue
   if any(r[0]==cat and r[1]==n and math.hypot(r[2]+x0-x,r[3]+z0-z)<(85 if cat=='교통' else 6) for r in guideRows):continue
   guideRows.append([cat,n,round(x-x0,2),round(z-z0,2),*other])
  put(out,'guide',sorted(guideRows))
  roads=[];rail=[];areas=[];polys=[];water=[];trees=[];exclude=[];green=[];bridges=[]
  for line,w,n,ow,hw,train,bridge,tunnel in lines:
   if not R.intersects(line):continue
   for q in sh.get_parts(line.intersection(R)):
    if q.geom_type!='LineString' or q.length<.5:continue
    p=points(q.simplify(.35).coords)
    if len(p)<2:continue
    if train:rail.append((q.length,p));continue
    if tunnel:continue
    if bridge:bridges.append(len(roads))
    roads.append([p,w,n if w>=5 else '',ow,hw])
    exclude.append(q.buffer(w*.5+1.6,quad_segs=2))
  for poly,tag,n in footprints:
   if not R.intersects(poly):continue
   for q in polygons(poly.intersection(R)):
    if q.area<5:continue
    p=points(q.simplify(.35).exterior.coords)
    if len(p)<4 or not Polygon(p).is_valid:p=points(q.exterior.coords)
    if len(p)<4 or not Polygon(p).is_valid:continue
    i=use[tag]
    polys.append((q.area,[i,p]))
    if i==7:water.append((q.area,p[:-1]))
    if i in (2,3,4,7):areas.append([p[:-1],tag if i!=7 else 'water'])
    if tag in ('forest','park','wood','garden','scrub','cemetery'):
     green.append((q,tag))
    else:exclude.append(q)
  if green:
   rng=np.random.default_rng(111+dx*4+dz)
   seen=[]
   for q,tag in sorted(green,key=lambda a:a[0].area):
    # Visual vegetation only, not surveyed street trees.
    a,b,c,d=q.bounds
    count=int((c-a)*(d-b)/(90 if tag in ('forest','wood') else 170))
    pts=sh.points(rng.uniform(a,c,count),rng.uniform(b,d,count));pts=pts[sh.contains(q,pts)]
    if seen and len(pts):
     keep=np.ones(len(pts),dtype=bool)
     keep[sh.STRtree(seen).query(pts,predicate='within')[0]]=False
     pts=pts[keep]
    seen.append(q)
    trees.extend(pts)
   if trees and exclude:
    tree=sh.STRtree(exclude)
    mask=np.ones(len(trees),dtype=bool)
    mask[tree.query(trees,predicate='intersects')[0]]=False
    trees=np.array(trees)[mask]
  trees=points([(p.x,p.y) for p in trees])
  put(out,'land',dict(classes=L['classes'],polygons=[p for _,p in sorted(polys,reverse=True)],lots={}))
  put(out,'base',dict(terrain=np.load(k+'.npy').tolist(),roads=roads,areas=areas,water=max(water,default=(0,[]))[1],trees=trees,rail=max(rail,default=(0,[]))[1]))
  print(k,len(roads),len(areas),len(water),sum(p[0] for p in water),len(trees),collections.Counter(g[0] for g in guideRows),flush=True)
if __name__=='__main__':
 extract(origin,outer)

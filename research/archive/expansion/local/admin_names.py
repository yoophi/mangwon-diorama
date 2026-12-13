"""Use registered OSM local administrative relations for secondary names only."""
from regional import *
import osmium as osm
import shapely as sh
from array import array
src=root.parent/'geo'/'korea.osm.pbf'
def extract():
 rels={};ways={}
 for q in osm.FileProcessor(src,osm.osm.RELATION).with_filter(osm.filter.TagFilter(('boundary','administrative'))):
  name=q.tags.get('name:ko',q.tags.get('name',''));level=q.tags.get('admin_level')
  if level not in ('8','10') or not name.endswith(('구','동','리','면','읍','가')):continue
  members=[(m.ref,m.role) for m in q.members if m.type=='w' and m.role in ('outer','inner')]
  if not members:continue
  rels[q.id]=name,level,members
 way_ids={wid for _,_,ms in rels.values() for wid,_ in ms}
 for q in osm.FileProcessor(src,osm.osm.WAY).with_filter(osm.filter.IdFilter(way_ids)):
  if q.nodes:ways[q.id]=array('Q',(v.ref for v in q.nodes))
 print('relations',len(rels),'ways',len(ways),flush=True)
 start={a[0]for a in ways.values()}
 nearby=set()
 for q in osm.FileProcessor(src,osm.osm.NODE).with_filter(osm.filter.IdFilter(start)):
  if q.location.valid() and 126.70<q.location.lon<127.25 and 37.38<q.location.lat<37.77:nearby.add(q.id)
 rels={rid:r for rid,r in rels.items()if all(wid in ways for wid,_ in r[2])and any(ways[wid][0]in nearby for wid,_ in r[2])}
 refs={ref for _,_,ms in rels.values()for wid,_ in ms for ref in ways[wid]}
 print('local',len(rels),'refs',len(refs),flush=True)
 locations={q.id:(q.location.lon,q.location.lat)for q in osm.FileProcessor(src,osm.osm.NODE).with_filter(osm.filter.IdFilter(refs))if q.location.valid()}
 centers={i:sh.Point(126.9035+dx*2000/88360,37.5552-dz*2000/111000)for i,(dx,dz) in REGIONS.items()}
 included=defaultdict(list)
 for rid,(name,level,ms)in rels.items():
  if not all(ref in locations for wid,_ in ms for ref in ways[wid]):continue
  def build(role):
   edges=[sh.LineString([locations[x] for x in ways[wid]])for wid,d in ms if d==role]
   if not edges:return sh.Polygon()
   shape,cuts,dangles,err=sh.polygonize_full(edges)
   if not(cuts.is_empty and err.is_empty and dangles.is_empty):raise ValueError()
   return sh.union_all(sh.get_parts(shape))
  try:g=build('outer').difference(build('inner'))
  except (ValueError,sh.GEOSException):continue
  if not g.is_valid or g.is_empty:continue
  sh.prepare(g)
  hit=sh.contains(g,list(centers.values()))
  for i,inside in zip(centers,hit):
   if inside:included[i].append(dict(name=name,x=0,z=0,nearest_m=0,method=f'OSM 행정경계 level {level}에 중심 포함',source=f'https://www.openstreetmap.org/relation/{rid}'))
 write(workspace/'admin.json',included)
 print('found',len(included),flush=True)
if __name__=='__main__':extract()

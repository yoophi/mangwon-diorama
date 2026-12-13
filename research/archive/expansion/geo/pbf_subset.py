from pathlib import Path
import hashlib,time,os,osmium as osm
from common import X,Y,origin
src=Path('korea.osm.pbf')
want=294040428
while src.stat().st_size<want:time.sleep(3)
assert src.stat().st_size==want
with src.open('rb') as stream:
 assert hashlib.file_digest(stream,'md5').hexdigest()=='45ce055874c6e4d6ffa0b1536fbc355c'
print('md5 match',time.time())
tr= osm.IdTracker()
xmin,xmax=[(origin[1]+x/X)*1e7 for x in (-13500,25500)]
ymin,ymax=[(origin[0]-z/Y)*1e7 for z in (15500,-17500)]
for obj in osm.FileProcessor(src,osm.osm.NODE):
 loc=obj.location
 if xmin <loc.x<xmax and ymin<loc.y<ymax:tr.add_node(obj.id)
print('nodes',len(tr.node_ids()),time.time())
for obj in osm.FileProcessor(src,osm.osm.WAY).with_filter(tr.contains_filter()):tr.add_way(obj.id)
print('ways',len(tr.way_ids()),time.time())
for obj in osm.FileProcessor(src,osm.osm.RELATION).with_filter(tr.contains_filter()):
 if obj.tags.get('type')=='multipolygon':tr.add_relation(obj.id)
print('relations',len(tr.relation_ids()),time.time())
tr.complete_backward_references(src,1)
print('complete',len(tr.node_ids()),len(tr.way_ids()),time.time())
with osm.io.Reader(str(src)) as rd, osm.SimpleWriter('seoul.part.osm.pbf',overwrite=True) as wr:
 osm.apply(rd,tr.id_filter(),wr)
os.replace('seoul.part.osm.pbf','seoul.osm.pbf')
print('saved',time.time())

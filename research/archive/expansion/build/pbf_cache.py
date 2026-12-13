import osmium as osm
import sqlite3,json,math,time,sys
from pathlib import Path
from bulk import ring
from ov_batch import outside
src=Path('../geo/seoul.osm.pbf')
def load():
 while not src.exists():time.sleep(4)
 print('PBF available',src.stat().st_size)
 ids={k:outside(k) for r in range(4,13) for k in ring(r)}
 roads={'motorway','trunk','primary','secondary','tertiary','residential','unclassified','service'}
 proc=osm.FileProcessor(src).with_locations().with_filter(osm.filter.EntityFilter(osm.osm.WAY)).with_filter(osm.filter.KeyFilter('building','highway','natural'))
 def rows():
  for w in proc:
   t=w.tags
   building=t.get('building')
   if building and building not in ('no','construction','roof','ruins','demolished') and t.get('location')!='underground':
    if len(w.nodes)<4 or w.nodes[0].ref!=w.nodes[-1].ref:continue
    typ='building'
    level=t.get('building:levels','')
    floor=int(level) if level.isdigit() and 1<=int(level)<100 else 0
    more=[floor,t.get('addr:street','')+' '+t.get('addr:housenumber',''),t.get('start_date','')[:4],t.get('height','')]
   elif t.get('highway') in roads and not t.get('tunnel') and len(w.nodes)>=2:
    typ='road';more=None
   elif t.get('natural')=='water' and len(w.nodes)>=4 and w.nodes[0].ref==w.nodes[-1].ref:
    typ='water';more=None
   else:continue
   try:p=[(round((n.lon-126.9035)*88360,2),round((37.5552-n.lat)*111000,2)) for n in w.nodes]
   except osm.InvalidLocationError:continue
   x,z=zip(*p)
   for i in range(max(-6,math.floor((min(x)+1000)/2000)),min(12,math.floor((max(x)+1000)/2000))+1):
    for j in range(max(-8,math.floor((min(z)+1000)/2000)),min(7,math.floor((max(z)+1000)/2000))+1):
     k=f'x{i}z{j}'
     if k not in ids or not ids[k] and (not more or not more[0]):continue
     yield k,w.id,typ,json.dumps(p,separators=(',',':')),json.dumps(more,ensure_ascii=False) if more else None
 with sqlite3.connect('pbf.tmp') as db:
  db.execute('PRAGMA journal_mode=OFF');db.execute('PRAGMA synchronous=OFF')
  db.execute('DROP TABLE IF EXISTS ways')
  db.execute('CREATE TABLE ways (tile TEXT,oid INTEGER,kind TEXT,points TEXT,tags TEXT)')
  db.executemany('INSERT INTO ways VALUES (?,?,?,?,?)',rows())
  db.execute('CREATE INDEX ways_idx ON ways(tile)')
  print(db.execute('select kind,count(*) from ways group by kind').fetchall())
 db.close();Path('pbf.tmp').replace('pbf.db')
if __name__=='__main__':load()

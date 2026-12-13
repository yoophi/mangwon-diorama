from city import *
from shapely.geometry import Point
k='x9z2'
bs=json.load(open('../data/'+k+'/buildings.json'))
oids=json.load(open(k+'/metadata.json'))['ids']
attrs={r['attributes']['OBJECTID']:r['attributes'] for r in json.load(gzip.open(k+'/city.gz'))}
q=Point(-400.54,733.74)
print('TARGETS')
for i,b in enumerate(bs):
 p=Polygon(b[0])
 if b[1]<75 and p.distance(q)>225:continue
 print(i,b[1:],p.centroid.wkt,round(p.area),attrs[oids[i]]['ADDRESS'],attrs[oids[i]]['BLDG_NAME'],attrs[oids[i]]['DBYUNMYUN'])
for i in [917,1367]:
 print(i,attrs[oids[i]],Polygon(bs[i][0]).simplify(5).wkt[:500])
for a in db.execute("SELECT * FROM registers WHERE pnu=?",(attrs[oids[917]]['ADDRESS'],)).fetchall():print(a)
for oid,kind,coords,tags in sqlite3.connect('pbf.db').execute('SELECT oid,kind,points,tags FROM ways WHERE tile=? and kind=?',(k,'building')):
 p=Polygon([(x-18000,y-4000) for x,y in json.loads(coords)]).buffer(0)
 if p.distance(q)>260:continue
 print('osm',oid,tags,round(p.area),p.centroid.wkt,round(p.intersection(Polygon(bs[917][0])).area))

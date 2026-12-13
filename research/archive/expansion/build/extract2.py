from ring2 import center
from pathlib import Path
import sys,json,gzip,collections
from shapely import Polygon,box,get_parts
from shapely.geometry.polygon import orient
R=box(-1000,-1000,1000,1000)
regs=json.load(open('regs2.json'))
addr='1168010100108260000'
underground={'공덕역','마포역','대흥역','애오개역','아현역','9호선 노들역','9호선 노량진역','여의도역','여의나루역','국회의사당역','영등포시장역','영등포구청역','오목교역','목동역','등촌역','염창역','증미역','새절역','증산역','응암역','홍제역','충정로역','이대역','신촌역','서대문역','당산역','가양역','신길역','대방역','발산역','우장산역','선유도역','문래역','신정역','도림천역','양평역','까치산역','신도림역','망원역','마포구청역','합정역','홍대입구역','광흥창역','상수역','디지털미디어시티역','월드컵경기장역','강남역','신논현역','역삼역','양화진공영주차장'}
def key(a):
 return (a['ADDRESS'],int(float((a['DBJSFLOOR'] or '').strip() or 0)),str(a['SAYONG_YEA'] or '').strip()[:4],round(a['DBYUNMYUN'] or 0,1))
def dump(path,data):
 path.parent.mkdir(parents=True,exist_ok=True)
 tmp=path.with_suffix('.tmp')
 with tmp.open('w') as f:json.dump(data,f,ensure_ascii=False,separators=(',',':'),allow_nan=False)
 tmp.replace(path)
def extract(k):
 lat,lon=center(k)
 rows=[f for p in sorted(Path(k).glob('*.gz')) for f in json.load(gzip.open(p))]
 assert len(rows)==len(set(f['attributes']['OBJECTID'] for f in rows))==len(json.load(open(k+'/ids.json')))
 counts=collections.Counter(key(f['attributes']) for f in rows)
 stats=collections.Counter()
 houses=[];ids=[];boundaries={}
 for f in rows:
  if not f.get('geometry'):continue
  a=f['attributes'];pnu,n,yr,area=key(a);name=(a['BLDG_NAME'] or '').strip();oid=a['OBJECTID']
  if not n and (name in underground or (a['DBJSFLOOR']=='0' and any(r[0]==0 and r[6]==0 and area>0 and abs(area-r[5])<.15 for r in regs.get(pnu,[])))):
   stats['subsurface']+=1;continue
  if not 0<=n<=100:print('floor anomaly',k,n);n=0
  matches=[r for r in regs.get(pnu,[]) if n==r[0] and (not yr or yr==r[2]) and area>0 and abs(area-r[5])<.15]
  height=None
  if len(matches)==1 and counts[key(a)]==1 and n>0:
   value=matches[0][1]
   if 2.2*n<=value<=6*n+2:height=value
  ring_polys=[]
  for ring in f['geometry']['rings']:
   if len(ring)<4:continue
   q=Polygon([(round((x-lon)*88360,2),round((lat-y)*111000,2)) for x,y,*_ in ring]).buffer(0)
   if q.area>0:ring_polys.append(q)
  if not ring_polys:continue
  g=ring_polys[0]
  for part in ring_polys[1:]:g=g.symmetric_difference(part)
  if not g.intersects(R):continue
  if name=='월드컵주경기장':print('stadium',list(g.minimum_rotated_rectangle.exterior.coords),g.centroid,g.area)
  for piece in get_parts(g.intersection(R)):
   if piece.geom_type!="Polygon" or piece.area<3:continue
   poly=piece.simplify(.09)
   p=[[round(x,2),round(z,2)] for x,z in list(poly.exterior.coords)[:-1]]
   if not Polygon(p).is_valid:
    clean=Polygon(p).buffer(0)
    poly=max(get_parts(clean),key=lambda v:v.area)
    p=[[x,z] for x,z in list(poly.exterior.coords)[:-1]]
   if len(p)<3 or not Polygon(p).is_valid or Polygon(p).area<2:continue
   metadata=[p,n,(a['DBGJCD'] or '').strip(),height,(a['DBJYDCD'] or '').strip()]
   if name=='월드컵주경기장':metadata[1]=6;metadata.append('서울월드컵경기장')
   elif pnu==addr:
    assert n==20 and height==98.79
    metadata.append('강남대로 374')
    print('center representative',poly.centroid,poly.contains(__import__('shapely').Point(0,0)))
   if any(abs(v)==1000 for pt in p for v in pt):boundaries[oid]=metadata[1:]
   stats['pieces']+=1;stats['matched']+=bool(height);stats['floors']+=bool(metadata[1] and not height);stats['unknown']+=not metadata[1]
   houses.append(metadata);ids.append(oid)
 assert houses or k.startswith("x-2z-2")
 print(k,len(rows),dict(stats),max([a[1] for a in houses] or [0]),max([a[3] or 0 for a in houses] or [0]),flush=True)
 dump(Path(k)/'metadata.json',{'stats':stats,'ids':ids,'boundary':boundaries})
 dump(Path(k)/'base.json',houses)
if __name__=='__main__':
 for k in sys.argv[1:]:extract(k)

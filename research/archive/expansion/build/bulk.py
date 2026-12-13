import fetch,requests,sys,json,time,concurrent.futures,gzip,threading,urllib.parse
from load_ring import center
from pathlib import Path
from upis import url
def ring(r):
 return [f'x{x}z{z}' for z in range(max(-8,-r),min(7,r)+1) for x in range(max(-6,-r),min(12,r)+1) if max(abs(x),abs(z))==r]
fields='OBJECTID,ADDRESS,DBJSFLOOR,SAYONG_YEA,DBYUNMYUN,BLDG_NAME,DBGJCD,DBJYDCD,SHAPE.AREA'
pool=threading.local()
def query(b):
 if not getattr(pool,'session',None):pool.session=requests.Session()
 request=dict(f='json',geometry=','.join(map(str,b)),geometryType='esriGeometryEnvelope',inSR='5174',spatialRel='esriSpatialRelIntersects',outFields=fields,outSR='4326',returnGeometry='true')
 for i in range(4):
  try:
   time.sleep(.65+2*i*i)
   r=pool.session.get(url+urllib.parse.urlencode(request,safe=',()'),timeout=80)
   if r.status_code in (429,403):raise SystemExit('limit '+str(r.status_code))
   r.raise_for_status()
   d=r.json()
   if 'features' not in d:raise ValueError(str(d)[:160])
   rows=d['features']
   if not d.get('exceededTransferLimit') and len(rows)<10000:
    if rows:assert all(n in rows[0]['attributes'] for n in fields.split(','))
    return rows
   break
  except Exception as e:
   print(b,'retry',repr(e)[:200],flush=True)
   if i==3:raise
 x,y,X,Y=b
 if X-x>=Y-y:
  middle=(x+X)//2;pieces=[[x,y,middle,Y],[middle,y,X,Y]]
 else:
  middle=(y+Y)//2;pieces=[[x,y,X,middle],[x,middle,X,Y]]
 return list({f['attributes']['OBJECTID']:f for q in pieces for f in query(q)}.values())
def load(k):
 p=Path(k);p.mkdir(exist_ok=True);dst=p/'city.gz'
 if dst.exists():return
 t=time.time()
 bbox=list(map(int,fetch.bounds(*center(k)).split(',')))
 rows=query(bbox)
 tmp=dst.with_suffix('.tmp')
 with gzip.open(tmp,'wt',compresslevel=2) as out:json.dump(rows,out,ensure_ascii=False,separators=(',',':'))
 tmp.replace(dst)
 print(k,len(rows),round(time.time()-t,2),flush=True)
if __name__=='__main__':
 for r in range(int(sys.argv[1]),int(sys.argv[2])+1):
  with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:list(executor.map(load,ring(r)))
  print('ring',r,'source ready',flush=True)

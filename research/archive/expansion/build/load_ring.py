from validate import ring
from pathlib import Path
import fetch,concurrent.futures,sys
def center(k):
 dx,dz=map(int,k[1:].split('z'))
 return 37.5552-dz*2000/111000,126.9035+dx*2000/88360
fetch.center=center
def load(k):
 p=Path(k)
 if (p/'downloaded').exists():return
 try:fetch.fetch(k)
 except TypeError:
  request=dict(geometry=fetch.bounds(*center(k)),geometryType='esriGeometryEnvelope',inSR='5174',spatialRel='esriSpatialRelIntersects',returnIdsOnly='true')
  resp=fetch.get(**request)
  assert resp['objectIds']==None
  print(k,'no coverage twice',resp)
  (p/'ids.json').write_text('[]')
 (p/'downloaded').touch()
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  list(pool.map(load,ring(int(sys.argv[1]))))

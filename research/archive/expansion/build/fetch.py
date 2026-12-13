import sys,os,json,time,pyproj,gzip,concurrent.futures,math
from pathlib import Path
sys.path.append('../../research')
from upis import get
proj=pyproj.Transformer.from_crs(4326,5174,always_xy=True)
def bounds(lat,lon):
 xys=[proj.transform(lon+i*1000/88360,lat+j*1000/111000) for i in [-1,1] for j in [-1,1]]
 x,y=zip(*xys);return ','.join(map(str,(math.floor(min(x))-20,math.floor(min(y))-20,math.ceil(max(x))+20,math.ceil(max(y))+20)))
def center(k):
 if k=='gangnam':return json.load(open('gangnam.json'))
 return (37.5552+int('n' in k)*2000/111000-int('s' in k)*2000/111000,126.9035+int('e' in k)*2000/88360-int('w' in k)*2000/88360)
def fetch(block):
 path=Path(block);path.mkdir(exist_ok=True)
 def retry(fn):
  for n in range(5):
   try:return fn()
   except Exception as e:print(block,'retry',repr(e),flush=True);time.sleep(2+n)
  return fn()
 request=dict(geometry=bounds(*center(block)),geometryType='esriGeometryEnvelope',inSR='5174',spatialRel='esriSpatialRelIntersects',returnIdsOnly='true')
 idsFile=path/'ids.json'
 if not idsFile.exists():
  ids=sorted(set(retry(lambda:get(**request)['objectIds'])))
  idsFile.write_text(json.dumps(ids))
 else:ids=json.loads(idsFile.read_text())
 print(block,request['geometry'],len(ids),flush=True)
 for i in range(0,len(ids),450):
  target=path/f'{i:05}.json.gz'
  if target.exists():continue
  chunk=ids[i:i+450]
  def load():
   data=get(objectIds=','.join(map(str,chunk)),where='1=1',outFields='*',outSR='4326',returnGeometry='true')['features']
   assert sorted(f['attributes']['OBJECTID'] for f in data)==chunk,(len(chunk),len(data))
   return data
  features=retry(load)
  with gzip.open(target,'wt') as f:json.dump(features,f,ensure_ascii=False,separators=(',',':'))
  time.sleep(.5)
 print(block,'downloaded',len(ids),flush=True)
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(fetch,sys.argv[1:]))

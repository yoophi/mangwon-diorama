import requests,json,urllib.parse,time
import os
# Supply an authorized query endpoint including its query delimiter.
url=os.environ.get('UPIS_QUERY_URL', '')
def get(**kwargs):
 if not url:raise ValueError('UPIS_QUERY_URL required')
 a=requests.get(url+urllib.parse.urlencode(dict(f='json',**kwargs),safe=',()'),timeout=50)
 if not a.ok or not a.text.startswith('{'):print(a.status_code,a.text[:150])
 return a.json()
if __name__=='__main__':
 ids=get(geometry='190390,449315,192425,451350',geometryType='esriGeometryEnvelope',inSR='5174',spatialRel='esriSpatialRelIntersects',returnIdsOnly='true')
 print(str(ids)[:180],len(ids.get('objectIds',[])))
 json.dump(ids,open('upids.json','w'))

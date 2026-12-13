from ring2 import *
import json
for k in blocks:
 p=Path(k)
 if (p/'downloaded').exists():continue
 try:data(k)
 except TypeError:
  request=dict(geometry=fetch.bounds(*center(k)),geometryType='esriGeometryEnvelope',inSR='5174',spatialRel='esriSpatialRelIntersects',returnIdsOnly='true')
  resp=fetch.get(**request)
  assert resp['objectIds']==None
  print(k,'no coverage twice',resp)
  (p/'ids.json').write_text('[]');(p/'downloaded').touch()

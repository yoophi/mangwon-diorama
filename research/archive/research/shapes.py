from upis import *
import os
ids=json.load(open('upids.json'))['objectIds']
for i in range(0,len(ids),450):
 path=f'shp{i}.json'
 if os.path.exists(path):continue
 sub=ids[i:i+450]
 data=get(objectIds=','.join(map(str,sub)),where='1=1',outFields='*',outSR='4326',returnGeometry='true')
 if i==0:print(str(data.get('features',[data])[0])[:1250],flush=True)
 assert len(data['features'])==len(sub)
 json.dump(data['features'],open(path,'w'),ensure_ascii=False)
 print(i,flush=True);time.sleep(.35)

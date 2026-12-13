from regional import *
import osmium as osm
out=defaultdict(list);source=root.parent/'geo'/'korea.osm.pbf'
for q in osm.FileProcessor(source,osm.osm.NODE).with_filter(osm.filter.KeyFilter('place','railway','natural','leisure','aeroway')).with_filter(osm.filter.KeyFilter('name','name:ko')):
 if not q.location.valid():continue
 hit=locate(q.location.lon,q.location.lat)
 if not hit:continue
 i,x,z=hit
 t=dict(q.tags);n=(t.get('name:ko') or t.get('name','')).strip()
 if not 2<=len(n)<=14 or not re.search('[가-힣]',n) or re.search(r'[<>]|폐쇄|임시|공사중|예정|폐역|[0-9]번 출구',n):continue
 if t.get('railway')=='station' and t.get('station')!='funicular' and t.get('public_transport')!='stop_position' and t.get('passenger')!='no':
  if not n.endswith('역') and t.get('station') not in ('subway','light_rail'):continue
  if not n.endswith('역'):n+='역'
  rank=13
  tag='station'
 elif t.get('place') in ['neighbourhood','quarter','village','suburb','hamlet','island','town']:
  rank=10 if t['place'] in ['neighbourhood','quarter','suburb','town'] else 8
  tag=t['place']
 elif t.get('natural')=='peak' and n.endswith(('봉','산','대','암')):
  rank=9;tag='peak'
 elif t.get('aeroway')=='aerodrome' and n.endswith('공항'):rank=13;tag='airport'
 else:continue
 d=math.hypot(x,z);score=round(rank-d/185-max(0,len(n)-7)*.5,2)
 if score<4:continue
 out[i].append([score,dict(name=n,x=x,z=z,nearest_m=round(d),method=tag,source=f'https://www.openstreetmap.org/node/{q.id}')])
write(workspace/'toponyms.json',out)
print(len(out),sum(map(len,out.values())))

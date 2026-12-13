"""Publish a validated ring by atomic per-file writes; no changes to earlier rings."""
from prepare import *
from selection import observations
def deliver(r):
 ids=RINGS[r];stats=Counter();sensors=set();world=set();known=set();rows=[];centers={};snapshot={}
 source=read_json(workspace/'tree-sources.json')
 station_cache,pos=observations()
 review=read_json(workspace/f'flow{r}.json')
 available=(root/'species.js').read_text()+(root.parent.parent/'mangwon-diorama'/'src'/'botany.js').read_text()
 for i,(dx,dz) in ids.items():
  item=lambda n:read_json(workspace/f'{i}.{n}.json')
  prep(i)
  t,c,p,f,m,d=map(item,['trees','canopy','extra','flow','report','inventory'])
  by_source={f'https://www.openstreetmap.org/{a[6]}/{a[7]}':a for a in d['pois']}
  for x,z,name,street in t:
   assert -1000<=x<1000 and -1000<=z<1000 and "'"+name+"':" in available and '그늘막' not in name and name!='공분'
   pt=(round(x+dx*2000,2),round(z+dz*2000,2))
   assert pt not in world;world.add(pt)
  assert all(0<=int(j)<len(t) and 0<=v<6 for j,v in c.items())
  assert m['caps']==len(c) and m['hidden']==sum(v<.6 for v in c.values())
  for kind,n,x,z,addr,info,url in p:
   assert n and -1000<=x<1000 and -1000<=z<1000 and url in by_source and url not in known,(i,n)
   assert by_source[url][1:6]==[n,x,z,kind,addr]
   if kind!='주요 명소':assert addr and '영업 여부 미확인' in info
   known.add(url)
  assert f['fallback'] in f['stations'] and all(v in f['stations'] for v in f['roadSensors'].values())
  for k,v in f['stations'].items():
   assert k in pos and station_cache['stations'][k]==v and len(v['rate'])==24 and min(v['samples'])>=25 and min(v['rate'])>0
  sensors.update(f['stations'])
  names=[v for v in p if v[0]=='주요 명소']
  shops=[v for v in p if v[0]!='주요 명소']
  centers[i]=names+shops
  fallback=f['fallback'];distance=review[i]['stations'][fallback]
  counts=dict(trees=len(t),limits=len(c),hidden=m['hidden'],landmarks=len(names),shops=len(shops),empty_trees=int(not t),empty_landmarks=int(not names))
  stats.update(counts)
  rows.append(f"| {i} | {len(t):,} | {len(c):,} | {m['hidden']:,} | {len(names)} | {len(shops)} | {fallback} {f['stations'][fallback]['name']} · {distance:,} m |")
  snapshot[i]=dict(**counts,building_hash=m['buildings'],fallback=fallback,stations=review[i]['stations'])
  for file,obj in [('trees',t),('canopy',c),('flow',f),('extra',p)]:save(i,file,obj)
  assert all(read_json(data/i/f'{file}.json')==obj for file,obj in [('trees',t),('canopy',c),('flow',f),('extra',p)])
 stats.update(sensors=len(sensors),tiles=len(ids))
 total='| 합계 | '+' | '.join(f'{stats[k]:,}' for k in ['trees','limits','hidden','landmarks','shops'])+' | |'
 docs=[f'# 망원역 확장 지도 {r}단계 지역 정보',f"기존 구역을 제외한 바깥 {len(ids)}칸을 집계했다. x와 z는 각각 동쪽과 남쪽으로 증가하고 한 칸의 너비와 높이는 2 km다. 서울시 가로수 기록이 없는 구역이 {stats['empty_trees']}칸, 선정 기준에 맞는 대표 지점이 없는 구역이 {stats['empty_landmarks']}칸이다. 빈 배열은 실제 시설이 없다는 뜻이 아니다.",'\n'.join(['| 구역 | 서울시 가로수 | 수관 제한 | 3D 생략 | 대표 장소 | 가게 | 일반 도로 기준 지점과 중심 거리 |','|---|---:|---:|---:|---:|---:|---|',*rows,total])]
 docs.extend(['## 자료 및 해석',
 f"[서울시 가로수 위치정보](https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do)에서 공분, 수종 누락, 그늘막 등 {sum(source['omitted'].get(i,0) for i in ids):,}건을 제외했다. 좌표 반올림 후 동일 위치의 중복 {sum(source['duplicates'].get(i,0) for i in ids):,}건을 통합했으며 수종이 서로 다른 경우 기타로 표시했다. 해당 구역의 건물까지 거리가 6 m 미만이면 20 cm의 여유를 둬 수관 크기를 보정한다. 제한값이 60 cm 미만인 위치의 나무는 3D 표현을 생략한다. 경계 밖의 건물과 실제 수관 반경은 조사하지 않았다.",
 f"[서울 TOPIS](https://topis.seoul.go.kr/refRoom/openRefRoom_2.do) {f['period']} 관측소 {len(sensors)}곳의 시간대별 자료를 사용했다. 같은 날짜와 시간의 양방향 통행량이 모두 양수일 때만 합산하고 시간별로 25일 이상 관측된 지점을 이용했다. 각 도로는 중심에서 7.5 km 이내의 같은 이름 도로에 있는 가까운 지점을 우선한다. 그 외 도로에는 표 마지막 열의 지점에서 관측한 시간별 패턴을 적용한다. 거리는 구역 중심과 유입 측 검지 지점의 평면거리다. 실제 차량 밀도와 실시간 차량 수를 뜻하지 않는다.",
 '[OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 [Geofabrik 한국 자료](https://download.geofabrik.de/asia/south-korea.html)를 사용했다. 파일 기준 시각은 2026년 12월 11일 21시 21분 UTC다. 등록 지점 또는 닫힌 건물과 부지 윤곽 안의 대표점을 표시한다. 장소마다 원본 링크를 넣었다. 위키데이터·문화유산 연결, 장소의 유형, 크기, 중심 거리, 다른 표지와의 간격으로 대표 후보를 선정했다. 가게는 상호와 도로명·건물번호가 있고 업종 태그가 명확한 것 중 업종별 최대 두 곳, 구역별 최대 여덟 곳을 표시한다. 이용자 평가와 영업 유무는 확인하지 않았다. OSM에서 가져온 데이터는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공한다.'])
 (root/f'LOCAL{r}.md').write_text('\n\n'.join(docs)+'\n')
 write(root/f'candidates{r}.json',centers)
 write(workspace/f'ring{r}.json',dict(counts=stats,blocks=snapshot))
 print('ready',r,dict(stats),flush=True)
if __name__=='__main__':
 for r in map(int,sys.argv[1:]):
  while not all((workspace/f'{i}.report.json').exists() for i in RINGS[r]):time.sleep(3)
  deliver(r)

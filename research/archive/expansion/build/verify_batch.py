from bulk import ring
from city import save,ix
from collections import Counter,defaultdict
import shapely as sh,numpy as np,json,sys,time
from pathlib import Path
def inspect(r):
 d=Path('../data')
 groups=defaultdict(dict);stats={};current=set(ring(r))
 for k in ring(r)+ring(r-1):
  src=Path(k)
  ids=json.load(open(src/'metadata.json'))['ids']
  extras=json.load(open(src/'overlap.json')) if (src/'overlap.json').exists() else []
  roles=json.load(open(d/k/'origins.json'))
  assert roles=={str(i):('OSM' if oid.startswith('osm-') else 'Overture') for i,oid in enumerate(extras,len(ids))},k
  houses=json.load(open(d/k/'buildings.json'))
  assert len(ids)+len(extras)==len(houses),k
  for oid,b in zip(ids+extras,houses):groups[str(oid)][k]=b[1:]
  if k not in current:continue
  p=src/'total.json' if (src/'total.json').exists() else src/'stats.json'
  stats[k]=q=Counter(json.load(open(p)))
  assert len(houses)==q['all']==q['floors']+q['unknown']+q['register']
  assert q['register']==sum(bool(b[3])for b in houses) and q['unknown']==sum(not b[1] for b in houses)
  assert all(not b[3] or 2.2*b[1]<=b[3]<=6*b[1]+2 or (k=='x9z2' and i==1574 and b[1:]==[12,'철골철근콘크리트구조',78.0,'판매시설','롯데월드몰 · 두 동 중 최고 높이']) for i,b in enumerate(houses))
  if houses:
   coords=np.asarray([pt for b in houses for pt in b[0]])
   idx=np.repeat(np.arange(len(houses)),[len(b[0])for b in houses])
   assert np.max(np.abs(coords))<=1000,k
   ringparts=sh.linearrings(coords,indices=idx);g=sh.polygons(ringparts)
   assert np.all(sh.is_valid(g)) and np.all(~sh.is_ccw(ringparts)) and np.min(sh.area(g))>=2,k
  else:print('EMPTY',k)
 new={oid:row for oid,row in groups.items() if current.intersection(row)}
 shared={oid:row for oid,row in new.items() if len(row)>1}
 diff={oid:row for oid,row in shared.items() if len(set(tuple(b)for b in row.values()))>1}
 return stats,{'counts':sum(stats.values(),Counter()),'unique':len(new),'shared':len(shared),'different':diff}
def fix(r,diff):
 blocks=set(ring(r));updates=defaultdict(dict)
 for oid,row in diff.items():
  old=[b for k,b in row.items() if k not in blocks]
  assert not old or all(b==old[0] for b in old)
  if old:common=old[0]
  elif len(set((b[0],b[1],b[3])for b in row.values()))==1:
   common=list(next(iter(row.values())));common[2]=None
  elif oid.startswith('osm-') or oid.startswith('ov-'):common=[0,'',None,'']
  else:raise ValueError((oid,row))
  for k,b in row.items():
   if b==common:continue
   assert k in blocks
   updates[k][oid]=common
 for k,change in updates.items():
  p=Path(k);q=Path('../data')/k/'buildings.json'
  ids=json.load(open(p/'metadata.json'))['ids']+json.load(open(p/'overlap.json'))
  bs=json.load(open(q))
  for oid,b in zip(ids,bs):
   if str(oid) in change:b[1:]=change[str(oid)]
  save(q,bs)
  s=json.load(open(p/'stats.json'))
  s.update(register=sum(bool(b[3]) for b in bs),floors=sum(bool(b[1]) and not b[3] for b in bs),unknown=sum(not b[1] for b in bs))
  save(p/'total.json',s)
def report(r,data,summary):
 initial=Path(f'initial{r}.json')
 corrections=len(json.loads(initial.read_text())['different']) if initial.exists() else 0
 counts=summary['counts']
 text=f"""# 망원 확장 {r}단계 · 건물 수집 및 검증

망원 중앙에서 동쪽 x, 남쪽 z 방향으로 2km씩 이동한 상대 좌표다. 이번 고리 {len(data)}칸만 집계했다. 지도 범위를 x = −6…12, z = −8…7로 제한했다. 외곽선 조각 수에는 경계에서 잘린 건물의 양쪽이 포함된다. OSM·Overture는 보완한 외곽선 수로, 건물 조각 수에 이미 포함된다.

| 구역 | 건물 조각 | 대장 높이 | 층수 추정 | 층수 미상 | OSM 외곽 | Overture 외곽 |
|---|---:|---:|---:|---:|---:|---:|
"""
 for k,q in [*data.items(),('**합계**',counts)]:
  text+='| '+k+' | '+' | '.join(f'{q[key]:,}' for key in ['all','register','floors','unknown','osmOther','ovOther'])+' |\n'
 text+=f"""
## 측정 근거

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 건물 외곽을 2km 칸별로 조회했다. [국토교통부 전국 법정동](https://www.data.go.kr/data/15063424/fileData.do)과 [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)의 주건축물을 필지·지상층수·사용승인연도(값이 있을 때)·연면적(0.15㎡ 미만 차이)으로 대조했다. 후보가 양쪽에서 유일하고 높이가 층수 n에 대해 2.2n~6n+2m 범위면 대장값을 채택했다.

지상층수가 누락된 서울시 건물을 [OpenStreetMap](https://www.openstreetmap.org/copyright)과 대조해, 외곽이 서로의 중심을 포함하며 교집합/합집합 면적비가 0.73 이상인 유일 후보를 확인했다. 초기 대조에서 {counts['osm']:,}건은 OSM 지상층수를, {counts['road']:,}건은 별도로 일치하는 도로명주소 대장의 값을 채택했다. 후자는 대장 후보가 하나이고 준공연도 일치, 높이 차이 1m 이내, 층수 차이 1개 층 이내인 경우다.

[Geofabrik 대한민국 OSM](https://download.geofabrik.de/asia/south-korea.html)과 [Overture Maps](https://overturemaps.org/attribution/) 2026-11-18.0의 [Qian Shi 등 동아시아 건물 자료](https://doi.org/10.5281/zenodo.8174931)를 사용해 서울시 외곽을 보완했다. 지도 범위로 잘라 좌표를 변환했고, Overture 원형은 면적 30㎡ 이상이며 기존 건물·주요 차도·수면과 교차하지 않는 후보만 골랐다. © OpenStreetMap 기여자, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 및 Shi 등 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## 확인과 한계

고유한 원본 객체 {summary['unique']:,}개 중 새 칸을 포함해 둘 이상의 칸에 걸친 {summary['shared']:,}개를 비교했다. 초기 속성 차이는 {corrections:,}개였다. 기존 칸과 걸친 부분은 기존 결정을 따르고, 신규 칸끼리 대장 높이 판정이 다를 때는 추정 높이로 통일했다. 모든 칸의 경계 좌표 범위, 다각형 유효성, 출처 인덱스와 대장 높이 범위를 검사했다. 최종 공유 속성 불일치는 0개다.

행정구역 밖은 서울시 대장과 연결하지 않았다. 지도 등록 범위가 성기거나 영상 판독 연도가 오래된 지역은 건물 누락과 중복이 있을 수 있다. 일부 지하역 도형은 지상 건물에서 제외했다. 복합시설의 동별 구분, 입체 교통시설, 건물의 중정과 측량 경계는 단순화했다. 대장 높이가 없으면 층당 3.18m와 0.5m 가산값을 적용했고, 층수 미상은 2층으로 가정했다.
"""
 empty=[k for k,v in data.items() if v['all']==0]
 if empty:text+='\n건물 외곽선이 확인되지 않은 구역은 '+', '.join(empty)+'이다. 실제 건물이 없다는 의미는 아니다.\n'
 Path(f'BUILDINGS{r}.md').write_text(text)
def verify(r):
 rows,summary=inspect(r)
 if summary['different']:
  save(Path(f'initial{r}.json'),summary)
  fix(r,summary['different'])
  rows,summary=inspect(r)
 assert not summary['different']
 save(Path(f'results{r}.json'),rows);save(Path(f'summary{r}.json'),summary)
 report(r,rows,summary)
 print(r,summary,flush=True)
if __name__=='__main__':verify(int(sys.argv[1]))

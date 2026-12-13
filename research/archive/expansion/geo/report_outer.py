import sys
from finish_outer import *
files_count=sum(len(files(k))for k in outer)
d=[read(k,'base')for k in outer]
high=max(np.max(b['terrain'])for b in d);low=min(np.min(b['terrain'])for b in d)
removed=sum(len(staged(k,'base')['trees'])-len(b['trees'])for k,b in zip(outer,d))
empty=[k for k in outer if not any(i[0]=='화장실'for i in read(k,'guide'))]
n=len(outer);side=radius*2+1
edges=2*(side*(side-1)-(side-2)*(side-3))
matched=int(sys.argv[1])
near=json.loads(Path(f'near{radius}.json').read_text())
residual=(' 추가로 양쪽 끝점이 정확히 겹치지 않는 '+str(len(near))+'곳은 이전 블록 좌표를 유지했다. 각각 '+', '.join(f'{a}·{b} 사이 {delta}m' for a,b,offset,delta in near)+' 차이가 남았다.') if near else ''
text=f'''# 망원 {side}×{side} 격자 외곽 {n}개 구역

기존 안쪽 {side-2}×{side-2} 구역과 강남은 집계에서 제외했다. x는 동쪽, z는 남쪽으로 증가하고 한 칸은 2km다. 도로 수는 차도·자전거도로·보행로를 포함한 선분 묶음이며 녹지 수목은 실제 조사한 가로수와 별도로 배치한 시각화다. 가이드 집계에는 서울시 화장실과 OSM 지점이 들어가며 별도 선정한 명소는 제외했다.

| 구역 | 도로 | 토지 다각형 | 녹지 연출 수목 | 가이드 | 역 | 공원 | 화장실 | 편의점 | 대여소 | 공공시설 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
{Path('table'+str(radius)+'.md').read_text()}
## 출처와 품질 검사

- [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 OSM 지도 응답 {files_count}개를 캐시하고 잘린 다중 다각형은 관계 자료를 보완했다. 도로 등급과 등록 차로 수에 따라 너비를 추정하며 지하 터널을 제외했다. 토지 이용 현황은 법정 용도지역과 다르다. OSM 파생 데이터는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공한다.
- [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium 14레벨을 {128*side+1}×{128*side+1} 격자에서 보간했다. 직전 단계의 내부 높이장은 그대로 사용했다. 신규 구역 표고 범위는 {low:.1f}~{high:.1f}m다. 음수 이상점과 주변 격자에서 벗어난 돌출 높이는 완화했고 넓은 수면의 저지대는 5m로 평탄화했다. 고층 건물 영향이 일부 남을 수 있어 지반 측량 자료로 사용할 수 없다.
- 신규 경계 {edges}곳의 높이 {edges*129:,}쌍과 도로 끝점 {matched:,}쌍이 일치하며, 각 경계에서 한쪽만 물로 분류된 길이는 1cm 미만이다. 길이 0.5m 미만으로 생략된 도로의 잘린 끝은 OSM 원본에서 다시 추출했다. 중복 끝점은 같은 위치 하나로 세었다.{residual}
- 토지 다각형 유효성을 확인하고 건물 2.7m 이내에 놓인 녹지 연출 수목 {removed:,}개를 제거했다. 교량과 지하 시설의 입체 구조까지 검증한 결과는 아니다.
- [서울시 공중화장실](https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do)에서 여러 시설이 같은 좌표와 주소를 공유하면 주소 단위로 합쳤다. 주소가 서로 다르거나 비어 있어 중복 해소가 어려운 좌표는 제외했다. 서울시 밖의 구역에는 이 자료가 부족하며 표의 0은 시설이 없다는 뜻이 아니다. 이번 구역 중 {', '.join(empty) or '해당 없음'}에는 화장실 자료가 없다. 운영 현황은 실시간으로 확인하지 않았다.
'''
if radius==3 and not near:text+=Path('joins3.md').read_text()
Path(f'GEOGRAPHY{radius}.md').write_text(text)

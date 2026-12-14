# 선유도와 망원동의 건물과 주변 시설 18곳

2026-12-14. [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 윤곽을 [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)와 대조했다. [대응표](../scripts/local-sites.tsv)에 OBJECTID, 원본 행, 대장 일련번호, 주소와 높이, 보존 레이어, 모형과 색을 기록했다. 높이는 지상 기준이다.

## 필지의 공통 속성과 실제 시설이 다른 곳

- [당산 s 1461](https://yoophi.github.io/seoul-tour/#v=-147,19,1421,0.35,0.61,125)은 선유로에서 약 48 m 떨어진 공원 안 시설이다. 38 m 이내에 다른 원본 건물이 없다. 당산동 1의 1979년 여과지, 2층 수질측정소, 2002년 공공사무소가 함께 검색된다. 지도와 대장의 용도 설명과 연면적 2,564.91㎡, [여과지 재사용 설명](https://www.seah.co.kr/resources/contents/webzine/webzine_2022_03_04.pdf#page=26)과 [방문자 안내소](https://www.openstreetmap.org/way/892361576)를 대조해 공공사무소 1층 6.89 m를 채택했다. 지하 2층은 지상 높이에 더하지 않았다. 1,251㎡ 외곽은 기단으로, 건축면적 483.8㎡에 해당하는 상부는 [벽돌 건물 사진](https://blog.naver.com/goingon76/223447881481)과 OSM을 참고한 T자형으로 근사했다. 건물과 대장의 대응은 추정이다. [OpenStreetMap 기여자 및 ODbL](https://www.openstreetmap.org/copyright)
- [망원 c 2693·2694](https://yoophi.github.io/seoul-tour/#v=-591,19,-173,-0.56,0.59,176)는 망원동 450-3의 별개 시설이다. 내부순환로와 월드컵로25길에 더 가까운 서쪽 긴 동 2694는 지도 면적 627㎡와 대장 627.72㎡를 근거로 2층 창고 9.9 m를 채택했다. 철골 지붕의 경사와 셔터는 추정이다. 동쪽 2693은 [마포구시설관리공단](https://www.mfmc.or.kr/view/facility/mapogu.php) 주소와 4층, 시 건물명이 일치해 대장 26.8 m를 적용했다. [외관 사진](https://www.seouland.com/arti/society/society_general/11479.html)의 전면 유리와 상부 차양을 반영했다. 건축면적 4,614㎡와 지도 면적 3,043㎡가 달라 윤곽은 지도에 맞췄다. 같은 지번의 배수펌프장에는 두 건물의 제원을 쓰지 않았다.

## 주택 7동

[망원동 동교로 일대](https://yoophi.github.io/seoul-tour/#v=-107,20,331,-0.18,0.63,177)에서 1432 강변연립주택, 1694 대성강변빌라, 2953 강변시티빌라, 815 한강그린빌, 2762 한강그린빌아파트, 1430 삼성캐슬과 [희우정로15길 세명파크빌 3708](https://yoophi.github.io/seoul-tour/#v=-174,18,157,0.45,0.59,75)을 구분했다. 동교로1길과 각각 3 m, 5 m 정도 떨어진 815와 2762는 동교로1길 20과 22의 서로 다른 건물이다. 도로명 주소에 해당하는 일부 골목이 타일에서 생략돼 지번과 외곽도 대조했다. 7동 모두 대장 층수와 원본 높이가 일치한다. 1694의 경사 슬래브, 1432·2953·1430의 평슬래브를 구분했다. 일치하는 외관 사진을 전부 확보하지 못해 창 간격, 난간, 거실 돌출부와 색은 재구성이다.

| 범위 | 변경 전 | 적용 후 |
|---|---|---|
| 선유도 | ![전](../research/evidence/local/island-old.jpg) | ![후](../research/evidence/local/island.jpg) |
| 체육센터·창고 | ![전](../research/evidence/local/gym-old.jpg) | ![후](../research/evidence/local/gym.jpg) |
| 동교로 | ![전](../research/evidence/local/homes-old.jpg) | ![후](../research/evidence/local/homes.jpg) |
| 희우정로 | ![전](../research/evidence/local/villa-old.jpg) | ![후](../research/evidence/local/villa.jpg) |

빌드된 지형으로 `python3 scripts/local_sites.py [표제부.csv]`를 두 번 실행해 재현성을 확인했다. 기존 배열과 레이어를 유지하고 일반 건물 청크에서 해당 행을 제외한다. 서울 전체 지도에서 LOD 1·1.5·2·3과 주야간을 표본 확인했다. 구역 지도는 단일 고해상도 모형을 쓴다. 10곳의 정보창과 [선유도 낮](../research/evidence/local/atlas-island14.jpg), [체육센터 밤](../research/evidence/local/atlas-sport22.jpg), [주택 확대](../research/evidence/local/atlas-close.jpg)를 확인했다. 높이와 지면 표본의 검사는 자동화했으며 출입구 경사와 실제 시공 치수는 미측량이다.

## 망원동 장학관·무지개그린빌라·마포영화블렌하임

2026-12-14에 [망원 구역](https://yoophi.github.io/seoul-tour/atlas.html#c)과 서울 전역 지도에 네 곳을 추가했다. 위의 10곳과 같은 서울시 건물 윤곽과 [건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)를 대조했다. 원본 지도에서 선택한 네 점은 모두 해당 행의 외곽선 안에 있다. 거리와 면적은 지도 좌표 기준 근삿값이다. [행별 대응표](../scripts/local-sites.tsv)의 source에 대장 높이와 추정 높이를 구분했다.

| 원본 행과 선택 시점 | 서울시 객체 | 지상층과 적용 높이 | 원본 레이어 | 기준 지면 / 기초 깊이 |
|---|---|---|---|---|
| [1512](https://yoophi.github.io/seoul-tour/#v=-75.84811,11.51593,160.71275,-2.79663,0.45975,169.42775) | 33881033 | 7층 27.7 m 대장 | 상업·업무 | 13.06 / 4 m |
| [2946](https://yoophi.github.io/seoul-tour/#v=-73.14212,11.51593,98.0437,-2.79663,0.45975,105.68115) | 34097359 | 2층 6.9 m 추정 | 주택 | 15.66 / 3 m |
| [813](https://yoophi.github.io/seoul-tour/#v=-73.14212,11.51593,98.0437,-2.79663,0.45975,105.68115) | 34143401 | 3층 10 m 추정 | 주택 | 15.40 / 3 m |
| [5401](https://yoophi.github.io/seoul-tour/#v=260.74501,15.51597,-254.72903,-4.24296,0.63604,417.55931) | 33871426 | 101동 10층 32.6 m, 102동 13층 42.8 m 대장 | 주택 | 14.62 / 4 m |

### 대상 판별과 입면

- **신격호롯데장학관**은 희우정로 90, 망원동 397-2에 있다. 기존 자료의 숙박시설과 [롯데재단의 장학관 소개](https://www.lottefoundation.or.kr/scholarship?tab=space)가 같은 주소에 해당한다. 대장 10151100263043은 공동주택 기숙사로, 지하 1층, 연면적 4,025.72㎡가 시 자료와 일치한다. 지도 면적은 약 658㎡, 대장 건축면적은 650.76㎡다. 희우정로 중심선까지 14.3 m, 망원로2길까지 15.8 m이며 2.3 m 떨어진 1511번과 구분했다. 재단의 전경에서 보이는 밝은 석재, 모서리의 세로 유리창, 기둥과 열린 옥상 차양을 반영했다. 도로 쪽 출입구와 처마 폭은 추정이다.
- **무지개그린빌라 망원로2길 59**는 망원동 405-61의 [건물관리번호 끝자리 014089](https://dorojuso.kr/1144012300104050061014089/서울특별시-마포구-망원로2길-59-망원동-무지개그린빌라)와 대장 1015127090을 연결했다. 희우정로16길에서 5.3 m, 2718번에서 0.84 m 떨어진 긴 벽돌조 건물이다. 지도 약 172㎡, 대장 건축면적 166.56㎡이며 지하 1층을 포함한 연면적은 499.68㎡다. [집품의 해당 번지 거리뷰](https://zippoom.com/부동산/서울-마포구-망원동-무지개그린빌라/dgviv7)에서 붉은 벽돌, 흰색 가로 창틀과 창살, 배수관을 확인했다.
- **무지개그린빌라 B동**은 망원로4길에서 4.9 m 떨어진 망원동 405-48의 [망원로2길 57](https://www.dorojuso.com/view.asp?id=1144012300104050048027428)이다. 동일 필지에서 대장 1015127086 비동과 1015127085 씨동의 면적과 층수가 같다. 건물관리번호 끝자리 027428과 [거리뷰의 B 표기](https://cdn.zippoom.com/부동산/서울-마포구-망원동-무지개그린빌라/g3tqp0)를 대조하고 3.9 m 떨어진 [57-1 씨동](https://www.dorojuso.com/view.asp?id=1144012300104050048025101) 4453번을 제외했다. 지도 약 98㎡, 대장 건축면적 82.08㎡로 차이가 있어 원본 위치와 윤곽을 유지했다. 철근콘크리트 구조에 붉은 벽돌 외벽, 서로 폭이 다른 창과 밝은 테두리를 표현했다. 두 빌라의 대장 높이 0은 미상으로 처리했다. 지하 1층은 지상 층수에 더하지 않았다.
- **마포영화블렌하임**은 망원동 517, 월드컵로25길 26이다. 망원로11길에서 4.4 m, 월드컵로25길에서 8.5 m 떨어져 있다. 4000번과의 최소 거리는 8.5 m다. 지도 약 4,282㎡의 단일 윤곽이며 대장의 두 동 건축면적은 각각 1,750.41㎡와 1,655.38㎡다. 주차장으로 기록된 넓은 윤곽은 공통 저층부로 해석했다. [서쪽 10층](https://www.openstreetmap.org/way/664537331)은 101동, [중앙](https://www.openstreetmap.org/way/664537330) 및 [동쪽](https://www.openstreetmap.org/way/664537329) 13층은 102동으로 추정했다. [부분 윤곽](../scripts/blenheim-parts.json)을 저층부 안으로 잘랐다. [거리뷰](https://cdn.zippoom.com/부동산/서울-마포구-망원동-마포영화블렌하임/uh3x55)의 갈색 하부, 백색과 청회색이 교차하는 외벽, 돌출 발코니와 창 하부 난간을 반영했다. 공통부 7.6 m, 옥상 설비 및 저층과 상층의 접합부는 추정이다.

[OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 부분 도형은 ODbL을 따른다. 외부 사진은 시각 참고에만 사용했다. 창 간격과 개수, 보이지 않는 면, 색상과 야간 점등 패턴은 재구성했다.

### 같은 카메라의 전후와 야간

| 위치 | 변경 전 | 변경 후 | 야간 근접 |
|---|---|---|---|
| 장학관 | ![전](../research/evidence/local/hall-old.jpg) | ![후](../research/evidence/local/hall.jpg) | ![밤](../research/evidence/local/hall-night.jpg) |
| 빌라 두 동 | ![전](../research/evidence/local/villas-old.jpg) | ![후](../research/evidence/local/villas.jpg) | ![밤](../research/evidence/local/villas-night.jpg) |
| 블렌하임 | ![전](../research/evidence/local/mapo-old.jpg) | ![후](../research/evidence/local/mapo.jpg) | ![밤](../research/evidence/local/mapo-night.jpg) |

주간 근접 화면은 [장학관](../research/evidence/local/hall-front.jpg), [빌라 두 동](../research/evidence/local/villas-front.jpg), [블렌하임](../research/evidence/local/mapo-front.jpg)에서 볼 수 있다.

### 재검사 결과

- Shapely 2로 표제부 대조를 포함한 생성과 생략한 생성의 결과가 일치했다. 원본 행을 바꾸지 않고 저·중·상세 일반 건물 자료에서 제외했다. 각 행의 전용 모형 소유자는 한 개다.
- 네 곳의 기초 하단은 원본 외곽 꼭짓점의 지면보다 최소 2.02 m 아래다. 원거리 지붕 단순화 과정에서 두 빌라의 높이가 0.25 m 줄어드는 현상을 수정했다. LOD 1·1.5·2·3에서 각 모형의 최고점이 같고 네 곳 중 단계별 최대 삼각형은 210·1,084·5,594·8,474개다.
- 전역 지도에서 7,400·3,200·1,260 m 화면 폭과 요청한 상세 시점에서 각 대상이 한 번씩 나타났다. 주택과 상업·업무를 각각 숨겨 표시 대상을 확인했고, 지형을 끄면 네 곳이 모두 사라졌다. 망원 구역 지도는 상세 모형을 유지하며 확대·축소한다. 네 곳의 검색 이동과 14시·22시 화면을 확인했다.
- 전체 빌드와 테스트 225건 통과. 공개 자료에 없는 도면 치수, 지하층 내부, 모든 방향의 입면은 실측하지 않았다.

## 망원동 동교로1길 17·19·21·33

2026-12-14. [서울 전역에서 네 곳 보기](https://yoophi.github.io/seoul-tour/#v=-127.07774,16.54793,360.12577,-2.08462,0.38873,153.15694) · [망원 구역 동네 정보](https://yoophi.github.io/seoul-tour/atlas.html#c)

건물명과 사업장 주소를 구분했다. 19번은 시 자료에 대진판넬이라는 이름이 있고, 17번은 [대진판넬㈜ 사업장 주소](https://bizno.net/article/1058764896)다. 두 행 사이 최단거리는 약 22.7 m다. 사업자 자료만으로 건물의 현재 점유자나 소유자를 추정하지 않았다.

| 원본 행 · 서울시 OBJECTID | 주소 · 지번 | 윤곽 면적과 주변 기준 | 재구성한 모형 · 추정 최고점 |
|---|---|---|---|
| 4059 · 33877401 | [19번](https://findby.co.kr/details/04005-114404139108-st-652bec3d4e0223ae18fd2b75) · 224-2 | 56.8㎡, 강변북로 선형에서 9.0 m, 21번 남서쪽 | 골판 지붕, 셔터와 청백색 띠가 있는 자재동 3.8 m |
| 1431 · 33877400 | [17번](https://findby.co.kr/details/04005-114404139108-st-652bec614e0223ae18fd7a26) · 225-3 | 57.8㎡, 강변시티빌라 남서쪽 13.4 m | 두 모서리가 들어간 원본 형태의 낮은 적재대, 묶음 자재와 개방형 차양 3.2 m |
| 2761 · 33877402 | [21번](https://findby.co.kr/details/04005-114404139108-st-652bec4d4e0223ae18fd5322) · 225-2 | 41.0㎡, 한강그린빌아파트에서 14.6 m, 폭 3 m | 긴 기초에 청회색과 미색 가설동 두 칸 2.9 m. [엘엘샤시 주소 기록](https://www.smallcompany.co.kr/view/160025/)은 위치 확인에만 사용 |
| 1868 · 33877404 | [33번](https://www.easyzip.co.kr/?area=Seoul__Mapo-gu__Donggyo-ro_1-gil&keyword=&no=18&nowpage=1&option=e&ord=) · 225-1 | 33.5㎡, 삼성캐슬 남서쪽 14.5 m, 동교로1길 선형에서 6.5 m | 옹벽과 관목, 수관까지 6.4 m. 현존 건물의 유무는 미확정 |

### 자료가 뒷받침하는 범위

- [서울특별시 도시공간포털](https://urban.seoul.go.kr/view/map/main.html)에서 확보한 기존 도형과 지도 행의 교집합 면적을 합집합 면적으로 나눈 값은 99.8% 이상이다. 면적은 지도 윤곽에서 계산했으며 연면적이 아니다. 도로 거리는 도로 중심선까지, 건물 사이는 외곽선 간 최단거리다.
- 프로젝트가 확보한 [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)에서 일치하는 지번의 높이·층수를 확인하지 못했다. 대장 ID는 비워 두고 층수는 미상으로 유지했다. 기존 6.9 m는 두 층으로 가정한 6.86 m를 반올림한 값이다.
- [카카오맵 항공사진](https://map.kakao.com/?map_type=TYPE_SKYVIEW&urlX=478315&urlY=1125694&level=1)과 2026년 4월 [자재장 입구](https://map.kakao.com/?panoid=1208274395&pan=224&zoom=0&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=478368&urlY=1125699), [외부 간판](https://map.kakao.com/?panoid=1208274392&pan=224&zoom=0&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=478350&urlY=1125716), [21번 출입구](https://map.kakao.com/?panoid=1208274389&pan=225&zoom=0&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=478332&urlY=1125733), [북서쪽 옹벽](https://map.kakao.com/?panoid=1208274377&pan=221&zoom=0&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=478261&urlY=1125804)을 육안으로 대조했다. 항공 촬영일과 각 구조물의 정확한 경계는 확인하지 못했다. 금속 울타리와 적재물 뒤로 가려진 입면, 차양과 가설동 배치, 창호, 높이와 야간 조명은 추정이다. 33번은 [강변북로 반대편](https://map.kakao.com/?panoid=1212023450&pan=45&zoom=0&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=478156&urlY=1125734)에서도 수목이 우세해 녹지로 표현했다. 철거 여부를 판단하지 않았다. 사진과 간판 원본은 배포하지 않는다.

### 화면과 검사

| 변경 전 | 변경 후 | 반대편 야간 |
|---|---|---|
| ![기존 네 곳](../research/evidence/local/donggyo-before.jpg) | ![개선한 네 곳](../research/evidence/local/donggyo-day.jpg) | ![야간](../research/evidence/local/donggyo-night.jpg) |

네 행을 그대로 두고 각 행을 전용 모형 하나에 연결했다. 기타 건물 레이어와 걷기 충돌용 원본 윤곽은 유지한다. 표제부를 지정해 생성기를 두 번 실행했을 때 결과가 동일했다. 지형 꼭짓점 표본에서 기초 하단은 지면보다 최소 2.80 m 아래다. 전역 LOD 1·1.5·2·3에서 네 모형 중 최대 삼각형 수는 각각 190·1,378·1,746·2,922개다. 구역 지도에서는 확대해도 같은 상세 모형을 쓴다.

전체 빌드 및 테스트 233건 통과. 전역 지도에서 동일 카메라로 네 단계의 14시·22시 화면을 비교했다. 구역 지도에서 네 곳의 검색과 정보창, 확대·축소, 기타 건물과 지형 전환을 확인했다. 기존 일반 건물과의 중복은 저·중·상세 청크를 검사했다. 현장 실측과 건물 내부 검증은 하지 않았다.

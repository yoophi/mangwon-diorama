# 망원동 모형의 데이터와 한계

기준점은 북위 37.5552°, 동경 126.9035°다. 지역 평면좌표 x는 동쪽, z는 남쪽을 향한다. 경도 1도당 88,360 m, 위도 1도당 111,000 m로 환산했다. 한강까지 포함하기 위해 모형 중심을 역 서쪽에 두었다. 좌표와 높이는 미터 단위다. 경계 측량이나 층별 길 찾기에 사용할 수 없다.

## 지표와 건물

- [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html)의 건물 레이어 THEME_SHP_BLDG에서 수평 윤곽, 방향, 구조, 지상층수, 용도를 가져왔다. 범위 경계에 걸친 것은 잘랐다. 지하역 도형 4개와 지하 주차장 1개를 지상 건물에서 제외했다. public/map.json의 buildings는 외곽선, 지상층수, 구조, 대장 높이 또는 null, 주 용도, 확인된 건물 이름(선택) 순서다.
- [마포구 연속지적도](https://www.data.go.kr/data/15162460/fileData.do)에서 2026년 8월 28일 기준 지목과 필지선 8,224개 부분을 추렸다. public/parcels.json에는 지번과 소유 정보가 없다. EPSG 5174에서 위경도로 변환한 뒤 상점 지번과 대조했다. 건물 대표점 5,527개가 동일 지번 안에 놓였다. 경계에 걸린 건물은 실제로 여러 필지를 점할 수 있어 지적선으로 쪼개지 않았다. 도로 필지에 놓인 11개 대표점 등 불일치는 남아 있다.
- [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)의 주건축물에서 법정동·본번·부번으로 필지를 연결했다. 지상층, 사용연도(있을 때), 연면적 차이 0.15 ㎡ 미만을 대조했다. 양쪽에서 후보가 유일하고 층수 n에 대해 2.2n 이상 6n+2 이하인 대장 높이 3,178개를 자동 연결했다. 망원나들목 2건을 개별 대조해 총 3,180개다. 2,422개는 층당 3.18 m에 0.5 m를 더했다. 층수 미상 209개는 2층으로 가정했다. 지붕과 창호, 외장재, 옥상 설비는 시각화다.
- [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium 14레벨을 129 × 129로 다시 표본화했다. 표시 간격 15.625 m가 원자료의 측량 정밀도를 뜻하지 않는다. 등고선은 같은 높이장을 보간했다. [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9)는 누락 검토에만 쓰고 공개 산출물에 사진을 넣지 않았다.
- 서울 지도는 빌드할 때 [지형 보정](scripts/terrain.js)을 적용한다. 304개 구역을 연결하고 폭 17칸의 최소·최대 필터로 주변 지면을 추정한다. 추정 지면보다 14 m 이상 높은 시가지와 16 m 이상 높은 저지대 수변에서 건물 분포·수면·숲을 대조해 돌출 후보를 고른다. 저지대에서는 주변 지면보다 20 m 이상 높고 이웃과 15 m 넘게 차이 나는 칸도 검사한다. 한강 다리는 기존 상판 높이에 맞춰 밑의 지면만 낮춘다. 후보 주변은 지면과 부드럽게 연결하고 숲과 고지대에서는 보정을 줄인다. 일감호는 두 수면 폴리곤의 표고 중앙값을 반올림해 26 m로 맞춘다. 결과는 시각화를 위한 추정치이며 공학용 실측고로 사용할 수 없다. 원본 표고는 `public`에 유지하고 구역 지도와 서울 전경의 높이·음영, 전용 건물의 바닥 위치에 같은 보정값을 사용한다.
- 도로, 공원, 지하철, 수면과 토지 이용은 [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) 자료를 사용했다. OSM 파생 데이터는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공한다. 초기 비교에 사용한 [Overture](https://overturemaps.org/attribution/) 건물은 서울시 윤곽으로 교체했다. public/land.json은 토지 이용 다각형 112개와 미분류를 포함한 10색 범례다. 지적 경계 안의 건물 대표점과 지번이 같고 주용도 분류가 일치하는 대지 5,016개 부분을 보완했다. 주거 3,857개, 근린생활 1,156개, 판매시설 3개다. 기존 시설 경계가 있으면 그 색을 우선한다. 법정 용도지역과 다르다.

## 거리와 생활 정보

- [서울시 가로수 위치정보](https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do)에서 공분 17개를 빼고 2,405개 좌표와 수종을 public/trees.json에 담았다. 양버즘나무 932, 느티나무 598, 은행나무 373, 이팝나무 214, 벚나무류 155, 회화나무 92, 복자기 12, 기타 29개다. 수관과 단풍색은 수종을 구별하기 위한 표현이다. 별도의 공원·산림 수목은 개별 조사목이 아니다. 건물에 인접한 가로수의 수관은 건물과의 거리에 따라 축소했다. 7개는 위치 데이터와 라벨을 유지하고 3D 나무만 생략했다.
- [서울시 공중화장실](https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do) 34곳에는 민간 개방 시설도 포함된다. 나머지 편의점 29곳, 공공시설 4곳, 자전거 대여 지점 15곳, 망원역 출구 2곳은 OSM 지점이다. public/guide.json에는 각 지점의 출처가 있다.
- public/places.json의 14개 가게는 상호별 자료와 도로명주소, 지번 및 건물 외곽선을 대조했다. 입구나 점포가 있는 층을 특정하지 않는다. [망원동 빵집 투어](https://tea-book-writing.tistory.com/entry/망원동-망원동-빵집-투어-10곳｜웨이팅부터-방문-순서-추천-메뉴까지)와 개별 가게 자료를 대조해 다섯 곳을 골랐다. 코스는 제안 순서이며 순위나 도보 내비게이션이 아니다. 공원별 출처는 src/parks.js에 있다.
- public/walks.json은 보도, 보행자 도로, 산책로, 시장과 역 앞 보도, 도로 가장자리 경로다. 건물 윤곽에 0.52 m 여유를 두고 겹치는 구간을 제외했다. 보행자 밀도는 모형 연출이다.

## 차량 수

[서울 TOPIS 교통량 조사자료](https://topis.seoul.go.kr/refRoom/openRefRoom_2.do)의 2026년 11월 엑셀에서 같은 날짜·시각에 유입과 유출이 모두 양수인 두 값을 더하고 날짜별로 평균했다. public/flow.json의 rate는 자정부터 23시까지의 시간당 평균 통행 대수, samples는 표본 일수다. 네 지점의 모든 시간에 각각 30일의 값이 있다. 양화대교는 이 기준을 충족하지 않아 제외했다.

| 측정 지점 | 모형에 적용한 도로 |
|---|---|
| B-36 강변북로 난지한강공원 | 강변북로 |
| C-04 성산대교 | 선유로, 서부간선로, 성산대교 |
| C-02 월드컵대교 | 농수산시장로, 월드컵대교 |
| D-16 성산로 연희IC | 월드컵로를 포함한 나머지 차도 |

각 지점 시간 평균을 해당 지점의 최대 시간 평균으로 나눈다. 이 비율이 차량마다 고정한 0부터 1 사이 순번보다 크면 표시한다. 추적용 버스·택시는 유지한다. 센서 통과 대수와 화면에 동시에 보이는 차량 수는 단위가 다르다. 직접 관측점이 없는 구간은 시간 변화의 대리값이다. 속도, 신호 주기와 정체는 실측값이 아니다.

## 바탕 지도 재생성

Python 3, Pillow, NumPy를 설치한 뒤 프로젝트 루트에서 실행한다. 첫 번째는 기본 모형, 두 번째는 토지 이용도다.

```sh
python3 scripts/paint.py
python3 scripts/paint.py --land
```

서버에서 수시로 바뀌는 원본을 자동으로 내려받지 않는다. 2026년 11월 TOPIS 자료를 준비한 경우 openpyxl로 월간 통계를 다시 계산할 수 있다. 경로 재생성에는 Shapely 2가 필요하다.

```sh
python3 scripts/traffic.py traffic.xlsx
python3 scripts/walks.py
```

## 망원나들목 개별 검증

[서울 S-MAP](https://smap.seoul.go.kr/smap/)에서 망원나들목체육관을 검색하고 [서울시 체육시설 정보](https://sports.seoul.go.kr/main/facilities/facilities_view.do?ft_idx=1367), [마포구의회 자료](https://council.mapo.seoul.kr/record/appendixDownload.do?key=99a9679d6a26d7d7f4439fdc3e2879a8c26bc5b50725bcb2463af3b513ab44726bf9de66e46fff7f#page=1), 표제부, 연속지적도, 항공사진을 대조했다.

- 6,676 ㎡의 긴 주차장 윤곽은 지하 부분이다. 지상의 작은 건물 77 ㎡가 건축면적 76.66 ㎡인 주차장 건물과 대응해 3.8 m를 적용했다. 지하 윤곽은 public/deck.json으로 분리했다. 지표에는 테니스 코트 4면, 조명과 녹지를 그렸다. 포장색과 산책로의 굴곡은 근사치다.
- 지번이 달리 기록된 인접 도형은 연속지적도에서 같은 필지 안에 있다. 동교로1길 45 주소점과 765 ㎡ 윤곽, 대장 건축면적 758.5 ㎡, 연면적 약 996 ㎡를 대조해 체육관으로 연결했다. 서울시 체육시설 안내의 지상 2층과 건축물대장의 3층 기록은 차이가 있어 모형에서는 대장 수치와 10.5 m를 사용했다. S-MAP에 보이는 지붕 패널은 단순화했다.

## 재점검에서 바꾼 해석

월드컵로는 역 앞의 전용 시뮬레이션이 대체하는 구간만 일반 차량 경로에서 제외한다. 나머지 구간이 함께 빠지던 오류를 수정했다. 빵지도는 가게 데이터의 tourOrder를 따른다. 어글리베이커리·이웃집통통이·투떰즈업 출처는 재점검 시 자동 접속이 거절됐다. 모든 상점은 자료 수록 시점 기준이며 현재 운영을 보증하지 않는다.

## 서울 대학교 검색

[서울 소재 대학교 목록](https://yoophi.github.io/seoul-tour/#campuses)은 프로젝트에 등록된 56개교의 서울 캠퍼스 63곳을 보여 준다. 같은 학교라도 교정이 다르면 각각 선택할 수 있다. 이 수치는 지도 수록 범위이며 서울시 전체 고등교육기관을 집계한 통계와는 다르다.

[캠퍼스 모형 자료](https://github.com/yoophi/seoul-tour/blob/5d6f3b874fcd9002fba28eb64e2042ec9a8c35df/docs/CAMPUSES.md)의 이름과 부지 안 대표점을 사용했다. [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) 자료에서 파생한 위치와 범위는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 따른다. 대표점이 포함된 [서울시 자치구 경계](https://github.com/KnellBalm/kr-admin-geojson/blob/3a859f2a45be8acf8237d9eefd9565f99cc603da/sig.geojson)를 대조했다. 여러 구에 걸친 캠퍼스도 구 이름을 한 개만 표시한다.

[검색 자료](src/campus-directory.json)의 `center`는 망원 기준 동·남 방향 미터 좌표다. `extent`는 대표점 기준으로 경계 전체를 감싸는 폭과 깊이다. 목록을 갱신할 때는 저장소 루트에서 [추출 스크립트](scripts/campus-directory.js)에 [캠퍼스 JSON](https://github.com/yoophi/seoul-tour/blob/5d6f3b874fcd9002fba28eb64e2042ec9a8c35df/src/campuses.json)과 위 시군구 경계 파일을 전달한다.

```sh
node scripts/campus-directory.js /path/to/campuses.json /path/to/sig.geojson
node --test test/campus-search.test.js
```

## 공원과 광장 시설

[시설 23곳의 위치·제원과 한계](docs/PARK-FACILITIES.md)에서 서울시·국가유산청·운영기관의 자료와 © OpenStreetMap 기여자의 객체 번호를 확인할 수 있다. [시설 좌표](src/park-sites.js)의 OSM 파생 자료에는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 적용한다. [전용 모형](src/park-models.js)은 이 프로젝트에서 직접 제작했다.

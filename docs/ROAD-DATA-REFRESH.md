# 서울 가상 투어 도로 데이터 갱신 조사

2026-12-15 KST · 프로젝트 기준 `8e7e1f1f` · 조사 당시 기준이다. 이후 적용 구간과 미확보 자료는 [도로 갱신 적용 기록](ROAD-REFRESH-IMPLEMENTATION.md)에서 확인할 수 있다.

**먼저 OSM 원본 ID를 복원하고 선형 변경을 검토한다.** 차로 수와 진행 방향은 국토부 자료로 대조하고, 실제 노면 높이는 국토지리정보원 정밀도로지도에서 확보 가능한 구간부터 검증한다. 최신 도로망 파일을 받아도 비탈에 놓인 차도의 높이는 대부분 알 수 없다.

## 지금 저장하는 값

[서울 304개 구역](../src/regions.js)의 `public/map.json`과 구역별 JSON을 직접 집계했다. 망원 기준 동서 38 km, 남북 32 km의 표시 사각형으로 인접 지자체 일부가 포함된다. 독립 강남 지도는 중복되므로 제외했다.

- 도로 202,500행은 모두 좌표열, 폭, 이름, 일방통행 여부, 등급 5개 값으로 구성된다. 보도·계단·자전거길도 포함하며 구역 경계에서 분할된다. [경사 보정](../scripts/road-grade.js)의 폭·종류 기준을 적용하면 고가 분리 전 78,640행이고 그중 20,202행은 이름이 없다. 도로명으로만 연결하면 오매칭이 많아질 수 있다.
- [초기 구역](GEOGRAPHY.md)은 OSM API와 수동 경계 보정, [후기 확장](GEOGRAPHY6.md)은 12월 11일 한국 추출본을 사용했다. 하나의 원본 날짜가 모든 구역에 적용되지는 않는다. 도로 폭은 등급·차로 수 기반 추정이 포함된다. [고가·교량](CITY-MODELS.md)은 별도 모델이다.
- [차선](../src/tile-surfaces.js)은 폭에 따라 가공한다. [지형 보정](ROAD-GRADES.md)은 15.625 m 격자에서 계산한다. 이 구조에서 서로 다른 층의 높이는 단일 지형으로 표현하기 어렵다.

## 1. 최신 선형과 골목길

[Geofabrik 한국 자료](https://download.geofabrik.de/asia/south-korea.html)의 [12월 11일 PBF](https://download.geofabrik.de/asia/south-korea/south-korea-261211.osm.pbf)와 일치하는 로컬 파일을 확인했다. MD5는 `45ce055874c6e4d6ffa0b1536fbc355c`이며 헤더의 복제 번호는 4520이다. 여기에 [4521](https://download.geofabrik.de/asia/south-korea/updates/000/004/521.osc.gz), [4522](https://download.geofabrik.de/asia/south-korea/updates/000/004/522.osc.gz), [4523](https://download.geofabrik.de/asia/south-korea/updates/000/004/523.osc.gz)을 순서대로 적용했다. [마지막 상태](https://download.geofabrik.de/asia/south-korea/updates/000/004/523.state.txt)는 12월 14일 21시 21분 21초 UTC다. 최신 전체 PBF를 별도로 완주해 바이트 일치 여부까지 검증하지는 않았다.

[앱 좌표식](../src/geography.js)으로 환산한 표시 범위에 정점이 하나 이상 있는 차량 도로 way를 추렸다. highway가 motorway·trunk·primary·secondary·tertiary와 해당 link, residential·living_street·unclassified·service에 속하며 점이 두 개 이상이고 area=yes가 아닌 도형이다. 양 끝이 모두 범위 밖이고 내부 정점도 없는 통과 선형은 제외된다.

| 원본 기준 | 결과 | 해석 |
|---|---:|---|
| 12월 11일 → 14일 | 116,814 → 116,824 | ID 기준 집합 진입 11개, 이탈 1개 |
| 같은 ID에서 좌표열 변경 | 489 | 경부고속도로 63, 강변북로 44, 자유로 38, 한남대로 25, 영동대로 20 등 |
| 주요 속성 변경 | 7 | 이름 변경 4개, bridge 태그 제거 3개. 좌표열 변경과 2개 중복 |
| 차로 수 lanes | 11,156 | 9.55% |
| 폭 width | 282 | 0.24% |
| 경사 incline · 표고 ele | 154 · 16 | 각각 0.13%, 0.014%. 정점별 높이 확보율과 다르다 |

공통 ID의 좌표열은 순서를 포함해 대조했다. 속성은 highway, name, width, lanes 및 전후방 차로 수, layer, bridge, tunnel, oneway, maxspeed, incline, ele, sidewalk, surface, lit, turn:lanes, junction, access, service를 비교했다. 범위 안에서 잘라 이산 하우스도르프 거리로 비교하면 489개 중 459개가 2 m 이상이다. 각 선분을 4등분해 계산했다. [경부고속도로 660731154](https://www.openstreetmap.org/way/660731154/history)의 해당 길이는 약 568 m에서 261 m로 달라졌다. 구간 분할·병합, 방향 전환, 정점 편집이 섞이므로 변경 건수를 신설·이설 건수로 환산하지 않는다.

### 반포대교에서 바로 대조 가능한 사례

[선택 시점](https://yoophi.github.io/seoul-tour/#v=8050,18,4000,0.28,0.72,1460)에서 [x4z2](../public/tiles/x4z2.json)의 아래 행은 시작과 끝이 앱의 0.1 m 반올림 정밀도에서 최신 way와 일치한다. 네 행 모두 기존 이름은 녹사평대로, 최신 OSM 이름은 반포대교다. [교량 모형](../src/han-crossings.js)은 이미 반포대교로 따로 존재한다.

| roads 행 | OSM 원본 |
|---:|---|
| 498 | [1091571409](https://www.openstreetmap.org/way/1091571409/history) |
| 499 | [1091571410](https://www.openstreetmap.org/way/1091571410/history) |
| 536 | [1414486708](https://www.openstreetmap.org/way/1414486708/history) |
| 537 | [1414486709](https://www.openstreetmap.org/way/1414486709/history) |

도로명주소와 교량 시설명을 별도 속성으로 보관하고 검색 별칭으로 연결한다. OSM 이름 변경만으로 법정 도로명이 바뀌었다고 판단하지 않는다. [© OpenStreetMap 기여자 및 ODbL 조건](https://www.openstreetmap.org/copyright)에 따라 출처·이용 조건을 유지하고, 별도 조건의 타 자료를 합치기 전에 가공 DB 공개 가능 범위를 확인한다.

## 2. 차로·방향·회전 연결

[국가교통정보센터 표준노드링크](https://www.its.go.kr/opendata/opendataList?service=nodelink)의 [2026년 12월 1일 배포 ZIP](https://www.its.go.kr/opendata/nodelinkFileSDownload/DF_223/0)을 내려받아 SHP와 DBF를 확인했다. SHA-256은 `5f0e45c882af97536d5f3d2c3b3fc1bafa12922d0b86d5101bd2bbdd55111b3c`다. [변경 내역](https://www.its.go.kr/opendata/nodelinkFileSDownload/DF_223/1)에 서울을 명시한 행은 없었다.

- 전국 MOCT_LINK 1,583,274행, MOCT_NODE 1,196,087행, TURNINFO 44,108행, MULTILINK 19,597행이다. LINK_ID, F_NODE, T_NODE, LANES, ROAD_TYPE, ROAD_RANK, ROAD_NAME, MAX_SPD, LENGTH, UPDATEDATE 등을 확인했다. 링크 SHP 유형은 3인 2차원 PolyLine이다. 차량 제한 필드인 REST_H를 노면 높이로 사용하지 않는다.
- 동봉 PRJ의 중앙경선 127°, 가산동거 200,000 m, 가산북거 600,000 m를 적용했다. 표시 사각형의 위경도 변을 0.001° 이하로 나누고 PRJ로 변환해 교차하는 링크를 집계했다. 100,161개 모두 LANES 1~8, MAX_SPD 10~110 범위의 값이 있었다. UPDATEDATE 기준으로 2025년 98,210개, 2026년 453개다. 배포일과 개별 링크 갱신일이 다르다.
- 다음은 원본 도로명으로 분리한 결과다. 방향별 링크와 OSM way는 분할 기준이 달라 숫자의 비율을 매칭률로 사용할 수 없다.

| 이름 | OSM way | lanes 있음 | width 있음 | 국토부 링크 |
|---|---:|---:|---:|---:|
| 올림픽대로 | 90 | 90 | 0 | 487 |
| 양재대로 | 127 | 33 | 0 | 336 |
| 동부간선로 | 90 | 90 | 56 | 25 |
| 사평대로 | 39 | 3 | 0 | 80 |
| 영동대로 | 36 | 3 | 0 | 107 |
| 강변북로 | 194 | 159 | 24 | 436 |

국토부 자료에 ‘동부간선도로’ 205개가 따로 있다. 본선과 램프, 방향, 양 끝의 연결 관계, 평행한 구간의 겹침을 함께 검사한다. [센터 저작권보호 정책](https://www.its.go.kr/common/infoPolicyPage?service=copyrightPolicy)에 무단 복제·배포 제한이 있고 ZIP 자체에 대한 별도 개방허락은 확인하지 못했다. 우선 내부 대조용으로 사용하고 공개 가공물 수록 전 해당 조건을 확인한다.

## 3. 높이·실폭·시설물과 실시간 정보

| 자료 | 확인한 범위 | 적용할 때 주의할 점 |
|---|---|---|
| [국토지리정보원 정밀도로지도](https://www.data.go.kr/data/15059912/fileData.do) | 3차원 차로 중심선, 경계선, 정지선, 중앙분리대, 교량·터널·지하차도 등. 무료 SHP, 공공누리 제1유형, 수시 갱신. 목록 수정일 2025-06-23 | 서울 전 구간의 최신 측량일, 도엽별 제공 여부, 실제 Z 및 수직 기준은 미확인. 해당 도엽을 받아 확인한 뒤 입체도로별 높이 단면을 분리한다. |
| [행정안전부 주소기반산업지원서비스](https://business.juso.go.kr/jst/jstAddressCuration) | 도로명주소 전자지도의 도로구간·실폭도로, 시범 입체도로 전자지도 | 실폭 경계는 보도 등을 포함할 수 있어 차선 폭으로 바로 환산하지 않는다. 서울 파일의 기준일과 신청·재배포 조건은 미확인이다. |
| [서울시 횡단보도](https://data.seoul.go.kr/dataList/OA-15554/S/1/datasetView.do) | EPSG:5186, 가로·세로 길이, 위치, 유형, 교차로 코드. 표 갱신일 2026-12-01, 이용허락 제한 없음 | 첨부 위치 ZIP은 2021-08-09판이다. 최신 테이블과 첨부파일을 구분하고 위치·회전·중복을 점검한다. |
| [TOPIS 링크](https://data.seoul.go.kr/dataList/OA-13310/A/1/datasetView.do) · [정점](https://data.seoul.go.kr/dataList/OA-13311/A/1/datasetView.do) · [소통](https://data.seoul.go.kr/dataList/OA-13291/A/1/datasetView.do) | 12월 15일 기준 링크와 정점 API, 실시간 속도·여행시간. 이용허락 제한 없음 | LINK_ID별 VER_SEQ 순으로 연결한다. [서비스링크 보간점](https://data.seoul.go.kr/dataList/OA-15060/S/1/datasetView.do)과 [표준링크 매핑](https://data.seoul.go.kr/dataList/OA-15061/S/1/datasetView.do) XLSX는 2025-03-06판이므로 신규 ID 누락을 검사한다. |

TOPIS 공개 샘플 [분당수서로 1220003800](http://openapi.seoul.go.kr:8088/sample/xml/LinkInfo/1/5/1220003800/)의 [정점 5개](http://openapi.seoul.go.kr:8088/sample/xml/LinkVerInfo/1/5/1220003800)를 조회했다. 첫 번째와 다섯 번째를 EPSG:5181로 가정해 변환하면 x7z2의 분당수서로 중심선에서 각각 약 0.76 m, 0.27 m 떨어졌다. EPSG:5186으로 해석한 첫 점의 위도는 약 36.62°로 서울을 벗어난다. 두 점만으로 전체 좌표계를 확정하지 않는다. 해당 ID는 검사한 국토부 링크에서 직접 일치하지 않았다. 실시간 정보 도입 시 인증키는 공개 정적 번들에 넣지 않는다.

## 권장 적용 순서

1. **변경 목록부터 만든다.** OSM 복제 번호와 원본 way ID, 정점 순서, 분할 위치, 기존 구역·행을 별도 색인으로 보존한다. 경부고속도로·강변북로·반포대교를 먼저 검토하고 1대다 분할과 수동 수정은 자동 덮어쓰기에서 제외한다.
2. **차로가 빈 구간을 우선한다.** 영동대로·사평대로에서 방향별 국토부 링크를 대응시켜 차로 데이터를 검증한다. 출처, 기준일, 관측·추정 구분을 기록하고 모호하면 기존 폭을 유지한다.
3. **정밀도로지도 시범 구간을 정한다.** 양재대로 산지와 나란한 연결로, 올림픽대로·동부간선로의 지상·고가 접속부가 우선이다. Z 유효성, 수직 기준과 단위를 확인한 차도만 별도 노면으로 만든다. 미확보 구간은 현재의 완만화 처리를 유지한다.
4. **회귀 검사를 자동화한다.** 573개 경계에서 높이와 방향별 종점, 상세 조각 4,864개의 정합, 상판·하부도로 중복, 산책·자전거·차량과 간판 방향을 검사한다. `npm run build`, `npm test`, `node scripts/audit-road-grades.js` 결과를 [직전 지표](ROAD-GRADES.md)와 비교한다. 실시간 교통은 정적 도로망 배포와 주기를 분리한다.

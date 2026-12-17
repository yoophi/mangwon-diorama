# 서울 가상 투어 데이터 출처와 사용 범위

2026-12-18 정리 · [전체 지도 범위](../COVERAGE.md) · [망원 상세 지도](../DATA.md) · [지역별 가공 기준](REGIONAL.md)

서울 전역 지도는 2 km 정사각형 304개로 구성된다. 서울 경계 밖의 경기·인천 일부도 포함한다. 아래 날짜는 내려받은 자료의 판본 또는 수집일이다. 날짜가 없는 자료는 프로젝트 기록에서 판본을 확정할 수 없었다. 이번 정리는 보관 파일과 저장소의 제작 기록을 기준으로 했다.

## 도로를 구성할 때 함께 사용한 자료

**기존 지도**는 OpenStreetMap 도로를 기반으로 한다. **국토지리정보원 도로**는 로컬에서 검증한 별도 레이어다. 도로 위치·폭·차로 수는 국토지리정보원에서 가져오고 시설물과 교통 링크만 아래 자료로 연결했다. 이 문서의 로컬 집계는 배포 상태를 의미하지 않는다.

| 자료와 제공처 | 보관 자료와 기준 | 사용한 내용 |
| --- | --- | --- |
| 국토지리정보원 [국토정보플랫폼](https://map.ngii.go.kr/) 연속수치지형도 도로중심선 | 1:5,000 `N3L_A0020000`, ZIP 001–008, `연속수치지형도_데이터_설명서.pdf` 13–15쪽 | EPSG:5179의 2차원 선형과 UFID, 도로폭 RVWD, 차로 수 RDLN, 일방통행 ONSD, 포장 PVQT, 분리대 유무 DVYN. 001과 008이 지도 범위에 걸친다. 측량일은 확인하지 못했다. |
| 서울시 [횡단보도 OA-15554](https://data.seoul.go.kr/dataList/OA-15554/S/1/datasetView.do) | 2021-08-09 첨부 자료 `A004_A`, EPSG:5186 | 기록 당시의 횡단보도 면 윤곽과 관리번호를 사용했다. 기존 지도에서는 일부 폭을 보정했다. 새 레이어에서는 면 중심과 가로·세로 범위를 새 도로의 접선과 수직 방향에 맞췄다. |
| 서울시 [교통안전시설물 부착대](https://data.seoul.go.kr/dataList/OA-15554/S/1/datasetView.do) | 같은 ZIP 안의 `A057_L`과 교통안전시설물 정의서 `A057_P`, EPSG:5186 | 부착 위치·신호등 종류와 지주관리번호 A062_MGRNU를 이용했다. 같은 지주에 달린 부착대를 묶고 도로 가장자리와 대조했다. 신호 주기·점등 상태와 모형 높이는 실측하지 않았다. |
| 국토교통부 국가교통정보센터 [표준노드링크](https://www.its.go.kr/opendata/opendataList?service=nodelink) | 2026-12-01판 `MOCT_NODE`, `MOCT_LINK`, 첨부 PRJ | 시작·끝 노드와 링크 방향, 도로명, 차로 수를 대조했다. 양방향 합계가 새 중심선과 일치하면 차로 배분의 근거로 사용한다. 불일치해도 원본 차로 수를 덮어쓰지 않는다. 원본 링크와 대응표는 로컬 검토용이다. |
| 서울시 [서비스링크 보간점 OA-15060](https://data.seoul.go.kr/dataList/OA-15060/S/1/datasetView.do) | 2025년판 `vertex.xlsx`, EPSG:5181 | LINK_ID별로 VER_SEQ 순서에 맞춰 보간점을 연결하고 중심선의 양방향 링크 후보를 찾았다. 링크는 도로 위치를 대체하지 않는다. |
| 서울시 [TOPIS 교통량 조사자료](https://topis.seoul.go.kr/refRoom/openRefRoom_2.do) 및 [도로 소통 정보 OA-13291](https://data.seoul.go.kr/dataList/OA-13291/A/1/datasetView.do) | 2026년 11월 시간별 교통량 및 소통 API 표본 | 기존 지도에서 관측 지점별 시간대 패턴을 차량 모형에 적용했다. 소통 API는 별도 수집기에서 표본을 검증했다. 새 레이어의 링크 수는 실시간 속도 수신 건수가 아니다. |
| [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) · [Geofabrik 한국 추출본](https://download.geofabrik.de/asia/south-korea.html) | 기존 도로 갱신본 복제 번호 4523, 2026-12-14 UTC | 기존 도로와 보행로, 터널·고가 구분, 횡단보도·신호 노드, 방호울타리의 출처다. 새 레이어에는 기존 도로의 선형·시설 행 번호·입체 구조를 이식하지 않았다. |

### 로컬에서 대조한 결과

- **공간 범위**는 304개 구역에서 중복을 제거한 중심선 750,926건이다. 프로젝트 서울 경계와 교차하는 548,513건 중 547,672건은 001, 841건은 008에서 나왔다. 서울 부분을 잘라 계산한 모형 길이는 약 9,908 km다. 경계에 걸친 197개 구역 중 세 곳의 서울 쪽 작은 조각에는 중심선이 없다.
- **횡단보도**는 원본 37,324건 중 상태·고가 코드와 도형을 검사한 36,664건을 대조했다. 위치와 폭이 맞는 20,787건 중 2.5 m 이내 중복을 제외하고 20,777곳을 배치했다. 서울시 표의 갱신일과 위치 파일의 제작일은 다르다.
- **신호등**은 부착대 47,781건에서 좌표와 지주번호를 확인할 수 있는 지주 26,688개를 선별했다. 도로에 맞춘 지주 11,433개 중 같은 위치를 합쳐 11,432곳을 표시했다. 지주 수와 신호등 개수는 다르다.
- **교통 링크**는 길이 12 m 이상인 도로의 15%, 50%, 85% 지점에서 거리와 방향을 비교하고 가까운 후보가 여럿이면 제외했다. TOPIS 링크 4,923개가 중심선 23,365건에, 국토부 링크 45,130개가 54,513건에 연결됐다. 국토부 대조 결과 22,185건은 차로 수가 일치했고 11,933건은 달랐다. 20,395건은 방향이 맞지 않거나 한쪽 자료가 부족했다.
- **표현 한계**가 있다. 국토지리정보원 자료에서 RDNM은 서울 범위 전체가 비어 있으며 RDDV는 533,288건이 미분류다. 국토부 링크에서 대조한 이름은 후보로만 표시한다. 분리대 유무는 위치나 재질까지 보장하지 않는다. [정밀도로지도](https://www.data.go.kr/data/15059912/fileData.do)의 실측 Z 도엽은 입력에 포함되지 않았다. 새 레이어의 교차부 상하 관계, 고가·지하 구조, 차량 이동은 확정하지 않았다.

관련 기록은 [기존 도로 갱신 이력](ROAD-REFRESH-IMPLEMENTATION.md), [원자료와 이용 조건](ROAD-DATA-REFRESH.md), [경사 보정](ROAD-GRADES.md)에서 확인할 수 있다. 기존 자료와 새 자료의 기준일과 도로 분할 방식이 달라 두 지도의 개수 차이를 시설의 신설·철거 건수로 해석할 수 없다.

## 지형과 건물

| 지도 항목 | 출처 | 적용 범위와 한계 |
| --- | --- | --- |
| 서울 경계와 2 km 격자 | [시도 경계 GeoJSON](https://github.com/KnellBalm/kr-admin-geojson/blob/main/ctprvn.geojson) | 서울 외곽을 망원 기준 동·남 방향 미터 좌표로 변환하고 반올림해 `scripts/seoul-ring.json`으로 저장했다. 행정구역과 지도 격자는 다르다. |
| 지표 높이·등고선 | [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium 14레벨 | 공통 격자에 보간한 뒤 건물 돌출과 수변 이상치를 완화했다. 표본 간격은 측량 정밀도를 나타내지 않는다. [지형 기록](GEOGRAPHY12.md) |
| 수면·녹지·토지 이용·명소 | [Geofabrik](https://download.geofabrik.de/asia/south-korea.html) OSM 한국 자료 | 2026-12-11 추출본을 바탕으로 지표와 지점 정보를 구성했다. 한강의 물결과 계절 효과는 모형 연출이다. [한강 표현](HAN-RIVER.md) |
| 외곽선·층수·구조·용도 | [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) `THEME_SHP_BLDG` | 지도 건물 윤곽의 기본 자료다. 구역 경계에서 잘린 조각은 같은 건물에 속할 수 있다. [건물 전수 집계](BUILDINGS-ALL.md) |
| 높이와 주소 대조 | [서울시 건축물대장 표제부 OA-22424](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do), [전국 법정동](https://www.data.go.kr/data/15063424/fileData.do), [마포구 연속지적도](https://www.data.go.kr/data/15162460/fileData.do) | 필지·층수·연면적 등을 대조했다. 마포구 지적도는 망원 일대에 사용했다. 대장과 연결되지 않은 건물에는 추정 높이가 섞여 있다. [주거](APARTMENTS.md) · [상업](COMMERCIAL.md) |
| 서울 밖 건물 보완 | [OpenStreetMap](https://www.openstreetmap.org/copyright), [Overture Maps](https://overturemaps.org/attribution/), [Shi 등 동아시아 건물 자료](https://doi.org/10.5281/zenodo.8174931) | 서울시 외곽선이 없는 지역의 누락분을 보완하고 중복을 제거했다. [구역별 집계](BUILDINGS12.md) |
| 외관·지붕·운동장·식재 | [스마트서울맵](https://map.seoul.go.kr/smgis2/seoulMap), [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), 개별 시설의 공식 안내와 사진 | 학교·공원·대학교에서 항공사진으로 지붕색, 공터와 수목 분포를 확인했다. 개별 수목 위치와 입면 세부에는 추정이 들어간다. [캠퍼스](CAMPUS-AERIAL.md) · [랜드마크](LANDMARKS.md) · [건물별 근거](LOCAL-BUILDINGS.md) |

## 생활시설과 녹지

| 지도 항목 | 출처 | 적용 범위와 세부 기록 |
| --- | --- | --- |
| 가로수와 보호수 | [서울시 가로수 OA-23040](https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do), [전국보호수표준데이터](https://www.data.go.kr/data/15013194/standard.do), [행정안전부 지방행정데이터](https://file.localdata.go.kr/file/protected_tree_info/info) | 가로수의 수종·좌표, 보호수의 수령·둘레·높이를 반영했다. 일반 숲의 모든 나무가 조사목은 아니다. [보호수](PROTECTED-TREES.md) |
| 공원·광장·장미 | [서울시 광화문광장](https://uri.seoul.go.kr/ghm/facility/list.do?codeId=CODE_01&mid=1011&siteGrpKey=ghm&siteId=ghm), [올림픽공원 안내도](https://www.ksponco.or.kr/olympicpark/map?mid=a20102000000), [문화공공데이터광장 357번](https://www.culture.go.kr/data/openapi/openapiView.do?id=357&category=D&gubun=A) | 안내도와 시설 제원, 장미 품종 목록을 구분했다. [공원 시설](PARK-FACILITIES.md) · [장미](OLYMPIC-FLORA.md) · [항공 대조](OLYMPIC-AERIAL.md) |
| 학교와 대학교 | [한국교육시설안전원 전국초중등학교위치표준데이터](https://www.data.go.kr/data/15021148/standard.do), [OSM](https://www.openstreetmap.org/copyright), 각 대학 안내도 | 2026-10-01 기준 초중등학교 위치를 지도 범위로 잘랐다. 캠퍼스는 별도로 경계와 건물을 확인했다. [학교](SCHOOLS.md) · [대학교](CAMPUSES.md) |
| 구청·경찰서·파출소·주민센터 | 자치구별 청사 자료, 경찰청 [경찰서](https://www.data.go.kr/data/15124966/fileData.do) 및 [지구대·파출소](https://www.data.go.kr/data/15077036/fileData.do), 행정안전부 [읍면동 하부행정기관](https://www.data.go.kr/data/15059715/fileData.do) | 명칭과 주소를 건물에 연결했다. 복합청사나 위치가 불확실한 곳은 지점으로 남겼다. [구청](BOROUGH-HALLS.md) · [경찰·주민센터](CIVIC.md) |
| 소방서와 119안전센터 | 서울시 [소방시설 위치 OA-21072](https://data.seoul.go.kr/dataList/OA-21072/S/1/datasetView.do), [119안전센터 OA-22887](https://data.seoul.go.kr/dataList/OA-22887/S/1/datasetView.do), [경기도소방재난본부](https://119.gg.go.kr/main/prog/mfs/myFireStation.do?menuId=main_007_005) | 본서와 센터를 구분했다. 서울 밖은 교차 확인한 시설만 반영했다. [소방서](FIRE-STATIONS.md) |
| 점포·간판과 생활 안내 | [소상공인시장진흥공단 상가정보](https://www.data.go.kr/data/15083033/fileData.do), [서울시 공중화장실 OA-22586](https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do), OSM 지점 | 2026년 9월 서울·경기·인천 상가 자료로 점포와 건물을 대조했다. 간판 위치·방향은 추정이다. [간판](STORE-SIGNS.md) · [지역 안내](REGIONAL.md) |

## 교통과 관광 경로

| 지도 항목 | 출처 | 적용 범위와 세부 기록 |
| --- | --- | --- |
| 지하철 | 서울시 TAIMS [역 좌표정보](https://t-data.seoul.go.kr/dataprovide/trafficdataviewfile.do?data_id=36), [서울교통공사 표정속도](https://data.seoul.go.kr/dataList/OA-22492/F/1/datasetView.do), [출입구 캐노피](https://data.seoul.go.kr/dataList/OA-22449/F/1/datasetView.do), OSM 선로 | 역 위치·환승·선로·출입구를 구분했다. 재생 시간에는 평균 속도와 추정 정차 시간이 포함된다. [노선과 이동](SUBWAY.md) · [출입구와 교량](CITY-MODELS.md) |
| 한강 교량·고가도로 | 서울시 [한강상 교량 현황](https://news.seoul.go.kr/safe/archives/29950), 국토교통부·한국건설기술연구원 [교량조서](https://bti.kict.re.kr/bti/publicMain/main.do), OSM 교량 선형과 고가 표기 | 2025년 말 서울시 교량 32개 중 지도에 걸친 29개에 길이·폭·차로·경간 수를 반영했다. 교각 위치·상판 높이에는 추정값이 있다. [기존 입체도로 모형](CITY-MODELS.md) |
| 자전거도로 | [서울시 자전거길 안내지도](https://news.seoul.go.kr/traffic/archives/516327), [교량 안내](https://news.seoul.go.kr/traffic/archives/507091), OSM 자전거 노선 | 안내도와 노선 관계를 대조한 별도 레이어다. [자전거길](BIKE-ROADS.md) |
| 추천 산책 | 서울시 [서울, 테마산책길](https://gil.seoul.go.kr/trail/list.do?key=2406040004), [서울도보해설관광](https://korean.visitseoul.net/walking-tour?curPage=1) | 주제와 방문 지점을 참고해 지도에 맞는 경로를 구성했다. [코스 선정](SEOUL-WALKS.md) · [재생 구간 검토](WALK-REVIEW.md) |
| 한강버스·유람선 | [서울시 선착장 지도](https://hangang.seoul.go.kr/www/facility/map.tab?opt3=HG_BUS), [한강버스 제원](https://www.hgbus.co.kr/itc/company/specifications?menuId=21), [이크루즈 운항코스](https://www.elandcruise.com/Information/Course.aspx) | 선착장과 회항지를 참고해 모형 경로를 구성했다. 실제 운항 궤적과 다를 수 있다. [수상 경로](HANGANG.md) · [선상 시설](RIVER-DINING.md) |
| 전망 체험 | [서울달 공식 안내](https://seouldal.or.kr/#about), 각 전망시설 운영기관 자료 | 공개 높이와 위치를 카메라 시점에 반영했다. [서울달](SEOULDAL.md) · [전망대](TOWER-VIEWS.md) |

## 자료를 갱신할 때

1. 내려받은 날짜, 원본 기준일, 좌표계, 관리번호와 이용 조건을 함께 기록한다. 자료명과 서비스명만 같은 경우에도 첨부파일의 판본을 다시 확인한다.
2. 도로가 바뀌면 기존 행 번호를 재사용하지 않고 원본 식별자와 선형을 대조한다. 경계에 걸친 시설은 관리번호로 중복을 검사한다. 자료에 없는 높이와 방향은 추정으로 표시한다.
3. OSM 파생 자료에는 [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)와 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 표시한다. 다른 제공기관의 원본 파일·사진·링크 대응표를 공개하려면 자료별 이용 조건을 확인한다. 이 문서에는 원본 압축파일, 항공사진 및 인증 정보를 포함하지 않았다.

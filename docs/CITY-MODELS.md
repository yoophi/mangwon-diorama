# 서울 시설 전용 모형

[서울 3D 지도](https://yoophi.github.io/seoul-tour/metro.html)에서 이름을 검색한다. 실측에 해당하는 원자료는 등록 높이·층수·수평 윤곽과 공표된 시설 제원이다. 부지 안 동 배치와 지붕 곡률, 파사드, 창 간격, 장식, 지반 보정 등은 지도용 재구성이다. 현장 측량이나 준공 도면 수준의 정밀도를 제공하지 않는다.

## 사옥

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 건물 레이어에서 가져온 기존 지도 도형을 회전 경계 사각형과 대조했다. [시설별 위치와 치수](../src/city-sites.js)의 x, z는 망원 기준 동·남 방향 m, ground는 격자에서 정한 기준 고도, w·d는 모형 외접 크기, height는 모형 높이, angle은 동쪽부터 시계 방향 각도다. [원본 처리](../DATA.md)와 [외곽 구역 자료](REGIONAL.md)를 함께 참고한다.

| 대상 | 적용한 근거 | 모형 해석 |
|---|---|---|
| [삼성타운](https://yoophi.github.io/seoul-tour/metro.html#v=10858,107,6513,1,0.55,536) | x5z3의 727·1535·361행. A 34층 149.82m, B 32층 150m, C 44층 199.28m | [KPF 설계 설명](https://www.kpf.com/project/samsung-seocho)을 참고해 동별 저층부, 매스 분절, 금속 테두리와 유리 패널을 구성. 별도 강남 지도에서는 4228·1254·1253행을 대체 |
| [JYP 센터](https://yoophi.github.io/seoul-tour/metro.html#v=19934,43,3456,0.5,0.55,128) | [JYP 공식 주소](https://www.jype.com/JYP/Contact) 강동대로 205. x10z2의 1062행과 OSM 사옥 윤곽·10층 태그 대조 | 개별 동에 맞춰 폭 19m, 깊이 29m. 높이 39m 추정. 인접 윤선생빌딩의 43.75m를 사용하지 않음 |
| [YG 신·구사옥](https://yoophi.github.io/seoul-tour/metro.html#v=388,36,702,0.27,0.53,170) | 망원 map 건물 4251·3363행. OSM 신관 9층 45m, 구관 7층 | [UNStudio 설계](https://www.unstudio.com/projects/further/headquarters-yg-entertainment/)와 [YG 소개](https://yg-life.com/archives/183564?lang=ko)를 바탕으로 신관의 굽은 외피와 구관의 대각재 구성. 구관 높이 29m 추정 |

## 올림픽공원

[공원 안내도와 시설표](https://www.ksponco.or.kr/olympicpark/map?mid=a20102000000), [한성백제박물관 시설현황](https://baekjemuseum.seoul.go.kr/contents.jsp?mpid=SBM0706000000), [스포츠박물관 건립 자료](https://sportsmuseum.kspo.or.kr/front/notice/pressView.do?tbbsMngIdx=319)를 기존 송파구 건물 윤곽, [OpenStreetMap](https://www.openstreetmap.org/copyright) 지점과 대조했다. 원본에서 여러 경기장에 공통으로 들어간 18층 값은 사용하지 않았다.

- [경기장과 공연장](https://yoophi.github.io/seoul-tour/metro.html#v=19666,41,4204,0.2,0.98,1580)에서 수영장 12,742㎡, KSPO DOME 14,016㎡, 핸드볼경기장 9,077.99㎡를 원형으로 환산한 지름은 약 127m, 134m, 108m다. 구조별로 지붕과 외벽의 반경을 분리했다. 벨로드롬과 테니스장은 공식 건축면적 7,755㎡와 5,234㎡에 경기장 중앙 공지가 포함되지 않는다고 보고 외곽선과 관람석을 따로 만들었다.
- 실내테니스장, 올림픽홀, 우리금융아트홀, K-아트홀, 스포츠비즈홀·지샘터도서관, 한국스포츠과학원, 국민체력센터 및 만남의광장 일대를 함께 구성했다. 한 건물 안 시설은 검색 별칭으로 통합했다.
- [서쪽 문화시설](https://yoophi.github.io/seoul-tour/metro.html#v=18984,41,4053,-0.45,0.8,1620)에는 세계평화의문, 올림픽회관·기념관 복합동, 파크텔, 소마미술관, 한성백제박물관, 체력인증센터 및 안내시설이 있다. 몽촌토성 일대에 서울백제어린이박물관, 서울역사편찬원, 백제집자리전시관을 배치했다. 소규모 매점, 화장실과 옥외 작품은 개별 재현 범위에서 제외했다.
- 파크텔과 회관의 68m·70m는 OSM 표기값이다. 나머지 공원 시설의 지상 높이는 추정치다. 원본 건물이 없는 문화센터 일대와 토성 내 시설 3곳은 지도상 지점과 안내도 배치로 보완했으며, 특히 편찬원 위치는 근사값이다. 공사 중인 부분과 시설별 내부 구조는 표현하지 않는다.

## 적용 방식

원본 배열을 유지하고 생성 시 일반 건물에서 교체 행만 제외한다. [공통 모형](../src/city-models.js)은 원경·중간·근경·상세에서 동일한 기준점을 사용하고 근경부터 리브, 창살, 관람석과 코트 선을 추가한다. 자료 변경 시 빌드 후 landmark 테스트로 누락·중복, 높이, 유효 삼각형과 단계별 예산을 검사한다.

## 지하철 출입구

서울 전체 지도에서 ‘망원역 2번 출구’, ‘강남역 1번 출구’처럼 역명과 번호로 검색한다. 지형과 도로 레이어를 함께 켜고 거리를 확대하면 계단, 난간, 번호판과 캐노피가 보인다. 도로만 켠 평면 보기에서는 입체 시설을 숨긴다.

- 서울교통공사 [외부출입구 캐노피 설치정보](https://data.seoul.go.kr/dataList/OA-22449/F/1/datasetView.do) 2025-08-05판 1,445건과 [서울시 TAIMS 역 기준점](SUBWAY.md), [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 출입구 점을 대조했다. 지도 안 위치 2,110개 중 역과 번호를 확인하거나 근처 역으로 연결한 2,082개를 검색할 수 있다.
- 역명·호선·번호가 일치하고 출입구가 하나인 1,378곳에 공사 기록을 연결했다. 폭이 있는 1,348곳은 m 단위 그대로, 나머지는 기본 3.2m를 사용한다. 미설치 334곳과 자료 미연결 지점에 지붕을 임의로 씌우지 않는다. 계단 방향은 인접 계단선, 그다음 인접 도로 접선을 사용했다. 계단 길이, 차양 높이·색·곡률, 역명 없는 지점의 귀속은 근사치다. 지하 구조나 실제 보행 안내를 제공하지 않는다.
- [출입구 배열](../src/exit-data.json)은 순서대로 x, z, 방향(도), 번호, 폭(0은 미상), 지붕 구분, 역 식별자, 대조한 호선이다. OSM에서 파생된 좌표 자료는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공한다. 일반 빌드에는 원본 자료가 필요 없다.
- 재생성은 저장소 루트에서 `uv run --no-project --with osmium --with shapely python scripts/exits.py seoul.osm.pbf canopy.csv`로 한다. 입력 SHA-256은 서울 발췌본 `36d85802f07ac22c974a4e1676fe67440f137e18eb451f2a26bc0ccc32cf7394`, 서울교통공사 CSV `52058af19bdd4e7f2c13e979ba19b7dcfd31adfeb3af675b29a74991328c8ae2`다.

## 한강 교량

서울시 [한강상 교량 현황](https://news.seoul.go.kr/safe/archives/29950)의 [2025년 말 통계표](https://news.seoul.go.kr/safe/files/2014/11/6a6beba45ccf12.95696655.hwpx) 32개 중 현재 지도에 들어오는 29개를 구현했다. 팔당대교·미사대교·일산대교는 지도 밖이다. 상·하행, 구·신교 및 반포대교와 잠수교는 각각 한 지점으로 묶었다. 기존 반포 분수 지점을 교체해 건축물과 교량을 합한 랜드마크가 119개가 됐다. 이후 [건축 투어 100곳](TOUR100.md)을 추가해 총 219개를 제공한다.

[교량별 제원과 중심선](../src/han-crossings.js)은 서울시의 연장·폭·최대경간장·차로 수와 [국토교통부·한국건설기술연구원 교량조서](https://bti.kict.re.kr/bti/publicMain/main.do)의 경간 수를 참고했다. 지도에 맞춘 도로·철도 중심선은 [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 교량 윤곽과 선형을 단순화했다. 접속도로와 섬을 포함하는 화면상의 길이는 본교의 공표 연장과 다르다. 여러 상판은 폭을 합치고 폭이 달라지는 구간은 대표 폭을 썼다. 교각 위치와 수면 위 높이, 케이블 수, 색상, 일부 주탑 높이는 근사치다.

| 지도에서 보기 | 반영한 특징 |
|---|---|
| [한강대교](https://yoophi.github.io/seoul-tour/metro.html#v=4755,20,4412,-1.99,0.36,580) | 노들섬 남쪽의 반복 아치와 행어, 구·신교 합산 8차로. 한강철교는 별도 트러스와 선로로 표현 |
| [월드컵대교](https://yoophi.github.io/seoul-tour/metro.html#v=-1610,53,-111,-2,0.38,840) | [서울시 소개](https://mediahub.seoul.go.kr/archives/2002596)의 높이 100m와 78도 기울기를 주탑에 적용 |
| [반포대교](https://yoophi.github.io/seoul-tour/metro.html#v=8170,18,4420,-1.2,0.36,475) | 분수와 하부 795m × 18m 잠수교를 별도로 구성. [청담대교](https://news.seoul.go.kr/safe/archives/744)에는 하부 철도를 설치 |
| [잠실철교](https://yoophi.github.io/seoul-tour/metro.html#v=17265,18,2960,-1.1,0.47,220) | [서울미래유산](https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=309)의 복선 9.2m, 양측 각각 4.4m. 신천동 방향은 자전거도로로 표현 |
| [고덕토평대교](https://yoophi.github.io/seoul-tour/metro.html#v=21590,48,-1930,-0.73,0.45,2130) | [시공사 설명](https://newsroom.hdec.kr/kr/newsroom/news_view.aspx?NewsListType=inter_list&NewsSeq=1210&NewsType=JOURNAL)과 대조해 두 주탑 사이 540m 적용 |

## 고가도로와 일반 도로교

[내부순환로](https://yoophi.github.io/seoul-tour/metro.html#v=2880,50,-3235,0.4,0.44,380) 등 주요 도로의 입체 구간을 표시한다. 지도 경계 안의 OSM 도로 가운데 교량 또는 고가 표기가 있는 간선·연결로를 선별했다. 한강 교량과 중복되는 축, 짧은 일반 교량, [철거된 서소문고가](https://news.seoul.go.kr/safe/archives/516664)는 제외했다. 방향과 진출입로별로 나뉜 **1,668개 선형 구간**에는 서울 밖 일부와 일반 도로교가 포함된다. [서울시의 고가차도 시설물 집계](https://news.seoul.go.kr/safe/archives/45739)와 단위가 다르다.

- [도로 교량 및 터널 현황정보시스템](https://bti.kict.re.kr/bti/publicMain/main.do) → 자료실 → 다운로드 → 2026 도로 교량 및 터널 현황조서(Excel)의 `2025_교량` 시트를 사용했다. 위치·시설명·연장을 대조한 28개 시설 50구간은 시설물번호로 총폭을 연결하고, 양방향을 분리해 그린 경우 총폭을 두 축에 배분했다. 예를 들어 탄천2고가교(110440)의 26.6m는 축마다 13.3m로 반영했다. 교각 간격은 등록 연장과 경간 수로 구한 평균을 참고했다.
- 15구간은 OSM 폭을 썼다. 나머지 1,603구간은 차로당 3.25m와 양측 여유 폭 합계 1.4m로 추정했다. 차로 수가 비어 있으면 도로 등급과 일방통행 여부로 추정했다. 높이는 지형과 입체 교차 단계당 6.1m를 바탕으로 연결부를 보간했다. 실제 구조물의 높이나 통행 가능 높이와 차이가 있다.
- [입체 도로 처리](../src/elevated.js)는 도로 위치와 방향이 일치하는 부분에서 바닥의 중복 도로를 지우고 차량을 상판 높이에 맞춘다. 교차하는 하부 도로를 유지한다. 평면 보기에서는 원본 도로망을 사용한다. 걷기와 GPS는 지형 기준이며 복층 도로의 실제 주행 경로를 판정하지 않는다.
- [생성 자료](../src/elevated-data.json)는 명칭, 적용 폭(0은 추정 대상), 차로 수, 높이 단계, 지도상의 x·y·z 좌표열 순이다. 조서와 연결된 구간에는 시설물번호와 평균 경간을 덧붙인다. OSM 파생 좌표와 선형은 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공한다.
- 재생성은 출입구와 같은 PBF 및 시설물번호가 있는 현황조서(SHA-256 `077ebf5406e273da731f0445ecdb6d7f2c085edbdeb31ea2288ebee692e93405`)로 `uv run --no-project --with osmium --with shapely --with xlrd python scripts/viaducts.py seoul.osm.pbf 2026_도로_교량_및_터널현황조서.xls`를 실행한다. 원본 교체 시 [대조 목록](../scripts/viaducts.py)과 [교량 검증](../test/bridges.test.js)을 함께 확인한다.

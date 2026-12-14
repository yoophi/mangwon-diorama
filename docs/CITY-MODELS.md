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

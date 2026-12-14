# 서울 3D 지하철

[서울 3D 지도](https://yoophi.github.io/mangwon-diorama/metro.html)에서 줌 3부터 역명과 호선 배지를 표시한다. 검색창에 망원역, 신촌역, 6호선 등을 입력하면 해당 역으로 이동할 수 있다. 지역명과 역명이 비슷한 경우 검색 결과에서 색상 배지가 붙은 항목을 선택한다.

## 자료와 적용 범위

- 서울특별시 교통정책지원시스템(TAIMS) [지하철역 좌표정보](https://t-data.seoul.go.kr/dataprovide/trafficdataviewfile.do?data_id=36), 저작권자표시(BY), 2026-12-13 수집. CSV의 경위도를 망원 기준 미터 좌표로 변환하고 역명과 환승 정보를 가공했다.
- [서울시 수도권 전철 노선도](https://english.seoul.go.kr/wp-content/uploads/2025/09/route-map.pdf)와 [기후동행카드 이용 범위도](https://japanese.seoul.go.kr/wp-content/uploads/2025/08/cliamte-card-service-availability.pdf)를 참고해 승객 기준 노선, 분기와 색 계열을 정리했다. 화면용 RGB는 지도 배경과 가독성을 고려한 근사값이다.
- 서울을 지나는 19개 노선 중 38 × 32 km 지도에 들어오는 369개 역을 수록했다. 경계 안의 인접 시 역도 포함한다. 여러 노선이 지나는 92개 역은 대표점 하나로 합쳤다. 승강장이나 출입구의 정확한 위치와 다를 수 있다. 신촌역 두 곳은 분리하고 총신대입구는 이수역으로 묶었다. 자료의 뚝섬유원지는 자양, 화전은 한국항공대로 표기했다.
- 실시간 운행 정보는 제공하지 않는다. [한국교통안전공단의 GTX-A 연결 사업 안내](https://main.kotsa.or.kr/portal/bbs/report_view.do?bbscCode=report&bbscSeqn=18907&menuCode=05010200)를 참고했다. 서울역과 수서 사이의 직결 영업을 확인하지 못해 분리했다. 삼성역에는 2호선만 표시한다.

## 갱신

1. 위 자료 페이지에서 지하철역_GEOM CSV를 다운로드한다. 이번 [원본 파일](https://t-data.seoul.go.kr/dataprovide/download.do?id=10229)의 SHA-256은 `f6a1eb4282660041ce791ef9391848f320a3b8f7ea7ffbd4365372ea6e5b1608`이다.
2. `src/subway-lines.js`에서 호선별 운행 순서와 색상을 확인한다. 숫자는 CSV 첫 열의 식별자다. 환승역 중 일부는 다른 노선의 식별자를 공유한다. 경부·경인·경원 구간과 2·5호선 지선, 6호선 순환 등은 ID 정렬만으로 복원할 수 없다.
3. `node scripts/subway.js stations.csv > src/subway-data.js`로 다시 생성한다. 누락된 ID, 범위 밖 좌표, 550 m 넘게 떨어진 동명역은 직접 확인한다. 일반 빌드는 외부 자료를 다시 받지 않는다.
4. 역 순서나 위치가 달라지면 아래 절차로 선로를 다시 생성한다.
5. `npm run build`와 `npm test`를 실행한다. 역 수나 연결 관계 변경 시 차이를 확인한 뒤 테스트와 문서를 갱신한다.

## 선로 좌표

[Geofabrik 대한민국 발췌본](https://download.geofabrik.de/asia/south-korea/)에서 여객 철도·지하철·경전철 선로를 추출했다. [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright). 가공한 [선로 좌표](../src/rail-points.js)는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공한다. 역 위치와 연결 순서는 위의 TAIMS 자료 및 기존 운행 계통을 따른다.

- 입력은 2026년 12월 13일자 `south-korea-261213.osm.pbf`다. SHA-256은 `dbdd5bac198ea6203128cbad8da7b4df46e4b010bbecb8267eadf21cb7b6bac4`다.
- 저장소 루트에서 `uv run --no-project --with osmium==4.4.0 --with shapely==2.2.0 python scripts/rail.py /path/to/south-korea-261213.osm.pbf`를 실행한다. 생성 과정에서 Node.js로 역 목록을 읽는다. 일반 빌드에는 Python이나 원본 발췌본이 필요 없다.
- 영업 노선별로 실제 철도 이름을 대응시킨 뒤 기지·측선 등을 제외한 선로에서 인접 역의 투영점을 연결한다. 선로 후보가 없거나 연결이 끊기면 생성을 중단한다. 환승역은 기존 대표점에서 이어지도록 각 끝에서 최대 450 m에 걸쳐 좌표를 조정한다. 좌표를 미터 단위로 반올림하고 허용 오차 2 m로 단순화한다. 이 수치는 단순화 설정이며 실제 위치 정확도를 보증하지 않는다.
- 19개 노선의 467개 구간에 중간점 3,252개가 있다. 이 중 11구간은 단순화 후 두 끝점만 남는다. 상하행 구분, 선로별 승강장, 터널 깊이와 실제 영업 거리는 표현하지 않는다.

## 노선 보기

[지하철을 켠 서울 지도](https://yoophi.github.io/mangwon-diorama/metro.html?subway=1)에서 우측 상단 **전체 노선**을 눌러 한 노선만 고를 수 있다. 예를 들어 [6호선](https://yoophi.github.io/mangwon-diorama/metro.html?subway=1&line=6)을 고르면 합정역에는 환승 가능한 2호선 배지도 남는다. 선로를 공유하는 구간은 나란히 표시한다. 을지로4가–동대문역사문화공원처럼 같은 역 사이를 다른 선로로 연결하는 경우 각 호선의 곡선을 따로 그린다. [9호선 개화–김포공항](https://yoophi.github.io/mangwon-diorama/metro.html?subway=1&line=9#v=-9720,15,-1620,0,1.25,4800)은 지도에서 서쪽으로 우회하는 모습을 볼 수 있다.

**라벨**을 끄면 역명은 사라지고 선과 정차 지점은 남는다. 지하철을 끄면 일반 지도로 돌아간다. 화면을 확대하면 일반 지도에서도 역명이 보인다. `scripts/metro-subway.cjs`로 데스크톱과 모바일의 색상, 호선 필터, 동명역 검색을 확인한다.

## 지하철 이동

[버드뷰 이동 경로 선택](https://yoophi.github.io/mangwon-diorama/metro.html?subway=1&trip=1) 또는 **지하철 → 지하철 이동**에서 출발·도착역을 고른다. 망원역에서 서울역까지는 공덕역에서 6호선에서 공항철도로 갈아탄다. 지상 버드뷰 카메라와 위치 핀은 지도에 그리는 선로를 따라 이동한다. 드래그로 방향과 각도(10~90°), 휠·핀치로 확대율을 조절한다. 시간 막대, 일시 정지, 1~64배속과 다시 출발을 지원한다. 지도 복귀 또는 Esc로 원래 시야를 복원한다.

경로는 역과 탑승 중인 계통을 함께 고려하는 다익스트라 알고리즘으로 계산한다. 6호선 응암순환은 단방향이다. 2호선 지선처럼 같은 색의 노선이라도 열차를 바꾸면 환승으로 계산한다. 맵 안의 완행 경로만 사용하며 실제 열차의 운행 빈도, 출발 시각, 급행이나 지연은 반영하지 않는다.

- [서울교통공사 표정속도](https://data.seoul.go.kr/dataList/OA-22492/F/1/datasetView.do)는 정차를 포함한다. [인천연구원 표 2-15와 2-16](https://www.ii.re.kr/storage/report/BB0000046227.pdf#page=64)의 1~8호선, 공항철도, 분당선, 서해선 수치를 적용했다. 경의중앙·경춘·신분당·김포골드라인에는 서울 도시철도 평균 33.1 km/h를 대신 쓴다.
- [9호선 일반열차 연구](https://railway.or.kr/Papers_Conference/201611/pdf/KSR2016A142.pdf#page=3), [우이신설선과 신림선 비교](https://mediahub.seoul.go.kr/archives/1271786), [GTX-A 시승 보도](https://www.yna.co.kr/view/AKR20241227092000003)의 대표 속도를 사용했다. 시점과 적용 구간이 다른 자료이므로 운행 시간은 시뮬레이션용 추정치다.
- [서울연구원의 정차 시분 연구](https://www.si.re.kr/atch/filePreview.do?cnncSn=1505080014&cnncTy=bbs&ordr=1#page=3)를 참고해 중간역 정차는 30초로 가정했다. 지도에 표시하는 선로의 누적 길이를 표정속도로 나눈 뒤 이 30초를 빼서 주행 시간을 계산한다. 짧은 구간에는 가감속을 위한 하한을 둔다. 환승 시 정차를 포함해 3분간 머문다. 추천 순위에만 환승당 2분을 더해 비슷한 소요 시간이라면 환승이 적은 경로를 선호한다.
- 검증은 `node --test test/train-route.test.js`와 `node scripts/metro-train.cjs http://127.0.0.1:45782/`로 한다. 브라우저 테스트는 Playwright와 실행 중인 로컬 사이트를 사용한다.

### 표시 설정

이동 화면 상단에서 **위치 핀**, **노선 표시**, **역명**을 독립적으로 켜고 끈다. 가운데가 뚫린 빨간 물방울형 핀은 3D 폴리곤 모델이다. 핀 끝은 지표면의 현재 위치에 고정되고 회전과 확대 중에도 정면과 화면 크기를 유지한다. 노선과 상단 호선명에는 호선 고유색을 유지한다. 세 항목을 모두 끄면 지도 위의 지하철 표시가 모두 사라지고 이동과 정차는 계속된다. **노선 표시**는 일반 지도의 지하철 보기와 공유한다. 일반 지도의 **라벨**과 이동 중 **역명**은 별도 설정이다. 세 표시 설정은 현재 브라우저에 저장한다.

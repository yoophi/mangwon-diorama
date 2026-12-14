# 서울 추천 산책 21개 코스의 거리 경관 검증

2026년 12월 14일 · [전후 사진 156쌍](https://yoophi.github.io/seoul-tour/walk-review/) · [코스와 서울시 안내 원문](SEOUL-WALKS.md) · [측정값](../research/evidence/walks/samples.json) · [주변 조사 집계](../research/walk-survey.json)

## 범위와 결과

12개 자치구의 앱 재생 구간 19,920.80m를 사용했다. 계획 기준 ccdf773부터 기존 공원 시설 반영본 c351466과 이번 작업까지 [경로](../src/walk-courses.json)는 바뀌지 않았다. 망원시장 수동 경로, 공식 원코스 중 앱이 제공하지 않는 구간과 주변 자치구 전체는 제외했다. 기존 시설 모형을 다시 만들지 않았다.

변경 전에 낮 126장과 밤 18장을 보관했다. 시범 세 코스를 먼저 확인한 뒤 나머지 18개를 적용했다. 최종 비교는 같은 환경에서 기존 뷰어와 개선 뷰어를 번갈아 실행해 다시 촬영했고, 교량과 계단 등 12개 지점을 추가했다. 기본 105쌍, 굽은 길 21쌍, 추가 12쌍과 야간 18쌍으로 총 156쌍이다. 960 × 540, 배율 1, 1인칭 눈높이 1.6m, 5월 15일 봄 14:30 또는 21:30으로 고정했다. 인물과 차량의 애니메이션 시각은 달라질 수 있다. 세부 화면에서 하늘색은 투명 캔버스 뒤에 합성한다.

## 코스별 확인과 조치

링크에서 0·25·50·75·100%와 추가 관찰 지점을 고를 수 있다. 길이와 구간 위치는 앱 중심선의 평면 거리를 사용한다. 마지막 두 열은 낮 정규 지점 5곳에서 각 12프레임을 관찰한 평균이다. 화살표 왼쪽은 변경 전, 오른쪽은 변경 후다.

| 코스 | 거리(m) | 관찰과 적용 | 보류 또는 자료 한계 | 프레임 간격(ms) | 그리기 호출(회) |
|---|---:|---|---|---:|---:|
| [경의선숲길](https://yoophi.github.io/seoul-tour/walk-review/#yeonnam/day/0) | 693.9 | 출발 시 인물이 가렸던 시야를 열고 녹지 양쪽에 낮은 풀과 벽돌 줄눈을 넣었다. | 확인된 1층 상가 한 곳의 출입구와 수로의 정확한 위치는 불명확하다. | 45.97 → 40.42 | 93.8 → 97.8 |
| [청계천](https://yoophi.github.io/seoul-tour/walk-review/#cheonggye/day/0) | 975.5 | 지면과 한 겹이던 다섯 교량의 상판과 난간을 올리고 광교 아래 차선과 횡단 차량을 지웠다. 오른쪽 물길에 낮은 식생을 넣었다. | 교대 위치와 통과 높이는 추정이다. 실제 하상 단면과 야간 조도는 미확인이다. | 9.72 → 10.13 | 82 → 86.4 |
| [서울숲 공원길](https://yoophi.github.io/seoul-tour/walk-review/#seoul-forest/day/0) | 725.0 | 숲길 중앙의 수목과 인물을 정리하고 밝은 흙빛 보행면으로 갈림길을 구분했다. | 17m 옆 탐색선에서 수변이 확인되지 않았다. 시계탑 위치와 방향은 미확인이다. | 9.86 → 9.46 | 90.4 → 93.4 |
| [덕수궁 돌담길](https://yoophi.github.io/seoul-tour/walk-review/#jeongdong/day/0) | 757.6 | 정동길 담장선 세 구간을 따라 기단과 덮개를 만들었다. 차로 가운데와 횡단부를 비웠다. | 점포 방향과 정동사거리 횡단 방향은 특정하지 않았다. | 10.97 → 9.83 | 101.8 → 104.2 |
| [남산 북측순환로](https://yoophi.github.io/seoul-tour/walk-review/#namsan/day/0) | 1666.0 | 급경사와 굽은 길을 지형 삼각형으로 잘랐다. 관리 차로에는 양쪽 경계만 넣었다. | 경사도는 앱 고도 표본 기준이다. 실측 종단면이 없다. | 11.95 → 12.53 | 91.8 → 94.2 |
| [여의도 한강공원](https://yoophi.github.io/seoul-tour/walk-review/#yeouido/day/0) | 932.1 | 초지와 강 쪽 시야를 낮은 식생으로 열고 다리 주변의 바닥 명도를 낮췄다. | 보행 구간과 분리되는 자전거 전용선 위치를 추정하지 않았다. | 8.9 → 8.75 | 121 → 124.6 |
| [낙산성곽길](https://yoophi.github.io/seoul-tour/walk-review/#naksan/day/0) | 1090.4 | 초입에서 확인된 한양도성의 짧은 구간만 표시하고 내리막 계단의 줄눈을 좁혔다. | 성벽의 나머지 선형과 계단별 단 높이는 보류했다. | 10.14 → 10.14 | 92 → 95.4 |
| [선유도길](https://yoophi.github.io/seoul-tour/walk-review/#seonyudo/day/0) | 591.4 | 정원 길의 곡선과 계단 연결에 벽돌 띠를 두고 경계가 좁은 곳에서 폭을 줄였다. | 정원별 포장 재료와 수변 난간은 미확인이다. | 8.48 → 9.05 | 70.4 → 74 |
| [반포 수변길](https://yoophi.github.io/seoul-tour/walk-review/#banpo/day/0) | 990.0 | 이 구간은 지도상 자전거길이다. 기존 적색을 유지하고 교량 방면 식생을 낮췄다. | 연속된 실제 난간선을 확인하지 못했다. | 10.71 → 9.31 | 68.4 → 72.4 |
| [월드컵공원 메타세쿼이아길](https://yoophi.github.io/seoul-tour/walk-review/#metasequoia/day/0) | 1346.9 | 흙빛 길 중앙의 자동 생성 줄기를 비웠다. 기존 수관과 그림자를 유지했다. | 개별 수목 간격과 높이를 재측량하지 않았다. | 8.89 → 9.03 | 76.4 → 80.4 |
| [경춘선숲길](https://yoophi.github.io/seoul-tour/walk-review/#gyeongchun/day/0) | 932.8 | 철길을 연상시키는 가로 줄눈과 1층 상가 주변의 경계를 살폈다. 길 건넘부에서는 포장을 끊었다. | 철로의 현존 위치와 상가 입구를 단정하지 않았다. | 8.47 → 10.13 | 103.4 → 105.2 |
| [중랑천 장미길](https://yoophi.github.io/seoul-tour/walk-review/#rose/day/0) | 1473.8 | 녹지 쪽 꽃과 잎을 분리해 봄에만 장미색 꽃을 켜고 교량 접근부를 비웠다. | 계절 연출이다. 실제 장미 품종, 개화일과 화단 경계는 미확인이다. | 10.56 → 10.13 | 89.2 → 93.4 |
| [삼청공원 숲길](https://yoophi.github.io/seoul-tour/walk-review/#samcheong/day/0) | 431.0 | 도서관에서 숲길로 들어가는 경사와 계단에 짧은 가로 줄눈을 넣었다. | 표면 표현만 바꿨다. 개별 계단 높이는 미확인이다. | 8.59 → 8.48 | 93 → 95 |
| [청와대 앞길](https://yoophi.github.io/seoul-tour/walk-review/#cheongwadae/day/0) | 424.5 | 청와대 앞 담장 세 구간을 가로수와 분리했다. 자전거길의 적색을 유지했다. | 담장 높이는 지도 태그 기준이며 출입문 세부 형태는 보류했다. | 8.74 → 8.63 | 102 → 105.2 |
| [양재천](https://yoophi.github.io/seoul-tour/walk-review/#yangjae/day/0) | 892.5 | 양재천 굴곡에서 물과 가까운 쪽의 띠를 좁히고 교량 하부에 명도 차이를 뒀다. | 교량별 하부 유효 높이를 단정하지 않았다. | 10.41 → 9.3 | 109.6 → 112.8 |
| [노을공원 노을길](https://yoophi.github.io/seoul-tour/walk-review/#noeul/day/0) | 632.7 | 입구에서 캠핑장 방면으로 이어지는 포장색과 낮은 풀로 갈림길을 구분했다. | 캠핑장 입구 시설 모양은 미확인이다. | 8.62 → 8.89 | 78.4 → 81.2 |
| [성내천](https://yoophi.github.io/seoul-tour/walk-review/#seongnae/day/0) | 1026.8 | 마지막 물가 접근부에서 낮은 식생으로 바꾸고 북2문 방면의 교량 그늘을 표시했다. | 북2문의 실측 형상과 출입구 위치는 보류했다. | 9.17 → 9.18 | 102 → 106 |
| [뚝섬 숲속길](https://yoophi.github.io/seoul-tour/walk-review/#ttukseom/day/0) | 1071.2 | 숲길과 자전거길이 번갈아 나타나는 구간을 포장색으로 구분했다. | 잠실대교까지 이어지는 미제공 구간은 제외했다. | 8.9 → 9.03 | 62.6 → 65.6 |
| [홍제천](https://yoophi.github.io/seoul-tour/walk-review/#hongje/day/0) | 1133.4 | 왼쪽 물길 경계와 교량 아래 명도 변화를 연결하고 횡단 지점에 원래 노면을 노출했다. | 실제 호안 단면과 교량 밑 조도 수치는 미확인이다. | 12.23 → 10.43 | 93.4 → 96.4 |
| [난지 갈대바람길](https://yoophi.github.io/seoul-tour/walk-review/#nanji/day/0) | 981.2 | 습지 방향 풀 높이를 늘리고 물놀이장 방면 자전거길의 붉은 바닥을 유지했다. | 갈대 군락 위치와 가을색은 추정이다. | 8.89 → 9.04 | 52.8 → 56.4 |
| [장안벚꽃길](https://yoophi.github.io/seoul-tour/walk-review/#jangan/day/0) | 1152.0 | 중앙의 일반 수목과 겹치던 시야를 열었다. 기존 가로수 수종별 봄 수관을 유지했다. | 교량별 개화 상태와 실제 수관 크기는 미확인이다. | 11.11 → 11.54 | 92.4 → 94.4 |

## 근거와 해석

- 서울시 코스 안내 21개 URL의 응답과 코스명을 확인했다. [덕수궁·정동](https://news.seoul.go.kr/culture/archives/502437)은 기사에서 하이픈을 쓴다. 해당 명소와 이동 순서를 확인했다. [경의선숲길](https://parks.seoul.go.kr/park/detailView.do?pIdx=1383), [경춘선숲길](https://parks.seoul.go.kr/content.do?key=2604300009), [장미길](https://sports.seoul.go.kr/main/board/11/3715/board_view.do?cp=2), [봄꽃길](https://www.seoul.go.kr/storyw/springflowerway/m_list.do)은 장소 특성을 대조하는 데 썼다.
- [소상공인시장진흥공단 상가정보](https://www.data.go.kr/data/15083033/fileData.do)의 2026년 9월 서울 파일에서 도심·역사 5개 코스 양옆 22m 안의 119건을 업종과 층으로 구분했다. 1층 35건이 각각 단일 건물 윤곽 안에 있었다. 동일 건물 내 복수 점포일 수 있다. 건물 외벽이 향한 방향은 알 수 없어 가까운 차도 가장자리의 색에만 반영했다. 상호·주소·원본 파일은 배포하지 않는다.
- [서울시 횡단보도 위치](https://data.seoul.go.kr/dataList/OA-23081/F/1/datasetView.do)의 2026년 8월 24일자 자료는 X·Y를 EPSG:5186으로 해석했다. 22m 안에 도심 6건, 전체 45건이 있었다. 위치만으로 횡단 방향을 정할 수 없어 6m 안의 새 포장을 생략했다. 층고가 다른 도로와의 근접도 포함할 수 있다.
- [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 서울 자료와 앱 지면·건물·도로·가로수 자료를 사용했다. 파생 선형과 경로 문맥은 ODbL 1.0을 따른다. 2m마다 좌우 2.5m 지점에서 17m까지 물과 건물, 녹지의 방향을 판별했다. 건물·물에 가까우면 가장자리 폭을 줄인다. 보행면 기본 폭 2.4m, 1.8cm 띄움, 풀 높이·꽃·명도·재료는 화면 연출이다. 배치가 추정된 일반 수목과 시뮬레이션 인물만 산책 중 시야에서 일부 제외한다.
- 서울시설공단의 교량 폭과 연장은 [모전교](https://www.sisul.or.kr/open_content/cheonggye/intro/sculpture.jsp?bridge=mojeon) 27.5 × 19.5m, [광통교](https://www.sisul.or.kr/open_content/cheonggye/intro/sculpture.jsp?bridge=gwangtong) 14.4 × 23.8m, [광교](https://www.sisul.or.kr/open_content/cheonggye/intro/sculpture.jsp?bridge=gwang) 45.5 × 23.3~35.7m, [장통교](https://www.sisul.or.kr/open_content/cheonggye/intro/sculpture.jsp?bridge=jangtong) 11.8 × 22m, [삼일교](https://www.sisul.or.kr/open_content/cheonggye/intro/sculpture.jsp?bridge=samil) 43.5 × 22.6m다. 광교는 중간값 29.5m로 표현했다. OSM 중심선과 재생 경로의 교차 위치를 반올림했다. 상판 높이·교대·난간은 축약한 공통 모형이다. 다리 위를 건너는 방향의 지면 교통과 차선을 걷기 중 숨긴다. 상판 위 차량 운행은 지원하지 않는다.

### 위치와 시기가 확인되는 사진

| 장소 | 촬영·저작자·이용 조건 | 관찰과 한계 |
|---|---|---|
| [연남동 경의선숲길](https://commons.wikimedia.org/wiki/File:Yeonnam-dong_Gyeongui_Line_Forest_Park_(1).jpg) | 2018년 5월 · 한국관광공사 Lee Bumsu · 공공누리 1유형 | 수로와 녹지 경계, 보행자와 건물의 이격을 확인했다. 재생 구간의 정확한 지점은 미확인이다. |
| [광교 하부](https://commons.wikimedia.org/wiki/File:광교사거리_Under_Gwanggyo_Bridge_広橋の夜下_-_panoramio.jpg) | 2013년 5월 16일 · Bohao Zhao · CC BY 3.0 | 교량 아래 보행과 계단식 호안, 야간 조명을 확인했다. 조명 변경 가능성이 있어 광도와 좌석은 재현하지 않았다. |
| [서울숲 산책로](https://commons.wikimedia.org/wiki/File:Seoul_Forest_Walk_Path.jpg) | 2026년 6월 21일 · Qhairy · CC BY 4.0 | 교목 사이 열린 보행 공간과 낮은 녹지를 확인했다. 이 사진의 포장을 전체 구간에 일괄 적용하지 않았다. |

세 사진은 육안 비교에만 사용했다. 나머지 18개 코스의 촬영 위치와 라이선스가 확인된 현장 사진, 직접 촬영 자료, 실측 검증은 확보하지 못했다. 구글·네이버·카카오 거리 사진 수집과 자동 분석, 모형 변환은 하지 않았다.

## 성능과 시점

같은 컴퓨터와 ego-browser의 한 탭에서 3프레임을 먼저 그린 뒤 12프레임 간격과 렌더러 호출 수를 기록했다. 포커스가 빠진 표본은 다시 촬영했다. 각 표본의 카메라 월드 위치, 쿼터니언, 거리, 레이어, 시각이 변경 전후 같아야 보고서가 만들어진다. 50%에서 후방 → 버드뷰 → 1인칭으로 전환하면서 일시정지·거리·레이어 유지도 확인했다. 기본 노선 63회와 야간 9회로 각 버전 72회다.

| 집계 | 버전당 프레임 수 | 평균 간격(ms) | 중앙값(ms) | 95백분위(ms) | 평균 호출 수 |
|---|---:|---:|---:|---:|---:|
| 정규 105지점 | 1,260 | 11.49 → 11.12 | 8.3 → 8.3 | 25.0 → 24.2 | 88.90 → 92.11 |
| 추가 지점 포함 낮 138곳 | 1,656 | 11.58 → 10.68 | 8.3 → 8.3 | 25.0 → 17.1 | 88.42 → 91.88 |
| 시범 야간 18곳 | 216 | 9.87 → 9.80 | 8.3 → 8.3 | 16.7 → 16.7 | 88.56 → 92.44 |

경의선숲길은 두 버전 모두 100ms 안팎의 간격이 섞였다. 경춘선숲길은 정규 지점 95백분위가 9.4에서 25.0ms로 늘었다. 짧은 정지 표본이며 브라우저 스케줄링도 포함하므로 GPU 가속이나 장시간 주행 속도 향상을 입증하지 않는다. 수목·포장·구조물은 활성 셀별로 묶어 호출을 줄였다.

- 전 코스를 출발부터 끝까지 1인칭으로 재생했다. 처음 12회 이동은 기본 속도, 이후 검증 번들만 프레임당 3m씩 가속했다. 총 6,901회 이동했고 도착 거리 누락, 모델 로드 실패, 비정상 좌표가 없었다. 모든 구간 1배속 연속 주행, 실제 모바일 기기 성능과 전 계절은 미검증이다.
- 실제 빌드 지형에 대해 1m마다 높이 1.6m에서 전방 1.3m로 광선을 쏘아 새 식생·담장·교량 충돌이 없음을 확인했다. 수동 회전 모든 각도와 기존 건물·차량의 가림을 보증하지 않는다.
- 변경 전후 경로 검사 2/2, 빌드 모두 성공, 전체 테스트 180/180 → 188/188. 사이에 별도로 반영된 건물 지시문과 나홀로나무 검사도 포함한다. 비교 페이지는 312장의 이미지 디코딩과 해상도, 야간 전환, 390px 너비를 확인했다.

## 재현 방법

원본에서 다시 조사할 때는 Python 3.11 이상과 Shapely 2, osmium, openpyxl, pyproj 환경에서 `python3 scripts/walk-survey.py 횡단보도.xlsx 상가정보.zip seoul.osm.pbf`를 실행한다. 일반 빌드는 저장된 집계·경계만 읽는다. OSM 입력은 프로젝트의 서울 발췌본으로 SHA-256은 `36d85802f07ac22c974a4e1676fe67440f137e18eb451f2a26bc0ccc32cf7394`다.

1. 두 버전에 같은 검증 스크립트를 두고 각각 `npm run build` 후 `PORT=4287 node scripts/walk-review.mjs`와 `PORT=4293 node scripts/walk-review.mjs`를 실행한다. 기준 뷰어는 c351466, 변경 뷰어는 2ab303e다. 추가 지점 재측정은 두 뷰어에서 같은 최신 지면 파일을 사용했다. 로컬 관찰 코드는 배포 번들에서 제외된다.
2. 실행 중인 ego-browser 작업 공간에서 `sh scripts/walk-qa/run.sh pairs /tmp/walk-check '작업 공간 이름' p1 4287 4293`을 실행한다. 같은 명령의 pairs를 play로 바꿔 전체 재생을 검사한다. 완료 파일을 건너뛰므로 새 측정은 새 경로에 둔다.
3. `node scripts/walk-qa/report.mjs /tmp/walk-check`로 좌표를 대조하고 이미지와 JSON을 내보낸다. `node --test test/walk-courses.test.js`, `npm run build`, `npm test` 순으로 확인한다. 배포 결과는 /walk-review/ 에서 열 수 있다.

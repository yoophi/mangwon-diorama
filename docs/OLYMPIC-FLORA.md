# 올림픽공원 장미광장과 수목 군락

> [후속 항공사진 분석과 변경 전후 비교](OLYMPIC-AERIAL.md)에서 수목 배치를 다시 산출했다. 아래 수목 수량과 산출 절차는 이 문서 작성 당시의 기록이다.

2026년 12월 14일 · [장미광장으로 이동](https://yoophi.github.io/seoul-tour/#v=19805.5,28,4693.4,0.3578,1.045,201) · [올림픽공원 구역 지도](https://yoophi.github.io/seoul-tour/atlas.html#x10z2)

서울 전역의 **장소 검색**과 구역 지도의 **동네 정보**에서 장미광장, 화단명, 품종명을 검색할 수 있다. 예를 들어 ‘섬머레이디’를 검색하면 헤파이토스화단과 옅은 핑크색이 표시된다. 이동 위치는 광장 중앙이다. 지형과 나무 레이어를 켜고 봄이나 여름으로 설정하면 여러 색의 꽃이 보인다.

![봄 장미광장과 품종별 꽃 색](../research/evidence/olympic-flora/spring.jpg)

| 이전 겨울 | 변경 후 겨울 |
| --- | --- |
| ![산책로와 자동 수목](../research/evidence/olympic-flora/before.jpg) | ![월동 중인 화단과 중앙 조형물](../research/evidence/olympic-flora/season3.jpg) |

## 장미 데이터 대조

| 출처 | 확인한 내용 | 반영 범위 |
| --- | --- | --- |
| [문화공공데이터광장 357번 API](https://www.culture.go.kr/data/openapi/openapiView.do?id=357&category=D&gubun=A) | getKSCD0801 응답 182건의 제목과 상세 URL에 들어 있는 게시물 번호. 중복을 제외한 이름은 153개이며 25개 이름이 반복된다. | 이름이 같아도 다른 화단의 기록은 유지했다. 개별 나무의 위치와 꽃 색 항목은 응답에서 확인할 수 없었다. |
| [한국체육산업개발 화단 안내](https://www.ksponco.or.kr/olympicpark/gallery.es?mid=a20403040100&bid=0022) | [C01](https://www.ksponco.or.kr/olympicpark/rose/group/C01?bid=0022)부터 C12까지 게시물 번호와 제목 182건이 모두 일치했다. | [화단별 목록](../src/olympic-roses.json)에 번호·이름·색 설명·대표 색을 기록했다. 복색은 주된 색을 골라 9가지 색으로 단순화했다. |
| [공식 식재 현황](https://www.ksponco.or.kr/olympicpark/menu.es?mid=a20403020000) | 장미 식재 면적 3,331㎡. 세계장미 146종 16,300주와 국산장미 19종 2,200주를 합하면 165종 18,500주다. | 공원 안내 수치와 목록의 집계 기준이 달라 별도로 표시한다. 자료 사이의 수량 차이 원인과 현장 생존 수량은 확인하지 못했다. |
| [공식 시설 안내](https://www.ksponco.or.kr/olympicpark/menu.es?mid=a20403040200) | ‘가상의 구’ 높이 24m, 구 지름 17m. 기둥 14개, 장미 기둥 38개와 흰 장미 터널 2곳. | 중심 조형물과 진입부, 아치, 수경 시설을 [단계별 모형](../src/rose-garden.js)으로 구성했다. |

광장 중앙은 [OSM 지점](https://www.openstreetmap.org/node/6402379776) 주변의 원형 보행로와 기존 항공사진을 대조해 월드 좌표 (19805.5, 4693.4)로 잡았다. 화단별 품종 소속은 공개 목록을 따랐다. 각 구획의 각도·너비, 올림픽홀 쪽 진입로 경사, 세부 시설 배치는 안내도와 주변 길에서 추정했다. 화단 내부는 목록 순으로 나눠 꽃송이 묶음으로 표현했다. 봄과 여름에는 전체, 가을에는 약 3분의 1에 꽃 색을 입히고 겨울에는 갈색으로 바꾼다. 실제 개화 상황이나 포기별 좌표는 제공하지 않는다.

## 공원 수목

- [기존 항공사진 분석](OLYMPIC-TREE.md)의 수관 후보 6,486곳을 기준으로 삼았다. 두 구역의 공원 경계 내 [서울시 가로수 자료](https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do) 250건과 수관 인덱스는 보존했다. 은행나무 248건과 느티나무 2건이다.
- [OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)의 서울 추출본에서 월드 x 18400~20200, z 3150~4800 범위의 natural=tree 지점 20곳을 확인했다. 전용 모형인 나홀로나무와 조건을 충족하지 않는 4곳을 제외하고 [15개 노드](../scripts/olympic-tree-nodes.json) 각각에서 6m 이내의 가장 가까운 수관 하나를 옮겼다. 화단과 겹치는 7개를 제외한 후보 6,479곳을 구역 자료에 반영했다. 이 수치는 가상 경관을 만드는 기준점 수다.
- [공원 수종 안내](https://www.seoulter.co.kr/place/p1mdaqgf/)와 [몽촌토성 기록](https://www.seouland.com/arti/culture/culture_general/7545.html)을 참고해 느티나무·소나무·단풍나무·참나무류·벚나무류·잣나무류·목련을 사용했다. 개별 수종, 혼합 비율과 크기는 [경관용 추정](../scripts/olympic-trees.js)이다. 좌표별로 수종이 유지되며 상세 지도에서 계절에 따라 단풍과 낙엽, 상록 수관을 구분한다. 중간 줌에서는 군락 단위로 단순화한다.

![가을 나홀로나무와 주변 숲](../research/evidence/olympic-flora/autumn.jpg)

## 갱신과 확인

저장소 루트에서 `python3 scripts/olympic_roses.py`를 실행하면 키를 숨김 입력으로 받는다. 기존 응답을 이용할 때는 roses.xml과 C01.json~C12.json을 넣은 폴더를 첫 인수로 준다. 원본 응답, 사진과 키는 저장소에 넣지 않는다. 화단별 배정이나 색 분류가 달라지면 생성 결과와 테스트를 대조한다. 지도는 빌드된 목록을 사용하므로 실행 시 키가 필요 없다.

`npm run build` 후 `npm test`를 실행한다. [회귀 검사](../test/olympic-tree.test.js)는 자료 매칭, 수목 좌표와 계절 전환, 중간 단계의 지면 높이를 검사한다. LOD 1, 1.5, 2, 3의 장미광장은 각각 230, 1,260, 7,132, 16,648개 삼각형을 사용한다. 중간 단계에서 지면이 26.5m에서 27m로 반올림되면 화단이 묻혀 광장과 진입로의 높이를 별도로 계산한다.

![구역 지도에서 장미광장 검색 후 이동](../research/evidence/olympic-flora/atlas.jpg)

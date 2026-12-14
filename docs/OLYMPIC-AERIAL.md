# 올림픽공원 항공사진과 지도 대조

2026년 12월 14일 · [공원 전체](https://yoophi.github.io/seoul-tour/#v=19345,24,3980,0,1.49,2930) · [몽촌토성](https://yoophi.github.io/seoul-tour/#v=19175,30,3640,-.58,.53,690) · [88잔디마당](https://yoophi.github.io/seoul-tour/#v=19555,23,4018,0,1.4,630)

항공사진에서 크게 트인 초지와 포장면을 찾고 가장자리에 남는 나무와 숲의 빈틈을 반영했다. 공원 두 구역을 하나로 분석한 뒤 지도 경계에서 나눴다. 서울 전역과 올림픽공원·잠실나루 구역 지도에 같은 바닥 윤곽을 쓴다.

![올림픽공원 전체 여름](../research/evidence/olympic-air/post0.jpg)

## 같은 시점에서 본 변화

여름 14시, 서울 전역 지도 LOD 2에서 비교했다. 왼쪽은 이전 커밋 4a626db3이다.

| 구역 | 이전 | 변경 후 |
| --- | --- | --- |
| 나홀로나무 언덕 | ![언덕 이전](../research/evidence/olympic-air/pre4.jpg) | ![언덕 변경](../research/evidence/olympic-air/post4.jpg) |
| 몽촌토성과 내성농장 | ![북쪽 이전](../research/evidence/olympic-air/pre1.jpg) | ![북쪽 변경](../research/evidence/olympic-air/post1.jpg) |
| 88잔디마당과 체조경기장 | ![동쪽 이전](../research/evidence/olympic-air/pre2.jpg) | ![동쪽 변경](../research/evidence/olympic-air/post2.jpg) |
| 미술관과 남쪽 잔디밭 | ![남쪽 이전](../research/evidence/olympic-air/pre3.jpg) | ![남쪽 변경](../research/evidence/olympic-air/post3.jpg) |
| 경기장·주차장·테니스장 | ![경기장 이전](../research/evidence/olympic-air/pre5.jpg) | ![경기장 변경](../research/evidence/olympic-air/post5.jpg) |

## 근거와 한계

- [스마트서울맵](https://map.seoul.go.kr/smgis2/seoulMap)에서 기존에 확보한 서울시 항공 전용 화면 중 공원 전체 약 1m/픽셀과 나홀로나무 주변 약 0.5m/픽셀을 다시 판독했다. [기준점](OLYMPIC-TREE.md)으로 전체 화면의 회전과 축척을 보정했다. 촬영일은 확인되지 않았다. 원본 사진은 배포하지 않는다.
- [공식 안내도](https://www.ksponco.or.kr/olympicpark/map?mid=a20102000000)와 [잔디시설 안내](https://www.ksponco.or.kr/menu.es?mid=a20402000000)를 참조했다. [OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)의 서울 추출본에서 88잔디마당 [469354406](https://www.openstreetmap.org/way/469354406), [평화의광장](https://www.openstreetmap.org/way/473971980), [만남의광장](https://www.openstreetmap.org/way/923609911), [내성농장](https://www.openstreetmap.org/way/620998340) 등을 대조했다.
- [경계 자료](../src/olympic-surface.json)는 OSM 선형 객체 26개와 사진에서 추정한 범위 14개다. 숫자는 OSM way ID, 문자열은 추정 범위명이다. 세 곳의 clearing은 식재를 피할 범위로만 쓰인다. [바닥 무늬](../src/olympic-ground.js)의 잔디 줄무늬, 농장 구획, 주차선과 코트 수는 시각적 표현이다. 평화의광장에는 원본 지도에 있는 수면을 그대로 남겼다.
- [수목 후보 산출기](../scripts/olympic-groves.py)는 7m 주변의 녹색 면적 비율과 9m 주변의 명암 변화를 이용한다. 촘촘한 숲과 가장자리의 간격을 다르게 하면서 격자 정렬을 피했다. 나홀로나무 반경 80m는 비우고 [기존 OSM 수목 15점](../scripts/olympic-tree-nodes.json)은 고정했다. 잔디밭 안쪽의 고정점 2곳은 확대 사진에서도 수관이 보인다.
- 공터 내부는 수관 후보를 제외하고 잔디밭·광장 외곽은 사진에서 포착한 나무를 살렸다. 88마당 테두리 19m와 두 광장 테두리 17m 등 완충 폭은 추정했다. 사진만으로는 잔디와 관목, 수종과 나무 한 그루의 경계를 완전히 구분할 수 없다. [수종과 장미 품종 자료](OLYMPIC-FLORA.md)는 유지했다.

## 검증

| 지표 | 이전 | 변경 후 |
| --- | ---: | ---: |
| 두 구역의 수목 후보 | 6,479 | 7,826 |
| 88마당·평화의광장·만남의광장 중앙 공터 안 후보 | 65 | 0 |
| 야생화 체험장 안 후보 | 28 | 0 |
| 선택한 주차장 안쪽 5m 이상 들어간 후보 | 22 | 0 |
| 가까운 이웃까지 거리가 10m ± 0.2m인 후보 | 1,680 | 288 |
| 원본 건물·도로 폭·수면 위 후보 | 0 | 0 |

숫자는 모형 생성 기준점이며 현장 식재 수량과 다르다. 서쪽 1,185점, 동쪽 6,641점에서 서울 전역 지도 전처리가 시설물과 겹치는 후보를 추가로 거른다. 최종 상세 데이터 32개 조각에 각각 서쪽 1,183점과 동쪽 6,591점이 남는다. 실제 화면에서는 확대 단계와 레이어, 보호수 및 카메라 인접 처리에 따라 표시량이 달라진다.

- 동일한 입력으로 두 번 생성해 파일 일치를 확인했다. NumPy, Pillow, SciPy, Shapely 2가 있는 환경에서 `python3 scripts/olympic-groves.py 항공화면.png 좌표.json`을 실행한다. 일반 빌드는 저장소의 [가공 좌표](../scripts/olympic-groves.json)를 읽는다.
- `npm run build`와 `npm test`를 실행했다. [검사](../test/olympic-tree.test.js)에서 가로수·수관 인덱스, 외부 수목, 공터와 고정점, 수경 시설 윤곽을 확인했다. 브라우저에서 LOD 1.5·2와 LOD 3의 평화의광장·장미광장, 구역 지도의 도로 레이어 전환을 확인했다.

![평화의광장 수경 시설](../research/evidence/olympic-air/peace6.jpg)

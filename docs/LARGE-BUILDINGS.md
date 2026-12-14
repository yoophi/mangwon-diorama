# 영등포 민자역사와 서울 대형 건물

2026-12-14 · [요청 시점](https://yoophi.github.io/seoul-tour/#v=246.991,18.58357,4130.26538,-3.02126,0.42131,1031.36062) · [역 광장 쪽](https://yoophi.github.io/seoul-tour/#v=373,40,4383,-2.75,0.43,390) · [영등포 구역](https://yoophi.github.io/seoul-tour/atlas.html#x0z2) · [건물별 조사표](../scripts/large-buildings.tsv)

## 영등포역을 확인한 근거

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 객체 33986192의 명칭은 영등포 민자역사다. 영등포동 618-501의 구역 x0z2 원본 buildings[5225]는 층수 0, 높이 미상, 용도 공란이라 6.9 m로 그려졌다. 요청한 점 (377.56, 4380.06)이 이 윤곽 안에 들어온다. 회전 경계 상자 중심은 (373.51, 4383.10), 폭 214.79 m, 깊이 153.58 m, 방향 −28.188°다. 기준점이 서로 달라도 배치는 원래 윤곽을 따른다.

- 지도에서 영신로 선형은 역사 윤곽과 교차하고 경인로102길 및 영신로20길은 각각 약 7 m, 9 m 거리다. 북서쪽 4,786㎡의 2109번과 남동쪽 2657·2831·2834번은 독립된 건물로 유지했다. [OpenStreetMap 역사 외곽선](https://www.openstreetmap.org/way/624851882)과 교차하는 면적이 시 윤곽의 94.5%, OSM 윤곽의 97.1%다.
- [AURUM 원설계 기록](https://www.aurum.re.kr/Bits/BuildingDoc.aspx?num=1057&page=1&tb=S)은 618-496·497·501·502를 함께 명시한다. 설계 당시 지상 8층, 지하 5층, 건축면적 22,990.45㎡다. 서로 다른 지번을 한 역사로 연결하는 근거로 활용했다.
- [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) 102013202는 영등포동 618-496, 경인로 846, 에이동, 판매시설·철도역사, 1991-04-12 사용승인, 건축면적 29,293.34㎡, 연면적 145,109.25㎡다. 지상 10층, 지하 5층, 높이 60.1 m를 채택했다. 같은 도로명 주소에 있는 1·2층 부속 규모 건물은 제외했다. 평면은 원본의 28,070.5㎡를 유지했다.
- [롯데백화점 제공 전경](https://www.inews24.com/view/1859505), [역 입구](https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0002549601), [근접 사진](https://www.newsworks.co.kr/news/articleView.html?idxno=503717)에서 밝은 석재, 네 줄의 가로 돌출 유리창, 세로 유리 벽, 사각 게시판과 출입구 차양을 참고했다. 외부 사진은 저장소에 싣지 않았다.
- **추정한 세부 형태**는 [역사 모형](../src/yeongdeungpo.js)에 있다. OSM의 24 m는 [부분 1](https://www.openstreetmap.org/way/639694829)과 [부분 2](https://www.openstreetmap.org/way/639694830)를 함께 보고 저층부에 적용했다. 42.6·45.5·52.4 m의 단차, 옥탑 폭, 창 간격, 색상, 후면 채광 지붕 수와 조명은 시각적 추정이다. 철도 내부와 지하층을 재현하지 않았다. 기준 지면은 17.38 m, 기초 깊이는 3 m다. 원본의 기타 건물 레이어를 따른다.

| 변경 전 | 변경 후 |
|---|---|
| ![원본 6.9 m](../research/evidence/large/station-old.jpg) | ![민자역사 60.1 m](../research/evidence/large/station.jpg) |

| 요청한 전역 지도 시점 | 역 광장 야간 |
|---|---|
| ![요청 시점의 전역 지도](../research/evidence/large/station-user.jpg) | ![광장 방향 야간](../research/evidence/large/station-night.jpg) |

| 영등포 구역 낮 | 영등포 구역 밤 |
|---|---|
| ![구역 낮](../research/evidence/large/atlas-ydp14.jpg) | ![구역 밤](../research/evidence/large/atlas-ydp22.jpg) |

## 대형 건물 선정과 한계

면적 기준을 지도에 표시된 지상 윤곽 5,000㎡ 이상으로 정했다. 304개 구역의 서울시 건물 자료에서 동일 객체의 타일 조각을 합쳤다. 층별 면적은 합산하지 않았다. 강남 별도 지도와 시 자료에 연결되지 않은 추가 도형은 중복 집계하지 않았다. 이 기준은 지도에 수록한 건물에 한정된다.

| 처리 | 건수 | 판단 |
|---|---:|---|
| new | 278 | 24개 구, 기타 180 · 상업·업무 94 · 주택 4. 원본 325개 행 중 38개 건물이 여러 구역에 걸친다 |
| existing | 111 | 기존 전용 모형이나 대학 등에서 이미 표현 |
| unconfirmed | 61 | 지상 규모나 시설 확인 자료 부족 |
| underground | 14 | 지하역·지하상가 등 지상 전체로 올릴 근거 부족 |
| complex | 10 | 복합시설에서 동별 구조 또는 지상 범위 판별 보류 |
| overlap | 4 | 별도 원본 건물과 겹쳐 일괄 교체 보류 |
| 계 | 478 | 보류한 89곳은 원본 유지 |

[서울시 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)의 지번·건축면적·연면적·층수와 원본 시설명을 대조했다. 여러 후보가 있는 일반 필지에서는 대장 건축면적과 지도 면적의 비율이 0.62~1.38인 후보를 우선 검토하고, 면적 유사도에 층수와 연면적 일치를 가산했다. 영등포역처럼 지번이 여러 개인 곳은 개별 대조했다. 대장 식별자는 문자열이다. 대장 연결은 공개 자료 간 대응 판단으로, 같은 필지의 동별 연결에는 오차가 있을 수 있다.

- 높이는 대장 114곳, OSM 19곳, 추정 145곳이다. 조사표의 source가 적용 높이 근거다. 추정에는 시설별 설정과 층수 환산을 포함한다. 기본 환산은 층당 주거 3.15 m, 판매·터미널·대공간 4.6 m, 그 외 4.05 m에 1.2 m를 더하고 최소 7.5 m로 설정했다. 층수 미상의 물류·대형 공공시설 등에도 용도별 추정값이 있다.
- [Geofabrik 한국 추출본](https://download.geofabrik.de/asia/south-korea.html)과 [OpenStreetMap 기여자 자료](https://www.openstreetmap.org/copyright)를 참조했다. [부분 윤곽 데이터](../scripts/large-parts.json)는 ODbL에 따라 원본 way 번호와 함께 기록했다. 상부가 분리된 108곳 중 7곳은 이 자료에서 동별 윤곽을 가져왔고, 101곳은 원본 경계에서 안쪽으로 물린 형태를 추정했다. 용도별 외벽·유리·환기구·차양·조명은 재구성이며 모든 동의 개별 입면을 실측하지 않았다.
- [목동주경기장](https://stadium.seoul.go.kr/reserve/mokdonggr/main-stadium)과 [목동야구장](https://stadium.seoul.go.kr/reserve/mokdonggr/bgr)은 경기장 용도에 맞춰 관람석 가운데를 열었다. 관람석 높이와 경기면 위치는 추정이다. 지형 보간에 쓰이는 주변 격자 최고점을 포함해 경기면을 확보했다. 도로와 주변 지형은 그대로 뒀다.

| 위치 | 변경 전 | 변경 후 |
|---|---|---|
| 목동 운동장 | ![기존](../research/evidence/large/arena-old.jpg) | ![열린 관람석](../research/evidence/large/arena.jpg) |
| 서울복합물류 | ![기존](../research/evidence/large/cargo-old.jpg) | ![지붕과 상부 유리](../research/evidence/large/cargo.jpg) |
| 마포 한강 2차 푸르지오 | ![기존](../research/evidence/large/hapjeong-old.jpg) | ![분리된 주거동](../research/evidence/large/hapjeong.jpg) |

## 재생성과 검사

Shapely 2가 있는 Python 환경에서 프로젝트 루트의 `npm run build`로 보정 지형을 준비하고 `python3 -B scripts/large_buildings.py`를 실행한다. 서울시 표제부 원본 CSV 경로를 첫 인자로 전달하면 대장 높이·층수를 대조한다. 변경 후 다시 `npm run build`와 `npm test`를 실행한다.

- 표제부 대조를 포함하거나 생략한 재생성 결과의 해시가 일치했다. 원본 buildings의 순서와 도형은 유지했다. 전용 모형의 중복 소유, 저·중·고해상도 자료에서 일반 건물의 잔존, 레이어와 기초, 최고점, 그림자, 야간 발광, 정점·인덱스 검사와 전체 221개 테스트가 통과했다. 원본 꼭짓점 7,351개에서 지면보다 높은 기초 하단은 없었다.
- LOD 1·1.5·2·3의 건물당 최대 삼각형은 126·830·5,720·7,935개다. 영등포역은 126·830·5,720·6,752개다. 서울 전역 지도에서 화면 폭 7,400·3,200·1,440·370 m 및 요청 시점 모두 영등포역 한 동이 표시됐다. 검색 이동과 기타 건물·지형을 껐다 켜는 동작을 확인했다. 구역 지도는 고정 상세 모형으로 확대·축소, 낮 14시·밤 22시, 레이어 전환을 확인했다.
- 화면 검사는 영등포역, 목동, 송파 물류시설, 마포와 구역 경계에 걸친 신정차량기지를 표본으로 했다. 278곳 전체를 개별적으로 주야간 육안 대조하지는 않았다.

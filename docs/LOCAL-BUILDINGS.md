# 선유도와 망원동의 건물 10곳

2026-12-14. [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 윤곽을 [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)와 대조했다. [대응표](../scripts/local-sites.tsv)에 OBJECTID, 원본 행, 대장 일련번호, 주소와 높이, 보존 레이어, 모형과 색을 기록했다. 높이는 지상 기준이다.

## 필지의 공통 속성과 실제 시설이 다른 곳

- [당산 s 1461](https://yoophi.github.io/seoul-tour/#v=-147,19,1421,0.35,0.61,125)은 선유로에서 약 48 m 떨어진 공원 안 시설이다. 38 m 이내에 다른 원본 건물이 없다. 당산동 1의 1979년 여과지, 2층 수질측정소, 2002년 공공사무소가 함께 검색된다. 지도와 대장의 용도 설명과 연면적 2,564.91㎡, [여과지 재사용 설명](https://www.seah.co.kr/resources/contents/webzine/webzine_2022_03_04.pdf#page=26)과 [방문자 안내소](https://www.openstreetmap.org/way/892361576)를 대조해 공공사무소 1층 6.89 m를 채택했다. 지하 2층은 지상 높이에 더하지 않았다. 1,251㎡ 외곽은 기단으로, 건축면적 483.8㎡에 해당하는 상부는 [벽돌 건물 사진](https://blog.naver.com/goingon76/223447881481)과 OSM을 참고한 T자형으로 근사했다. 건물과 대장의 대응은 추정이다. [OpenStreetMap 기여자 및 ODbL](https://www.openstreetmap.org/copyright)
- [망원 c 2693·2694](https://yoophi.github.io/seoul-tour/#v=-591,19,-173,-0.56,0.59,176)는 망원동 450-3의 별개 시설이다. 내부순환로와 월드컵로25길에 더 가까운 서쪽 긴 동 2694는 지도 면적 627㎡와 대장 627.72㎡를 근거로 2층 창고 9.9 m를 채택했다. 철골 지붕의 경사와 셔터는 추정이다. 동쪽 2693은 [마포구시설관리공단](https://www.mfmc.or.kr/view/facility/mapogu.php) 주소와 4층, 시 건물명이 일치해 대장 26.8 m를 적용했다. [외관 사진](https://www.seouland.com/arti/society/society_general/11479.html)의 전면 유리와 상부 차양을 반영했다. 건축면적 4,614㎡와 지도 면적 3,043㎡가 달라 윤곽은 지도에 맞췄다. 같은 지번의 배수펌프장에는 두 건물의 제원을 쓰지 않았다.

## 주택 7동

[망원동 동교로 일대](https://yoophi.github.io/seoul-tour/#v=-107,20,331,-0.18,0.63,177)에서 1432 강변연립주택, 1694 대성강변빌라, 2953 강변시티빌라, 815 한강그린빌, 2762 한강그린빌아파트, 1430 삼성캐슬과 [희우정로15길 세명파크빌 3708](https://yoophi.github.io/seoul-tour/#v=-174,18,157,0.45,0.59,75)을 구분했다. 동교로1길과 각각 3 m, 5 m 정도 떨어진 815와 2762는 동교로1길 20과 22의 서로 다른 건물이다. 도로명 주소에 해당하는 일부 골목이 타일에서 생략돼 지번과 외곽도 대조했다. 7동 모두 대장 층수와 원본 높이가 일치한다. 1694의 경사 슬래브, 1432·2953·1430의 평슬래브를 구분했다. 일치하는 외관 사진을 전부 확보하지 못해 창 간격, 난간, 거실 돌출부와 색은 재구성이다.

| 범위 | 변경 전 | 적용 후 |
|---|---|---|
| 선유도 | ![전](../research/evidence/local/island-old.jpg) | ![후](../research/evidence/local/island.jpg) |
| 체육센터·창고 | ![전](../research/evidence/local/gym-old.jpg) | ![후](../research/evidence/local/gym.jpg) |
| 동교로 | ![전](../research/evidence/local/homes-old.jpg) | ![후](../research/evidence/local/homes.jpg) |
| 희우정로 | ![전](../research/evidence/local/villa-old.jpg) | ![후](../research/evidence/local/villa.jpg) |

빌드된 지형으로 `python3 scripts/local_sites.py [표제부.csv]`를 두 번 실행해 재현성을 확인했다. 기존 배열과 레이어를 유지하고 일반 건물 청크에서 해당 행을 제외한다. 서울 전체 지도에서 LOD 1·1.5·2·3과 주야간을 표본 확인했다. 구역 지도는 단일 고해상도 모형을 쓴다. 10곳의 정보창과 [선유도 낮](../research/evidence/local/atlas-island14.jpg), [체육센터 밤](../research/evidence/local/atlas-sport22.jpg), [주택 확대](../research/evidence/local/atlas-close.jpg)를 확인했다. 높이와 지면 표본의 검사는 자동화했으며 출입구 경사와 실제 시공 치수는 미측량이다.

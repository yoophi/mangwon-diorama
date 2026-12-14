# 한강과 서울 자전거도로

[서울 전체 자전거길 열기](https://yoophi.github.io/seoul-tour/?bike=1) · [망원](https://yoophi.github.io/seoul-tour/?bike=1#v=-692.5,10,91.5,0,1.18,1080) · [반포](https://yoophi.github.io/seoul-tour/?bike=1#v=7907.7,10,5150.2,0,1.18,1080)

서울 전체 지도의 **지도 메뉴 → 자전거길**을 켠다. **장소 검색 → 자전거길**은 실제 노선 위 22개 지점으로 이동한다. 망원 상세와 구역 지도에서는 **레이어 → 자전거도로**를 사용한다. 지형 또는 도로가 보일 때 그 표면에 표시한다. 산책 재생·지하철 탑승·유람선 재생 중에는 전용 화면이 우선한다.

2026-12-14에 [서울시 자전거길 안내지도](https://news.seoul.go.kr/traffic/archives/516327)와 [교량 안내](https://news.seoul.go.kr/traffic/archives/507091)를 참고하고 [Geofabrik 한국 자료](https://download.geofabrik.de/asia/south-korea.html)의 2026-12-11 UTC 스냅샷에서 길을 추출했다. 빨강과 녹색 등 지도 색은 탐색용 구분이다. 전용·겸용 여부, 통행 가능 여부, 공사나 침수 등은 현장 안내를 우선한다.

|표시|대상|추출 선형 수|
|---|---|---:|
|주황|[한강 양안](https://www.openstreetmap.org/relation/8371341), [한강 종주](https://www.openstreetmap.org/relation/8280682) 등|197|
|청록|안양천·중랑천·탄천·양재천·청계천·홍제천·경춘선 숲길 등|525|
|보라|세종대로·종로·송파대로·천호대로·테헤란로 등|498|
|확대 시 녹색|기타 자전거도로와 지정 경로, 지역 연결로|4,022|

## 자료 처리와 한계

- [생성기](../scripts/bike-network.py)는 서울 시도 경계와 앱의 표시 범위 안에서 자전거 노선 관계, 자전거도로, 지정 구간, 차로 표지를 추출한다. 같은 도형이 여러 노선에 속해도 한 번만 그리고, 경계 밖으로 나갔다 돌아온 길은 나눠서 저장한다. 5,242개 선형은 독립된 코스 수나 서울시의 공식 연장 통계와 다르다.
- 일반 보도는 자전거 통행이 허용된다는 이유만으로 추가하지 않았다. 계단, 하차, 공사, 출입 제한 구간 등을 걸렀다. 한강 남쪽 [633535420](https://www.openstreetmap.org/way/633535420)과 [633535421](https://www.openstreetmap.org/way/633535421)도 스냅샷에서 공사 중으로 분류돼 제외했다. 끊긴 곳에는 직선을 만들지 않았다.
- 지도상 근사 중심선이다. 도로 속성으로만 등록된 자전거차로는 차도 중심에 그려질 수 있다. 교량은 바닥에 투영한 선이 상판에 가려질 수 있다. 차로 폭과 점선은 확대 수준에 맞춰 보정한 표현이다.
- [노선 파일](../src/bike-lines.json)은 © [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)에 따라 제공한다. 각 행은 분류, OSM way ID, 망원 기준 동·남 좌표 쌍(0.1 m 단위)이다. 처음 켤 때만 내려받고, 화면 주변을 포함한 지형 텍스처를 지하철 노선과 공유한다.
- Python 3, osmium, Shapely 2 환경에서 `python3 scripts/bike-network.py korea.osm.pbf seoul-bounds.geojson`으로 생성한다. 경계 파일은 WGS84 시도 GeoJSON 중 CTPRVN_CD 11이다. 재생성 시 새 파일과 검색 좌표를 대조하고 캐시 버전을 올린다.

## 검증

두 번 생성한 파일이 일치했다. 검색 좌표 22곳과 양안·잠수교·공사 구간을 자동 검사한다. 브라우저에서 스위치, 망원에서 여의도로 이동, 지하철과 동시 표시, 구역·망원 상세 지도를 확인했다. 아래 비교는 왼쪽이 기존 지도, 오른쪽이 자전거길을 켠 화면이다.

![한강 양안](../research/evidence/bike-roads/river.jpg)

[전역](../research/evidence/bike-roads/all.jpg) · [망원](../research/evidence/bike-roads/mangwon.jpg) · [도심](../research/evidence/bike-roads/city.jpg) · [탄천](../research/evidence/bike-roads/east.jpg) · [교량](../research/evidence/bike-roads/bridge.jpg)

# 2km 블록의 외곽 확장 절차

작업 위치는 expansion/geo다. 기존 망원 지도의 중심 좌표와 투영 상수를 유지한다. 단계 r의 한 변 길이는 (2r+1)×2km이고 새 블록 수는 8r개다. x는 동쪽, z는 남쪽이 양수다. r=2부터 사용하며 안쪽 구역의 높이 자료를 먼저 준비한다.

1. `sh repeat_ring.sh 3 collect`로 반경 3칸에 해당하는 외곽 24칸의 원자료를 순차 요청한다. OSM과 DEM 원본은 캐시되며, OSM 노드 5만 개를 넘는 블록은 사분면으로 나눈다. 과부하 응답이 오면 중지한다. 가공 중간 결과는 work 하위에 저장한다. 해당 구역이 다른 반경의 필수 선행 결과인지 확인하고, 이미 배포한 내부 블록은 변경하지 않는다.
2. 같은 블록의 건물 데이터를 ../data/{id}/buildings.json에 준비한다. `sh repeat_ring.sh 3 finish`를 실행하면 건물에 가까운 연출 수목을 제외하고 base.json, land.json, guide.json을 생성한다. 새 경계 검증을 통과해야 GEOGRAPHY3.md를 기록한다. 전체 한 번에 실행할 때는 마지막 인자를 생략한다.
3. 경계 검사 실패 시 `RING=3 ../../research/.venv/bin/python profile_edges.py`로 불일치 좌표의 실제 도로 종점과 거리, 도로 종류를 비교한다. 원자료에 없는 도로를 새로 잇지 않는다. 수정 후 검증을 다시 실행한다.

불러오는 자료는 research/22586.csv, mangwon-diorama/public/map.json, mangwon-diorama/public/land.json, 이전 단계의 expansion/data/ 블록이다. 대용량 원본은 지역 속성 선별 및 검증 목적이며, 배포할 때는 가공한 블록 데이터만 포함한다.

반경 3칸은 `join3.py`가 이전 단계의 블록 3곳에 대해 연결판 전용 수정본을 `join3/{id}/base.json`으로 만든다. `repeat_ring.sh`는 이전 블록을 덮어쓰지 않고 이 패치로 검증한다. 연결판에는 x2z0, x2z1, x0z2의 해당 수정본을 포함한다. 원본 OSM ID와 좌표는 GEOGRAPHY3.md에 있다.

가공 중간 결과는 `work`에 두고 검증용 `near{r}.json`은 경계에 아주 가까운 미접합 종점들을 따로 기록한다. `verify_outer.py`는 0.5m를 넘긴 간격이면 실패한다. 기록이 남아 있다면 새 패치가 필요한지 확인한다. 실제 2단계·3단계 검증에서는 패치 포함 후 잔여 간격이 없었다.

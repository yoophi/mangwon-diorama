# 망원역 인접 구역의 지역 자료 갱신

expansion/local 디렉터리에서 연구용 Python 가상환경을 사용한다. RADIUS는 기존 중앙 구역에서 바깥 방향으로 몇 칸 떨어졌는지 나타낸다. 값이 2이면 16개, 3이면 24개 구역을 처리한다. 정사각형의 바깥 한 줄만 선택한다. 런타임에 이전 구역의 파일을 덮어쓰지 않도록 ID 목록을 먼저 확인한다.

```sh
export RADIUS=3
../../research/.venv/bin/python -c 'from rings import *; print(*blocks)'
../../research/.venv/bin/python rings.py trees
../../research/.venv/bin/python inspect2.py
../../research/.venv/bin/python shortlist.py
```

- 가로수는 research/street.xlsx에서 가져온다. 수종이나 자료 형식이 추가되면 missing.py에서 누락된 표기를 확인하고 species.js의 프로필을 갱신한다. 시설물은 수목에서 제외한다.
- inspect2.py는 구역별 ../geo/{id}.json 또는 4분할 OSM 데이터가 내려올 때까지 대기한다. 관측 자료는 research/traffic.xlsx를 읽는다. 이 원본이 바뀌었다면 local.py traffic으로 station_cache.json을 먼저 갱신한다.
- shortlist.py는 확인할 후보만 추린다. inventory/{id}.json에서 원본 ID와 카테고리를 확인하고 select{RADIUS}.json에 구역별 선택 목록을 기록한다. 교통 승강장과 자전거 대여소는 명소 후보에서 제외한다. 새 구역의 동명 도로, 지역별 대체 측정소가 적절한지 rings.py의 매핑을 검토한다.

```sh
../../research/.venv/bin/python missing.py
../../research/.venv/bin/python rings.py flow landmarks
../../research/.venv/bin/python rings.py caps
../../research/.venv/bin/python validate.py
```

caps는 각 구역의 buildings.json과 trees.json 두 파일이 만들어진 뒤 canopy.json을 계산한다. 건물 외곽을 나중에 보완했다면 validate.py를 다시 실행해 수관을 재계산하고 LOCAL{RADIUS}.md를 갱신한다. checks{RADIUS}.json에는 명소별 가장 가까운 건물까지의 거리와 속성을 기록한다. 부지 내부 공터나 녹지에 표시되는 지점은 건물에 일치하지 않을 수 있다. 사용자 지도 데이터는 ../data/{id}/ 의 trees.json, canopy.json, extra.json, flow.json 네 파일이다. 서울시 화장실, 역, 공원 등은 별도 guide.json을 사용한다.

atlas_check.py를 같은 RADIUS로 실행하면 중앙 구역부터 현재 테두리까지 묶어 검사한다. 강남은 이 검사에서 제외된다. 가로수 좌표와 대표 지점의 출처가 여러 구역에 겹치는지 확인하며, 주요 명소 개수는 중앙 구역을 제외한 extra.json에 한정한다.

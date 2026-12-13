# 재현 절차

작업 위치는 expansion/geo이며 기존 research/.venv 가상환경을 사용한다. research/osm.json, research/22586.csv, mangwon-diorama/public/{map,land}.json, expansion/data/*/buildings.json이 필요하다. 서울시 화장실 원본과 OSM 중간 자료는 배포하지 않는다.

1. common.py로 원본 지도 조각을 받고 rels.py로 불완전한 다중 다각형을 보완한다. 기존 원본이 있으면 다시 요청하지 않는다.
2. dem.py로 지도 투영 좌표별 표고 격자를 만들고 extract.py로 기본 지도, 시설, 토지 정보를 블록별로 저장한다.
3. center.py로 중앙 수면만 교체한 토지 파일을 만들고 fix.py, seam.py, safe.py로 지형 보정, 접합, 수목 및 라벨 필터를 적용한다.
4. verify.py로 물, 길, 지형의 경계와 형상, 수목 충돌, 시설을 검사하고 table.md를 갱신한다.

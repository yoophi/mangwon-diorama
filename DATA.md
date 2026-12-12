# 망원동 지도 데이터

가공 지도 데이터 public/map.json은 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)와 [Overture Maps](https://overturemaps.org/attribution/) 자료에 기반하며 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공한다. 지도 위 건물 4,799개 가운데 453개는 보완용 추정 모형이다. 바닥 지도가 실측을 대체하지 않는다.

기준점은 북위 37.5552°, 동경 126.9035°다. 좌표는 동쪽 x, 남쪽 z이고 단위는 미터다. terrain은 [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)를 재표본화한 북쪽부터 남쪽 순의 129 × 129 표고 배열이다. 건물 테이블은 윤곽, 모형 층수, 분류 순으로 기록한다.

public/land.json은 OSM에 기록된 토지 이용 및 시설 경계와 모형의 한강 수면을 합친 112개 다각형을 담는다. ODbL 1.0이 적용된다. 주거, 상업·시장, 학교, 공원·녹지, 체육·놀이, 주차장, 공공시설, 수면으로 구분한다. 나머지는 미분류다. 이 구분은 실제 법정 용도지역을 나타내지 않는다.

Python 3과 Pillow를 설치한 환경에서 프로젝트 루트의 `python3 scripts/paint.py`로 지형 바탕색을 다시 그린 뒤 빌드할 수 있다.

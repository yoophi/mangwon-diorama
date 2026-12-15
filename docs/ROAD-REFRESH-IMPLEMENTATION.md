# 서울 가상 투어 도로 갱신 적용 기록

2026-12-15 KST · [원자료 조사와 이용 조건](ROAD-DATA-REFRESH.md) · [기존 지형 보정](ROAD-GRADES.md)

## 1. 원본 식별과 선형 갱신

[OSM 기여자와 ODbL](https://www.openstreetmap.org/copyright) · Geofabrik 한국 복제 번호 4520에서 4523까지. 마지막 상태는 2026-12-14 21:21:21 UTC다. 가공한 지도 색인과 변경 자료는 ODbL로 제공한다. 자동차 외 보행로와 자전거길도 포함한다. 터널과 면 도형은 대상에서 뺐다.

- 서울 304구역의 202,500행 중 192,689행을 원래 순서대로 자르고 0.35 m 단순화한 OSM 좌표와 대조했다. 좌표열, 진행 방향, 도로 종류, 기존 이름을 확인해 후보가 하나인 경우만 [way ID](../scripts/road-ids.json)를 기록했다. 0은 미확정이다. 별도 강남 지도는 1,397행 중 837행이 일치했다.
- [변경 목록](../scripts/road-review.json)은 way별 상태, 도로명, 구역별 원본 행과 잘린 부분 순번, 판정을 담는다. 두 추출본 사이의 추가 14개, 이탈 2개, 변경 523개에는 보행로 등이 들어간다. 조사 당시 차량 도로만 집계한 수치와 범위가 다르다.
- [빌드 적용분](../scripts/road-changes.json)은 **선형 10행과 반포대교 명칭 4행**이다. 양 끝점, 공유 정점, 잘린 선 수, 방향, 교량과 층이 유지되고 두 선 사이의 하우스도르프 거리가 8 m 이내여야 한다. 경부고속도로와 강변북로의 분할·접속 변경은 검토 목록에 남겼다. 원본 파일을 수정하거나 삭제한 행은 없다.
- 원본 도로 배열 해시가 달라지면 빌드가 중단된다. 원본 교체 시 새 기준 PBF를 확인하고 색인과 부가 자료를 함께 재생성한다. 해시만 갱신해 검사를 우회하면 안 된다.

## 2. 차로와 진행 방향

[표준노드링크 2026년 12월 1일판](https://www.its.go.kr/opendata/opendataList?service=nodelink)으로 7개 간선도로를 대조했다. 중심선 15%, 50%, 85% 지점에서 방향별 거리가 모두 10 m 이하이고, 중간 접선 내적이 0.94 이상이며, 진행 거리와 차로당 폭이 타당한 후보를 선별했다. 평균 거리 차가 2 m 미만인 복수 후보는 제외했다. 방향은 기존 OSM을 유지하고 한 방향만 확인된 양방향 도로는 보충하지 않았다.

| 도로 | 조건 충족 행 | 기존 차로 수 누락을 보충한 행 |
|---|---:|---:|
| 영동대로 | 15 | 13 |
| 사평대로 | 10 | 9 |
| 양재대로 | 34 | 29 |
| 강변북로 | 63 | 11 |
| 경부고속도로 | 59 | 1 |
| 올림픽대로 | 53 | 0 |
| 동부간선로 | 47 | 0 |
| 합계 | 281 | 63 |

폭이나 OSM 값과 충돌한 119행은 국토부 값으로 교체하지 않았다. 국토부 도형과 원본 링크 ID 대조표는 로컬 검토용이다. 저장소에는 [검증한 행의 구분](../scripts/road-lane-checks.json)과 렌더링에 쓸 모델 값을 기록했다. 차로의 실제 경계와 회전 차로는 측량하지 않았다. 양방향 짝수 차로에 별도 근거가 없으면 반씩 나누고, 홀수 차로의 방향을 모르면 기존 폭 기준을 유지한다.

서울 7,453행과 별도 강남 34행에 차로가 적용된다. 차선 위치와 차량의 횡방향 위치는 같은 계산을 사용한다. 망원역 전용 버스·택시 경로는 수동 배치를 보존한다. 상세 지도에서 차선을 표시하며 먼 시점은 기존 단순화를 유지한다.

## 3. 높이 확인 대상

[국토지리정보원 정밀도로지도](https://www.data.go.kr/data/15059912/fileData.do)의 실제 서울 도엽은 확보하지 못했다. 이번 변경으로 실측 Z를 새로 적용한 구간은 0개다. 현재 지형 완만화와 기존 고가 상판을 유지한다.

| 시범 노면 | 구역과 행 | OSM way |
|---|---|---:|
| 양재대로 본선 | x8z4 · 39 | 275632554 |
| 같은 위치의 연결로 | x8z4 · 145 | 522341591 |
| 올림픽대로 | x2z2 · 13 | 525856592 |
| 동부간선로 | x8z-1 · 1624 | 1455063489 |

[높이 검사](../scripts/road-z.py)는 A2_LINK의 PolyLineZ, PRJ, 측량일과 기준 근거를 확인한다. 현재 입력은 KVD1964 정표고 m로 확인한 자료만 받는다. 모든 값이 0인 선, 비정상 높이, 너무 짧은 선분, 경사 25% 초과, 여러 차도와 겹치는 후보는 제외한다. 수평 좌표계에서 수직 기준을 추론하지 않는다. 출력 좌표 순서는 앱과 같은 동쪽 x, 표고 y, 남쪽 z다. 합성 SHP로 양재대로 본선 식별과 메타데이터 누락 거부를 시험했다. 실제 적용 전 측량 기준, 상하부 구조, 차선과 연결부를 별도로 검토해야 한다.

## 4. 도로 시설과 회귀 검사

- OSM 4523 횡단보도와 신호 노드를 지상 도로에 대조했다. 1.1 m 이내로 맞는 노드만 사용하고 4 m 이내 중복과 고가 상판 방향에 해당하는 항목을 제외했다. [서울시 횡단보도](https://data.seoul.go.kr/dataList/OA-15554/S/1/datasetView.do)의 2021년 첨부 A004_A 폴리곤과 현재 노드가 일치하는 763건에서 폭을 추정했다. 이 값은 고가 필터 전 집계다. 나머지는 기본 3 m다. 신호 기둥은 도로 옆으로 옮긴 추정 위치이며 신호 주기 연동은 없다.
- 서울 304구역에 횡단보도 10,716건, 신호 모형 5,114개, 방호울타리·콘크리트 분리 시설 111개 짧은 선분이 들어간다. 독립 강남은 횡단보도 69건과 신호 25개가 겹친다. 같은 시설을 두 지도에서 집계한 경우 두 번 세지 않는다. 울타리를 모두 중앙분리대로 간주하지 않는다.
- [전체 검사](../scripts/audit-road-network.js)는 원본 행, 공유 정점과 양 끝 방향, 지상과 고가의 구분, 상세 조각 4,864개의 높이와 차로·교통 ID, 기둥과 울타리의 소유 조각 수를 검사한다. 궁궐·구청 등 기존 지표 처리 후의 높이를 비교한다. 573개 인접 경계, 산책·자전거·간판과 교량은 기존 테스트도 함께 실행한다. 모든 교차로를 육안 검사하거나 모든 간판의 방향을 재측량하지는 않았다.
- 경사 표본에서 폭 6 m 이상 도로의 초과 건수는 직전과 같았다. 폭 4~6 m 도로에서 횡경사 초과는 84,228 → 84,224건, 종경사 초과는 28,887건 유지, 급변은 9,510 → 9,509건이다. 표본도 3개 감소했다. 양재대로 산지의 높은 횡경사는 미해결이다.

## 5. TOPIS와 정적 배포 분리

[서울시 서비스링크 보간점](https://data.seoul.go.kr/dataList/OA-15060/S/1/datasetView.do) 2025년판을 EPSG:5181로 변환했다. 서울 도로 7,159행과 독립 강남 53행에 방향별 링크를 연결했다. 중복을 제거한 3,726개 링크는 위치 기반 후보이며 실시간 수신 건수가 아니다. [소통 정보 API](https://data.seoul.go.kr/dataList/OA-13291/A/1/datasetView.do)에서 분당수서로 1220003800의 샘플 XML 수신과 파싱을 확인했다.

운영 피드가 설정되지 않은 공개 사이트는 기본 모형 속도를 사용한다. 수집기와 앱을 다음과 같이 분리했다.

1. 서버 측에서 서비스 키를 SEOUL_OPEN_API_KEY로 주입하고 TOPIS_LINKS에 매핑된 링크 1~30개를 쉼표로 지정한다. 공식 엔드포인트가 HTTP여서 전송 구간에서 키가 노출될 수 있다. 안전한 전송 경로를 갖추기 전에는 운영 키를 넣지 않는다. 수집기는 TOPIS_ALLOW_HTTP=1인 경우에만 이 방식으로 호출한다.
2. 쓰기 전용 작업 경로에서 아래 수집기를 실행한다. 한 차례 실행할 때 유효한 응답을 모아 traffic.json을 원자적으로 교체한다. 5분 주기 실행과 공개 HTTPS 호스팅은 별도 운영 설정이다. 응답에는 수집 시각 fetchedAt과 방향별 kmh만 필요하다. 요청 URL과 키는 로그·저장소에 기록하지 않는다.
3. 공개 JSON 주소를 Pages 저장소 변수 TRAFFIC_FEED에 지정해 한 번 빌드한다. 이후 속도 변경에는 지도 재배포가 필요 없다. 교차 출처이면 지도 도메인을 허용한다. 서울 실시간 모드에서 5분마다 읽고 10분 이상 지난 값과 샘플은 거부한다. 수동 시각·피드 오류·누락 구간은 기존 속도로 돌아간다. 차량 밀도는 기존 시간대 자료를 사용한다.

## 재현

로컬 작업 경로에 previous.osm.pbf, synced.osm.pbf, its.zip, cross.zip, vertex.xlsx를 준비한다. 원본과 비공개 대조표는 배포하지 않는다. 수집기 샘플은 운영 파일과 다른 이름으로 쓴다.

```sh
R="$PWD/.openai/roads"
run_road_python() {
  uv run --no-project --with osmium --with shapely --with pyproj --with pyshp --with openpyxl python "$@"
}
run_road_python scripts/road-refresh.py extract "$R/previous.osm.pbf" "$R/previous.json"
run_road_python scripts/road-refresh.py extract "$R/synced.osm.pbf" "$R/latest.json"
run_road_python scripts/road-refresh.py dividers "$R/synced.osm.pbf" "$R/medians.json"
run_road_python scripts/road-refresh.py index "$R"
run_road_python scripts/road-refresh.py pilot "$R"
run_road_python scripts/road-refresh.py align "$R"
npm test
node scripts/audit-road-grades.js
(cd "$R" && node ../../scripts/traffic-feed.js --sample)
```

실제 높이 자료가 있을 때 metadata.json의 vertical, unit, surveyDate, evidence 값을 출처와 대조한 후 실행한다.

```sh
run_road_python scripts/road-z.py "$R/A2_LINK.shp" "$R/metadata.json" > "$R/check-z.json"
```

## 정밀도로지도 표고 변환 검증 추가

2026-12-15 · 기존 4개 지점에 현충로 x3z3 행 202를 추가했다. [국토정보플랫폼 정밀도로지도](https://map.ngii.go.kr/ms/pblictn/preciseRoadMap.do)에서 서울동작·서울생활권 배포 목록을 확인했다. 다운로드에는 로그인이 필요하며 실제 범위와 측량일은 확인하지 못했다. 이번에 실측 표고를 적용한 구간은 **0개**다.

[국토지리정보원 고시 제4조](https://www.law.go.kr/LSW/admRulInfoR.do?admRulSeq=2100000229524)에 따라 원본 수직 기준과 변환 근거를 확인한다. 기존 KVD1964 정표고는 그대로 읽는다. 타원체고라면 [PROJ 수직 격자 변환](https://proj.org/en/stable/operations/transformations/vgridshift.html)으로 지오이드고를 차감한다. 지오이드고를 미터로 담은 호환 GTX·GeoTIFF 격자를 별도로 준비한다. 수평 좌표계만 보고 높이 기준을 지정하지 않는다.

- 공통 메타데이터는 `unit` m, `surveyDate` ISO 날짜, `evidence` 측량 근거이며 `vertical`은 KVD1964 또는 ellipsoidal이다.
- 타원체고에는 `target` KVD1964, `geoidModel` 명칭과 판, `gridSha256` 해시, `controls` 검증점 배열이 필요하다. 각 검증점은 경도·위도·타원체고·확인된 표고 순이다. 독립 검증점 오차가 0.1 m를 초과하거나 적용 범위를 벗어나면 변환을 중단한다. 이 허용치는 프로젝트 검사 기준이다.
- 검증기는 검토용 후보만 출력한다. 공개 배포 조건과 해당 차도의 상·하부 구분, 기존 지형의 수직 기준, 접속부 단차를 확인한 후 적용한다. 합성 자료를 지도에 반영하지 않는다.

```sh
run_road_python scripts/test-road-z.py
run_road_python scripts/road-z.py "$R/A2_LINK.shp" "$R/metadata.json" \
  --geoid-grid "$R/geoid.gtx" > "$R/check-z.json"
```

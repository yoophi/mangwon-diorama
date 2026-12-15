# 서운로 122 삼성서초가든스위트

[서울 전역에서 정면 보기](https://yoophi.github.io/seoul-tour/#v=10817,59,6730,-1.18,0.435,300) · [선택한 시점](https://yoophi.github.io/seoul-tour/#v=11069.72008,26.49242,6535.29421,-0.81076,0.58781,723.65951) · [서초 구역](https://yoophi.github.io/seoul-tour/atlas.html#x5z3) · [강남대로 구역](https://yoophi.github.io/seoul-tour/atlas.html?gangnam)

## 한 윤곽에 세 동이 있는 이유

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html)의 건물 34021397은 서초구 서초동 1326의 공동주택이다. 서운로 동쪽, 강남대로55길과 강남대로53길 사이에 있다. 서남쪽 서운중학교 1080번, 동쪽 우성아파트 759번과 구분했다. 원본에는 4층만 기록되어 전체가 13.2 m로 표시됐다.

[서울시 건축물대장 표제부 OA-22424](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)에서 서운로 122의 주건축물 세 건을 확인했다. [건축공간연구원에 공개된 삼우설계 설명과 전경](https://www.aurum.re.kr/Bits/BuildingDoc.aspx?num=253&tb=S)은 곡선형 주거동 두 동과 원형 커뮤니티 시설을 구분한다. [OpenStreetMap의 원형 건물](https://www.openstreetmap.org/way/606127873)에 기록된 70 m는 대장 및 사진과 맞지 않아 채택하지 않았다.

| 동 | 표제부 ID | 지상층 | 대장 높이 | 대장 건축면적 | 윤곽 분할 면적 |
|---|---|---:|---:|---:|---:|
| 1동 | 1023117229 | 23 | 84.6 m | 902.73 ㎡ | 북측 909.40 ㎡ |
| 2동 | 1023117228 | 23 | 84.6 m | 1,135.31 ㎡ | 남측 1,141.74 ㎡ |
| 3동 | 1023117230 | 4 | 20.4 m | 471.20 ㎡ | 중앙 474.03 ㎡ |

동별 위치는 건축면적과 윤곽의 굴곡을 근거로 추정했다. 76개 꼭짓점의 전체 윤곽 2,655.88 ㎡를 저층부에 사용하고, 세 부분 사이의 좁은 연결부는 저층에만 남겼다. 서울시 윤곽은 건축면적 산정선과 다를 수 있다.

## 표현과 한계

삼우설계가 밝힌 GPC와 유리, 전경 사진의 계단식 상부와 [출입구 사진](https://hogangnono.com/apt/1JT4b)의 수평 띠창과 캐노피를 반영했다. 밝은 외벽, 청회색 창, 후면 계단실, 옥탑, 난간과 조명은 시각적 재구성이다. 5.4 m 연결부, 17·19·21층 위의 후퇴 폭, 창 간격과 출입구 위치는 실측하지 않았다. 옥탑을 포함한 최고점을 대장 높이에 맞췄다. 지하 시설과 내부 정원은 생략했다.

서울시 공개 자료는 출처를 표시하고 대상에 필요한 수치만 기록했다. 외부 사진과 도면은 재배포하지 않는다. 도로와 보조 대조 자료는 [OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)에게 귀속된다.

## 배치와 검증

- 서울 전역 및 서초 구역의 `x5z3:726`과 독립 강남 지도의 `gangnam:717`은 월드 좌표로 옮겼을 때 2,654.21 ㎡가 겹친다. 각 지도에서 원본 행 순서와 주택 레이어를 보존하고 `garden-suite` 하나만 그린다.
- 외곽 256점의 지면 중앙값은 각각 22.38 m와 21.78 m다. 지형 표본에 맞춰 기초를 각각 4 m와 3 m 내렸다. 현장 측량값은 아니다.
- 빌드 후 Shapely 2 환경에서 `python3 scripts/garden_suite.py`를 실행한다. 선택 인자로 표제부 CSV를 주면 동명·면적·층수·높이를 대조한다. 두 실행 결과는 바이트 단위로 같았다.
- LOD 1, 1.5, 2, 3에서 각각 292, 1,380, 7,508, 14,698개 삼각형을 사용한다. `node scripts/check-roofs.mjs garden-suite`에서 지붕 충돌은 없었다. 구역 지도는 고정 상세 모형을 확대·축소한다.

| 변경 전 | 적용 후 | 야간 |
|---|---|---|
| ![기존 4층](../research/evidence/garden-suite/before.jpg) | ![서운로 쪽 전경](../research/evidence/garden-suite/day.jpg) | ![야간](../research/evidence/garden-suite/night.jpg) |

최종 빌드와 테스트 275개가 통과했다. Chrome에서 서울 전역 네 단계마다 모형 ID가 한 번씩 나타났고 주택·지형 전환과 검색 이동을 확인했다. [사평역 구역 낮](../research/evidence/garden-suite/dayx5z3.jpg)과 [강남대로 구역 밤](../research/evidence/garden-suite/nightgangnam.jpg)에서도 확대·축소와 별칭 검색을 확인했다.

# 서초동 라이온미싱 부지 공장동

[마당에서 바라본 공장](https://yoophi.github.io/seoul-tour/#v=10520.93,22.49,6602.3,2.35,0.77,107.55556) · [요청한 시점](https://yoophi.github.io/seoul-tour/#v=10794.17153,26.49242,6434.91789,-0.81076,0.58781,723.65951)

## 대상과 경계

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html)의 OBJECTID 34027584는 서초동 1323-1의 ㄴ자형 공장이다. [서울시 고시 제2025-48호](https://urban.seoul.go.kr/UpisArchive/DATA/PM/pdf/11650TTC202408290007/%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C_%EC%A0%9C2025-48%ED%98%B8_%EA%B3%A0%EC%8B%9C.pdf#page=22)의 라이온미싱 부지 일대와 [서초대로70길 6 건물 정보](https://heyzip.kr/building/1165010800113230001)를 대조했다. 지도에는 건물 이름이 비어 있어 지번과 부지 이름으로 검색명을 정했다. 현재 업체명이나 가동 여부는 확인되지 않았다.

- 서초대로 남쪽, 서초대로68길과 70길 사이에 있다. 북쪽 1430번과 남쪽 646번 사이에서 동쪽으로 열린 안마당을 감싸고 있다. 길 건너 2694번 롯데칠성음료 건물과 구별된다.
- [OpenStreetMap 1042249051](https://www.openstreetmap.org/way/1042249051)은 252번과 2680번을 함께 감싼다. 두 지도 윤곽 사이의 간격이 약 1 cm라서 가까운 윤곽을 일괄 병합하면 옆 건물까지 대체한다. 같은 필지의 2679·2680·3043번과 옆 필지 646번을 그대로 유지했다.
- 서울 전체 및 사평역 구역 `x5z3[252]`와 강남 독립 지도 `gangnam[1384]`가 각각 `lion-factory` 한 동에 대응한다. 두 원본 윤곽의 교집합 / 합집합은 99.82%다. 서울 지도 원본의 일곱 꼭짓점을 사용했고 714.09 ㎡ 원본과 모형의 일치율은 99.96%다. 행 순서와 걷기 충돌 윤곽, 기타 건물 레이어를 보존했다.

## 대장과 추정의 구분

[서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)와 [층별개요](https://data.seoul.go.kr/dataList/OA-22425/S/1/datasetView.do)의 일련번호 1023114284를 연결했다. 1972년 철근콘크리트 공장, 지상 2층·지하 1층, 연면적 1,274.75 ㎡다. 높이 0은 미상으로 처리했다.

| 대장 층 | 면적 | 층별개요 번호 | 모형 반영 |
|---|---:|---|---|
| 지하 1층 | 112.99 ㎡ | 1023177822 | 내부 생략 |
| 지상 1층 | 971.97 ㎡ | 1023177823 | 같은 대장 정보가 여러 윤곽에 붙어 있어 252번의 지도 외곽만 사용 |
| 지상 2층 | 189.79 ㎡ | 1023177824 | 면적을 맞춰 10.7 × 17.7374 m의 상부를 동쪽 날개에 배치 |

**2층 위치와 모형 최고점 8.6 m는 추정이다.** 대장에는 층별 도형과 높이가 없다. 2층 면적을 252번 한 동에 배정한 것은 모형 제작상의 가정이다. 작업장 벽 높이 4.8 m와 상층·난간 3.8 m를 합했다. 기존 자동 추정은 6.9 m였다.

[Esri 영상 서측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/203161/447133)과 [동측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/203161/447134), [매일경제의 부지 현장 사진](https://v.daum.net/v/20250803175406541)을 대조했다. 회색과 녹색 지붕, 낮은 건물과 마당의 배치를 참고했다. 사진에서 252번의 각 입면을 단독으로 판독하기 어려워 완만한 금속 덮개, 채광판, 녹색 평지붕, 창과 셔터·차양은 추정해 구성했다. [개발 계획 조감도](https://v.daum.net/v/20260220102650317)는 반영하지 않았다. 외부 영상·사진은 대조에만 사용했다. 도로 및 보조 지도는 [OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright) 출처다.

## 재현과 검증

빌드 후 Shapely 2 환경에서 `python3 scripts/lion_factory.py`로 재생성한다. 선택 인자로 표제부와 층별개요 CSV를 순서대로 넘기면 대장 수치도 검사한다. 두 번 실행한 JSON이 바이트 단위로 일치했다.

- 둘레 256곳 지면은 전체 지도 16.06~21.34 m, 강남 지도 16.22~19.20 m다. 기준 지면은 각각 18.49 m와 18.11 m, 기초 깊이는 5 m와 4 m다. 지형은 변경하지 않았다.
- LOD 1 / 1.5 / 2 / 3의 삼각형 수는 125 / 305 / 949 / 2,327개다. `node scripts/check-roofs.mjs lion-factory`에서 네 단계 모두 지붕 겹침 후보가 없었다.
- 빌드와 전체 테스트 286개 통과. 일반 건물 저·중·상세 데이터에 중복이 없고 전체 지도 표시 폭 300 m에서 약 9.2 km까지 왕복한 19개 시점마다 한 동만 나타났다. 검색, 지형·기타 건물 레이어 전환 및 복귀를 확인했다.
- [요청한 LOD 2](../research/evidence/lion-factory/talluser.jpg)와 [마당 근접](../research/evidence/lion-factory/day95.jpg), [사평역 낮](../research/evidence/lion-factory/dayx5z3.jpg), [강남대로 밤](../research/evidence/lion-factory/nightgangnam.jpg)을 확인했다. 두 구역은 상세 모형이 고정되며 낮과 밤에 각각 검색 결과 한 건, 확대·축소와 지면 접합을 확인했다.

| 기존 | 같은 시점의 개선 결과 | 야간 |
|---|---|---|
| ![변경 전](../research/evidence/lion-factory/before150.jpg) | ![변경 후](../research/evidence/lion-factory/after150.jpg) | ![밤](../research/evidence/lion-factory/night147.jpg) |

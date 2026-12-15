# KCC 서초사옥 별관동

[선택 시점](https://yoophi.github.io/seoul-tour/#v=10628.18376,14.75799,6234.25801,-2.54879,0.39326,723.65951) · [동쪽 입면 보기](https://yoophi.github.io/seoul-tour/#v=10248.56,18.31,5840.24,2.26,0.57,89.62963)

## 대상과 제원

서초구 사평대로 334-2(서초동 1301)의 건물 한 동이다. 사평대로 남측의 오목한 8점 윤곽, 동쪽 진입로와 남동쪽 래미안 서초스위트 556번, 동쪽 본사 210번을 대조했다. [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 객체 34022740의 명칭과 철골구조, 2020년 사용승인, 연면적이 일치한다.

| 자료 | 확인한 정보 |
|---|---|
| [건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) 10231100283595 | 주건축물, 일반철골구조, 사무소와 직장어린이집, 지상 2층, 지하 0층, 높이 9.4 m, 건축면적 464.23 ㎡ |
| [층별개요](https://data.seoul.go.kr/dataList/OA-22425/S/1/datasetView.do) 10231100197619·10231100197620 | 1층 460.53 ㎡, 2층 451.03 ㎡, 합계 911.56 ㎡. 두 행의 용도는 사무소 |
| 서울시 지도와 타일 | 서울시 476.52 ㎡, 사평역 x5z3 1769번 476.11 ㎡, 강남대로 gangnam 823번 476.18 ㎡. 대장 면적과 약 2.6% 차이가 있어 원래 지도 윤곽을 유지 |
| 모형 | kcc-annex 한 개, 상업·업무 레이어와 원본 인덱스 유지. 회전 사각형 36.02 × 14.24 m. 높이 9.4 m에 지붕 테두리 포함 |

[컬러디자인센터](https://kcccolorndesign.com/entry/KCC-컬러디자인-센터)와 [KCC글라스의 어린이집 이전 안내](https://homeccflooring.com/kr/mo/support/newsView.do?currentPage=5&idx=45&searchCountry=ko&searchKey=&searchValue=)를 표제부와 대조했다. [카카오맵 동쪽 2022년 9월](https://map.kakao.com/?panoid=1156477050&pan=252&zoom=-1&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=504353.0&urlY=1112009.0)에서 회색 패널과 안으로 들어간 입구, 연두색 연결부, 돌출 세로창 6개, 차양과 잔디마당을 확인했다. [북서쪽 2024년 4월](https://map.kakao.com/?panoid=1180453107&pan=126&zoom=-1&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=504250.0&urlY=1112031.0)에서 붉은색 2층 발코니와 서쪽 상부 창을 대조했다. 거리뷰는 관찰용으로만 사용했다. 도로 자료는 [© OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)에서 왔다.

**추정 범위** · 입면 색, 입구 깊이, 창 치수, 남측 창 배열, 지붕 설비, 마당 단차와 야간 조명은 표현용이다. 내부는 생략했다. 북쪽을 가로지르는 기존 보행선 일부가 건물과 겹치며 도로 및 보행 데이터는 유지했다. 둘레 256점의 지형 높이는 각각 10.05~15.87 m와 10.71~15.83 m다. 출입구 쪽의 지형 표본을 기준으로 15.31 m와 15.32 m에 놓고, 낮은 서쪽에서 기초가 뜨지 않게 각각 7 m와 6 m를 내렸다. 지면은 측량값이 아니다.

## 검증

빌드 후 Shapely 2 환경에서 `python3 scripts/kcc_annex.py`를 실행한다. 표제부 CSV 경로를 인자로 주면 제원도 확인한다. 재생성 두 번의 결과가 일치했다. `npm run build`와 `npm test` 290개가 통과했다. `node scripts/check-roofs.mjs kcc-annex` 겹침 후보 0개, LOD 1·1.5·2·3 삼각형은 266·538·2,654·2,946개다.

서울 전역 확대·축소 19개 시점에서 각 1개, 일반 모형 청크에서 0개를 확인했다. 검색 이동과 상업·업무 및 지형 레이어 복귀를 점검했다. 구역 지도는 고정 상세 단계에서 확대·축소했다. [사평역 낮](../research/evidence/kcc-annex/dayx5z3.jpg) · [밤](../research/evidence/kcc-annex/nightx5z3.jpg) · [강남대로 낮](../research/evidence/kcc-annex/daygangnam.jpg) · [밤](../research/evidence/kcc-annex/nightgangnam.jpg)

| 변경 전 | 변경 후 | 야간 |
|---|---|---|
| ![기존](../research/evidence/kcc-annex/before113.jpg) | ![입면](../research/evidence/kcc-annex/after113.jpg) | ![야간](../research/evidence/kcc-annex/night147.jpg) |

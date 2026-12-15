# 코오롱스포렉스 서초점 신관

[신관 출입구와 테니스장 지붕](https://yoophi.github.io/seoul-tour/#v=10586,40,6883,2.52,0.63,147) · [선택한 시점](https://yoophi.github.io/seoul-tour/#v=11069.72008,26.49242,6535.29421,-0.81076,0.58781,723.65951) · [사평역 구역](https://yoophi.github.io/seoul-tour/atlas.html#x5z3) · [강남대로 구역](https://yoophi.github.io/seoul-tour/atlas.html?gangnam)

## 같은 주소의 두 건물

서울 서초구 서초대로70길 32의 남쪽 건물을 교체했다. [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html)의 건물명·지번·층수·연면적을 [서울시 건축물대장 표제부 OA-22424](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)와 대조했다.

| 항목 | 남쪽 신관 | 북쪽 건물 |
|---|---|---|
| 서초동 지번 | 1324-14 | 1324-2 |
| 서울시 OBJECTID | 34162446 | 34027606 |
| 대장 ID | 1023114293 | 1023114285 |
| 지상 / 지하 | 5층 / 1층 | 4층 / 3층 |
| 연면적 | 9,776.09 ㎡ | 9,467.27 ㎡ |
| 대장 높이 | 0으로 기록된 미상 값 | 19.2 m |
| x5z3 / gangnam 행 | 1886 / 3980 | 2693 / 1406 |
| 처리 | 공통 추정 16.4 m → 전용 모형 약 31 m | 기존 모형 유지 |

신관은 경부고속도로 동쪽, 서초대로70길 서쪽, 서운로15길 북쪽에 있다. 북쪽 건물과 마주 보는 돌출된 곡면 로비, 동쪽의 280·2315·3068번 주택과 지도 경계를 확인했다. [한국관광공사의 신관 설명](https://korean.visitkorea.or.kr/detail/ms_detail.do?cotid=4c91e36e-14d0-4f45-ad19-e8417f025280)과 지상·지하 층수가 일치한다. OpenStreetMap의 [스포렉스 도형](https://www.openstreetmap.org/way/606127878)은 북쪽에 있고 [남쪽 도형](https://www.openstreetmap.org/way/606577875)은 유치원으로 표시되어 있다. 두 도형에 건물 높이가 없으며, 외곽선은 서울시 자료를 사용했다.

## 공개 자료와 추정 범위

- [운영사 층별 안내](https://seocho.sporex.com/sub_intro2/floor.php)는 2층 어린이체육관의 내부 높이 15 m, 1~3층 골프 타석과 상부 테니스장 3면을 명시한다. [운영사 프로그램 사진](https://seocho.sporex.com/sub_intro2/program.php)에서 아치형 구조와 천창, 골프 타석의 개방된 면을 확인했다.
- **건물 최고점 31 m는 추정값이다.** 1층 4 m, 체육관 내부 15 m, 바닥 구조 0.5 m, 실내 테니스장과 지붕 11.5 m를 합산했다. 체육관 내부 높이 외에는 층고와 지붕 높이를 실측하지 못했다. 지하층은 높이에 넣지 않았다.
- [신관 출입구 사진](https://blog.naver.com/die_madchen/223184458842)의 밝은 곡면 벽과 유리문, 파란 신관 글자, 적색 매트, 옆 건물 면의 옅은 분홍색 패널과 청색·황색 띠를 참고했다. [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer)에서 연녹색 지붕과 동쪽 채광 구간을 대조했다. 항공영상의 촬영일은 확인하지 못했다.
- 지붕 곡률과 채광창 폭, 로비 돌출부의 층별 창 배열, 마감 색과 야간 점등은 추정이다. 골프 타석은 건물 면에만 표현했다. 외부 골프망과 연습장 부지, 지하 수영장, 향후 개발 계획은 이번 건물 모형에 포함하지 않았다.
- 외부 사진과 영상 원본은 저장소에 포함하지 않았다. 보조 대조 및 도로 자료는 [OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright) 출처다.

## 지도 연결과 검증

- 서울시 지도 외곽 면적 2,111.17 ㎡와 대장 건축면적 1,990.4 ㎡의 차이는 약 6.1%다. 지도 위치를 유지하기 위해 원본 29개 꼭짓점을 기준으로 했다. 독립 강남 지도의 윤곽과 겹치는 면적은 2,110.13 ㎡다.
- 각 지도에서 `sporex-seocho`가 한 행만 대체한다. 원본 행 순서와 기타 건물 레이어를 유지했다. 지형 외곽 256개 표본에서 기준 지면과 기초 깊이는 서울 전역 26.41 m / 3 m, 강남 25.44 m / 4 m로 계산했다.
- 빌드 후 Shapely 2 환경에서 `python3 scripts/sporex.py`를 실행한다. 선택 인자로 표제부 CSV를 전달해 두 필지의 건축면적·연면적·층수·높이를 확인할 수 있다. 두 실행의 출력 파일은 바이트 단위로 일치했다.
- LOD 1, 1.5, 2, 3에서 각각 111, 1,126, 6,256, 8,320개 삼각형을 사용한다. 최고점은 지붕 부재를 포함해 모두 31 m다. `node scripts/check-roofs.mjs sporex-seocho` 검사에서 지붕 겹침은 없었다.

| 기존 남측 | 개선 남측 | 북동쪽 출입구 | 야간 |
|---|---|---|---|
| ![기존](../research/evidence/sporex/before.jpg) | ![남측](../research/evidence/sporex/south.jpg) | ![신관](../research/evidence/sporex/day.jpg) | ![밤](../research/evidence/sporex/night.jpg) |

최종 빌드와 전체 테스트 279개가 통과했다. 브라우저에서 기타 건물·지형 레이어와 검색 이동을 확인했다. 서울 전역에서 화면 폭 300 m에서 약 9.2 km까지 확대·축소한 19개 지점마다 신관이 한 번씩 나타났다. [요청한 LOD 2 화면](../research/evidence/sporex/talluser.jpg)은 가로로 긴 창에서 신관이 화면 아래로 벗어나 1,100 × 1,320 창으로 확인했다. [사평역 구역 낮](../research/evidence/sporex/dayx5z3.jpg)과 [강남대로 구역 밤](../research/evidence/sporex/nightgangnam.jpg)에서도 확대·축소를 확인했다. 구역 지도는 상세 모형을 고정하고 카메라 배율을 바꾼다.

# 서초대로 392 견본주택과 앞마당

[요청 시점](https://yoophi.github.io/seoul-tour/#v=10794.17153,26.49242,6434.91789,-0.81076,0.58781,723.65951)에서 선택한 건물 중심은 (10648.74, 6501.33) m다. 서초대로 남측, 서운로 서측에 있으며 북서쪽 진흥상가(1891), 동쪽 강남빌딩(2332), 서남쪽 ㄴ자 건물(2700)과 대조했다. [전시관 정면](https://yoophi.github.io/seoul-tour/#v=10655.65,27.97,6520.8,3.76,0.62,154.81481) 검색 이름은 ‘서초대로 392 견본주택’이다.

## 지도와 사진의 시점 차이

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 건물 번호 34014777에는 Tstation이라는 이름이 남아 있다. [도로명주소 자료](https://findby.co.kr/details/06618-116502121002-st-652befaf4e0223ae18040743)의 서초대로 392, 서초동 1322-4와 [롯데건설 견본주택 안내](https://www.lottecastle.co.kr/APT/AT00256/860/findmap/view.do)의 지번이 일치한다. [Esri World Imagery 서쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/203160/447135)과 [동쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/203160/447136)을 연이어 보면 도로 쪽에 차량들이 있고 큰 지붕은 뒤에 있다. 도로변의 옛 윤곽을 포장 구역으로 해석했다.

| 서울 전역·사평역 x5z3 | 강남대로 gangnam | 서울시 OBJECTID | 적용 |
|---|---|---|---|
| 681 | 156 | 34014777 | 1322-4의 8점 윤곽을 앞마당으로 사용 |
| 2322 | 1393 | 34027593 | 1322-5의 약 58 ㎡ 윤곽이 전시관 안에 들어가 일반 모형 생략 |
| 1489 | 3646 | 34125636 | 1322-5의 약 5 ㎡ 윤곽도 같은 방식으로 처리 |
| 2700 | 1394 | 34027594 | 1322-2의 독립 건물 유지 |

기존 세 행은 모두 기타 건물이고 층수와 높이가 비어 있다. 원본 파일과 인덱스를 그대로 두고 한 개의 `seocho-gallery`가 렌더링을 맡는다. 1322-5의 두 행은 **공간 중첩**을 이유로 처리했다. 필지 합병이나 철거 이력을 확인한 것은 아니다.

## 확인한 값과 추정한 값

- 서울시 원래 면적은 470.07 ㎡이고, 타일 윤곽은 각각 469.51 ㎡, 469.86 ㎡다. 전시관에는 약 5.56 m 뒤에서 시작하는 [갤러리L의 10개 꼭짓점](https://www.openstreetmap.org/way/606127879)을 사용했다. 지도상 면적은 약 1,458 ㎡다. 외곽선과 도로 자료는 [© OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)에서 왔다.
- [2019년 측면 사진](https://biz.newdaily.co.kr/site/data/html/2019/11/08/2019110800140.html)과 [2025년 정면 사진](https://www.mk.co.kr/news/realestate/11311357)에서 양쪽 어두운 외피, 중앙 유리면, 석재 하부와 출입구 차양을 확인했다. 분양 광고를 생략했다. 사진과 영상은 대조에만 썼다. 현재 운영 여부와 현장 변동은 미확인이다.
- [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) 확보본에서 1322-4 또는 서초대로 392와 일치하는 행을 찾지 못했다. 본번의 공장 제원은 적용하지 않았다. OSM에도 높이·층수가 없다. 기존 자동값 6.9 m는 옛 윤곽의 추정치다. **전시관 높이 23 m는 추정치**로, 정면 폭 약 29 m와 사진 속 높이 비율을 참고했다. 층수는 미상으로 유지했다. 후면 높이 18.8 m, 지붕 채광부, 창살 간격, 도장 색상, 조명, 주차선과 식재 위치도 표현을 위한 추정이다.
- 지형 표본에 맞춰 입구 기준을 서울 전역·사평역 19.97 m, 강남대로 19.21 m로 잡았다. 포장면은 각각 9%와 평지로 근사하고 기초를 3 m 내렸다. 실제 표고 측량값은 아니다. 걷기 충돌 자료의 681번은 전시관 외곽을 사용해 앞마당을 개방하고 나머지 인덱스를 유지했다.

## 재현과 확인

`npm run build` 후 Shapely 2 환경에서 `python3 scripts/seocho_gallery.py`로 재생성한다. 연속 두 번 생성한 JSON은 바이트 단위로 일치했다. `node scripts/check-roofs.mjs seocho-gallery`에서 네 단계 모두 겹치는 지붕 후보가 없다. LOD 1, 1.5, 2, 3은 각각 152, 658, 2,042, 3,028개 삼각형을 사용한다.

| 변경 전 | 같은 시점의 변경 후 | 야간 |
|---|---|---|
| ![기존](../research/evidence/seocho-gallery/before261.jpg) | ![전시관과 앞마당](../research/evidence/seocho-gallery/after261.jpg) | ![유리 입면](../research/evidence/seocho-gallery/night147.jpg) |

빌드와 전체 테스트 288개가 통과했다. 원본 타일의 행과 레이어, 세 종류의 일반 건물 청크에서 중복 제거, 보행용 윤곽, 기초와 최고점, 조명을 검사했다. 서울 전역에서는 표시 폭 300 m~9.17 km를 왕복한 19회 모두 모형 한 개가 표시됐다. 지형과 기타 건물 레이어를 껐다 켜서 복귀도 확인했다. 구역 지도는 고정 상세 모형으로 확대·축소해 확인했다.

- [요청 시점 낮](../research/evidence/seocho-gallery/talluser.jpg) · [밤](../research/evidence/seocho-gallery/nightuser.jpg) · [계단과 앞마당](../research/evidence/seocho-gallery/low81.jpg)
- [사평역 낮](../research/evidence/seocho-gallery/dayx5z3.jpg) · [밤](../research/evidence/seocho-gallery/nightx5z3.jpg)
- [강남대로 낮](../research/evidence/seocho-gallery/daygangnam.jpg) · [밤](../research/evidence/seocho-gallery/nightgangnam.jpg)

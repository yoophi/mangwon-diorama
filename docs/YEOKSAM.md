# 테헤란로7길 회관과 도서관

2026-12-14에 [서울 전역](https://yoophi.github.io/seoul-tour/#v=11195,58,6045,-0.25,0.58,261), [역삼](https://yoophi.github.io/seoul-tour/atlas.html#x6z3), [강남대로](https://yoophi.github.io/seoul-tour/atlas.html?gangnam) 지도에 적용했다.

| 건물 | 서울시 OBJECTID | 역삼 / 강남 행 | 보존 레이어 | 원본 면적 | 원본 추정 → 대장 높이 |
|---|---|---|---|---:|---|
| 한국과학기술회관 | 34057375 | 2808 / 2945 | 기타 | 3,552㎡ | 41.8 → 1관 57.04 m, 2관 52.87 m |
| 국립어린이청소년도서관 | 34106701 | 2069 / 3373 | 상업·업무 | 2,081㎡ | 13.2 → 20.9 m |

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html)의 단순화된 지도 윤곽에서 테헤란로7길 동쪽 회관과 서쪽 도서관을 구분했다. 강남대로94길 건너의 13층 업무시설 3545번과 같은 필지에 있는 역삼문화공원 주차장 4824번은 교체하지 않았다. OpenStreetMap 기여자의 [회관](https://www.openstreetmap.org/way/117790027)과 [도서관](https://www.openstreetmap.org/way/306374820)도 대조했다. [ODbL](https://www.openstreetmap.org/copyright)

- [서울시 건축물대장 표제부 OA-22424](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)의 테헤란로7길 22 대표 지번은 역삼동 635-2다. 지도 지번 635-4는 [과총 정관 별표 2](https://kofst.or.kr/uploads/과총정관.pdf)에 함께 나온다. 1관 1024117163은 지상 13층, 2관 1000000000000001065310은 11층이다. 각 관의 대장 건축면적 합계 4,730.16㎡와 구형 지도 윤곽이 달라 지도 경계를 유지하고 동별 점유 폭과 이격을 추정했다. [과총 백서 표지](https://www.kofst.or.kr/portal/bbs/B0000048/list.do?menuSn=108)와 [2관 사진](https://biz.chosun.com/science-chosun/science/2023/07/25/HGFCBRY6KBHJXC7XGWOLKEKW3Q/)에서 확인한 1관의 정방형 창, 2관의 세 단과 수직 핀, 출입구 캐노피를 반영했다.
- 테헤란로7길 21 역삼동 635-1의 대장 1024114983은 지상 4층 교육연구시설이다. 원본과 연면적 8,253.63㎡와 승인연도 1981년이 일치한다. [도서관 외관](https://www.nlpi.edu.tw/JournalDetailC003313.aspx?Cond=dc17083b-a5fb-4c43-bd42-f36fd14506b3)과 [출입구 사진](https://en.wikipedia.org/wiki/National_Library_for_Children_and_Young_Adults)을 참고해 유리 현관, 노란 외벽, 색 띠 발코니와 난간을 구성했다. 사진의 촬영 시점에 따라 색이 달라 보인다. 두 모형 모두 창 간격, 단차, 색, 옥탑과 조명은 시각적 추정이다.

빌드 후 Shapely 2 환경에서 `python3 scripts/yeoksam.py [표제부.csv]`를 실행한다. 보정 지면에서 외곽 128점 중앙값을 독립적으로 적용했다. 회관은 45.78 / 48.55 m, 도서관은 47.43 / 48.90 m다. 두 지도의 원본 행과 강남 원점을 바꾸지 않았다.

| 이전 | 적용 후 | 밤 |
|---|---|---|
| ![이전](../research/evidence/yeoksam/block-old.jpg) | ![낮](../research/evidence/yeoksam/block.jpg) | ![밤](../research/evidence/yeoksam/night.jpg) |

서울 지도 LOD 1, 1.5, 2, 3에서 각 ID가 하나씩 표시됐다. [도서관](../research/evidence/yeoksam/atlas-lib.jpg), [회관](../research/evidence/yeoksam/atlas-centre.jpg), [강남 야간](../research/evidence/yeoksam/gangnam-night.jpg)과 레이어 전환을 확인했다. 구역 지도는 고정 상세 모형을 확대·축소한다. 표제부와 대조한 모형을 재생성해 바이트가 같은지 확인했다. 실제 두 동의 경계와 출입구 표고는 미측량이다.

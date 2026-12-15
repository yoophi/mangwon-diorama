# 삼정호텔 · 봉은사로 150

[정면 근접](https://yoophi.github.io/seoul-tour/#v=11277.47,75.84,5474.77,3.69,0.51,147) · [요청 시점](https://yoophi.github.io/seoul-tour/#v=11373.36708,14.75799,6033.29405,-2.54879,0.39326,774.58004) · [역삼역 구역](https://yoophi.github.io/seoul-tour/atlas.html#x6z3)

## 대상 대조

선택 좌표 (11281.12, 5469.80) m는 `public/tiles/x6z3.json`의 2828번 윤곽 안에 있다. [삼정호텔](https://www.samjunghotel.co.kr/)이 안내하는 주소는 서울 강남구 역삼동 604-11, 봉은사로 150이다. [주소 정보](https://juso.app/b/5a77t5wazavoj935)에서 법정동 역삼동과 행정동 역삼1동을 구분했다. [부속 지번과 층별개요](https://heyzip.kr/building/1168010100106040007)에서 604-11이 표제부 대표 지번 604-7에 포함됨을 확인했다.

| 자료 | 확인한 값과 적용 |
|---|---|
| [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) | OBJECTID 34027133, PNU 1168010100106040011, 면적 2,370.20 ㎡. 이름과 층수 공란 |
| [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) | 1024120603, 숙박시설, 철근콘크리트, 1982년 1월 22일 사용승인. 지상 11층·지하 2층, 높이 **37.1 m**. 건축면적 2,900.63 ㎡, 연면적 15,535.14 ㎡ |
| [호텔 층별 안내](https://samjunghotel.co.kr/FLOOR) | 1·2층 공용 시설, 3~11F 객실, 12F 연회장으로 안내한다. 대장에는 3~10층 객실, 11층 음식점과 연회장으로 기재돼 있다. 층 번호가 다른 이유는 미확인이다. 외형에는 대장 기준을 적용했다. |
| [OSM 1435211137](https://www.openstreetmap.org/way/1435211137) | 1982년, 11층, 37 m. 약 745 ㎡의 직사각형이 객실 층 면적과 가깝다. 동쪽 끝이 원본 지도를 벗어나므로 상부 장변 약 47.5 m만 참고했다. |
| 원본 지도 | 0층·높이 미상으로 6.9 m를 표시했다. 12개 꼭짓점, 2,368.98 ㎡를 저층부에 사용했다. 변환 후 2,368.83 ㎡, 대칭차 0.90 ㎡다. 대장 건축면적과 약 18.3% 차이가 나는 원인은 확인하지 못했다. |

북쪽 봉은사로, 서쪽 봉은사로18길, 동쪽 봉은사로22길, 남쪽 논현로105길 중심선까지 최단거리는 각각 39.66 m, 9.06 m, 13.35 m, 10.57 m다. 남서쪽 2827번 창고와 북서쪽 721번, 서쪽 65번 신논현 마에스트로와 동쪽 128번 마티네 차움은 유지했다. 별도 강남대로 지도의 북쪽 한계는 월드 z 5539.08 m다. 이번 건물은 z 5445.54~5497.61 m로 범위 밖에 있다.

## 외관과 추정 범위

[한국관광공사 사진](https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=99208)과 [호텔의 현관 야경](https://en.samjunghotel.co.kr/), [강남 의료관광 블로그 전경](https://ameblo.jp/gangnam2010/entry-12171356145.html), [카카오맵 항공사진](https://map.kakao.com/?map_type=TYPE_SKYVIEW&map_hybrid=false&urlX=506800&urlY=1112900&urlLevel=1)을 비교했다. 분홍빛 석재, 유리 연회장, 반원형 차양과 지지대, 전면 깃대와 간판, 동쪽 객실동, 서쪽 옥상 화단과 주차면을 표현했다.

- 층별 면적은 3층 740.4 ㎡, 4~5층 741.9 ㎡, 6~10층 713.8 ㎡, 11층 702.6 ㎡로 공개 자료의 반올림값을 사용했다. 각 면적을 직사각형으로 환산한 깊이, 중심 위치와 층고는 추정이다.
- 옥상 설비까지 최고점을 37.1 m에 맞췄다. 입면 색과 창 분할, 측후면, 차양 치수와 주차 배치, 화단과 야간 점등은 사진 기반 추정이다. 지하층과 실내는 생략했다.
- 외곽 512점의 지형 표본은 58.00~61.89 m, 중앙값 60.07 m다. 접근로 쪽 지형을 기준으로 바닥 60.84 m와 기초 깊이 4 m를 적용했다. 모형용 지형값이며 현장 측량값은 확인하지 못했다.
- 서울시 공개자료는 각 제공 페이지 이용 조건을 따른다. 도로와 보조 건물 자료는 [© OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)이다. 사진과 항공영상은 육안 대조에만 사용했다. 아래 화면은 프로젝트 렌더링이다.

## 검증

빌드 후 Shapely 2 환경에서 `python3 scripts/samjung_hotel.py`를 실행한다. 표제부 CSV를 인자로 전달하면 대장 행을 추가 검사한다. 두 방식으로 생성한 JSON은 일치했다.

- `npm run build` 성공, `npm test` 296개 통과. 2828번만 `samjung-hotel`에 연결했다. 기타 건물 레이어, 원본 순서, 보행 충돌 윤곽과 인접 모형을 유지했다.
- `node scripts/check-roofs.mjs samjung-hotel`에서 네 단계 모두 지붕 겹침 후보가 없었다. LOD 1·1.5·2·3에서 각각 삼각형 171·469·5,651·8,629개다. 일반 건물 청크의 중복 제거와 480개 외곽 표본의 지면 접합을 검사했다.
- 서울 전역에서 19회 확대·축소 시점마다 전용 모형 1개를 확인했다. 삼정호텔 검색, 지형과 기타 건물 레이어 복귀, 요청 시점의 낮·밤, 전면과 뒷면을 확인했다. 역삼역 구역은 고정 상세 모형으로 확대·축소했다.

| 변경 전 | 같은 시점 변경 후 |
|---|---|
| ![일반 모형](../research/evidence/samjung-hotel/before202.jpg) | ![전용 모형](../research/evidence/samjung-hotel/after202.jpg) |

| 전면 | 야간 |
|---|---|
| ![전면](../research/evidence/samjung-hotel/day147.jpg) | ![야간](../research/evidence/samjung-hotel/night147.jpg) |

[역삼역 구역 낮](../research/evidence/samjung-hotel/dayx6z3.jpg) · [밤](../research/evidence/samjung-hotel/nightx6z3.jpg)

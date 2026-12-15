# 옛 르메르디앙 서울 부지 공사장 · 강남구 봉은사로 120

[요청 시점](https://yoophi.github.io/seoul-tour/#v=11147.80975,14.75799,5915.91017,-2.54879,0.39326,774.58004) · [공사장 근접](https://yoophi.github.io/seoul-tour/#v=10958,45,5586,3.82,0.82,261)

**호텔을 철거한 뒤의 현장을 표시한다.** [서울시의 부지 개발 자료](https://news.seoul.go.kr/citybuild/archives/537336), [철거 및 개발 공시](https://kind.krx.co.kr/external/2025/09/03/000023/20250903000063/10601.htm), [카카오맵 항공사진](https://map.kakao.com/?map_type=TYPE_SKYVIEW&map_hybrid=false&urlX=506100&urlY=1112600&urlLevel=1)과 [2026년 7월 봉은사로 거리뷰](https://map.kakao.com/?panoid=1212582583&pan=162&zoom=-1&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=506052.0&urlY=1112730.0)를 대조했다. 영상에는 호텔 상부가 철거된 부지가 보인다. 거리뷰에서 흰색 가림막과 아래쪽 주황색 띠, 항공사진에서 굽은 작업로와 어두운 바닥 패치, 북동쪽의 가설물과 자재를 확인했다. 옛 객실동과 신축 계획은 제외했다.

## 대조 결과

선택점 (10937.48, 5589.12) m는 사평역 구역 374번 안에 있다. 이 조각에서 북쪽 봉은사로, 서쪽 봉은사로6길, 남쪽 논현로105길 중심선까지의 최단거리는 각각 약 28.3 m, 12.3 m, 4.1 m다. 서쪽 업무시설 2740번과 동쪽 노보텔앰배서더서울(34027130, 16층, 60.56 m)은 독립 건물로 유지했다.

| 근거 | 확인한 값 |
|---|---|
| [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) | 34027129 르메르디앙서울호텔, 역삼동 602-4, PNU 1168010100106020004, 4,270.78 ㎡. 층수·높이 미상 |
| [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) | 602-4에서 일치 행을 찾지 못했다. 대표지번 역삼동 602의 1024117066은 같은 호텔명과 도로명 주소, 대지 10,362.5 ㎡, 숙박시설, 철골철근콘크리트, 지상 0층·지하 7층, 높이 0.1 m로 기재돼 있다. 이 높이는 영업 당시 제원에서 제외했다. |
| [건축공간연구원 AURUM 리츠칼튼 서울](https://www.aurum.re.kr/Bits/BuildingDoc.aspx?mm=4&num=133&ss=1) | 역삼동 602, 대지 10,362.5 ㎡, 지상 17층·지하 7층, 화강석과 복층유리. 1995년 건축면적 4,141.46 ㎡와 지도 면적의 차이는 원인을 확정하지 못해 지도 윤곽을 유지했다. |
| 서울 전역 | x5z3 374번 3,558.64 ㎡와 x6z3 2번 709.74 ㎡는 x=11000 m에서 이어진다. 두 조각을 합친 4,268.38 ㎡와 단순화한 외곽선의 대칭차는 7.31 ㎡다. |
| 강남대로 | gangnam 1334번 4,268.17 ㎡. 원점 (11095.12, 6539.08) m를 적용하면 전역 합본과 대칭차 4.52 ㎡다. |

세 원본 행은 층수 0·높이 미상으로 기본 높이 6.9 m를 사용했다. 원본 순서와 기타 건물 레이어를 유지했다. 보행용 데이터는 같은 두 행에서 가림막에 맞춰 충돌 범위를 넓혔다. 서울 전역은 한 개의 `meridien-seoul`만 그리고, 각 2 km 구역에서는 모형과 그림자를 경계에서 자른다. 강남대로 지도는 전체 모형을 한 번 그린다.

## 추정과 재현

- 지상층은 0층으로 처리했다. 공사장 가림막은 거리뷰의 보행자와 비교해 약 4.5 m로 추정했다. 외벽 패널의 간격과 지지대, 가설동 크기, 자재와 조명 배치는 표현용이다. 가림막 실측치와 항공사진의 촬영일, 현재 세부 공정은 확인하지 못했다.
- 현장 경계 9,245 ㎡는 도로와 건물 사이에서 항공사진을 기준으로 추정한 범위다. 대지 전체를 나타내지 않는다. 인접 건물과 교차하지 않고 도로 폭을 고려한 최소 이격은 사평역 1.16 m, 역삼역 1.51 m, 강남대로 1.15 m다.
- 경사면을 네 면으로 나누고 서울 전역과 강남대로 지형에 따로 맞췄다. 모형 최고점은 기준고에서 각각 11.195 m, 11.695 m 위에 있다. 이 값에는 부지의 높이 차이가 포함된다. 어두운 부분은 음영으로만 표현했으며 지하 굴착과 깊이는 생략했다.
- 서울시 공개자료는 제공 페이지 이용 조건을 따랐다. 도로 자료는 [© OpenStreetMap 기여자, ODbL](https://www.openstreetmap.org/copyright)이다. 카카오맵 영상은 육안 대조에만 사용했다. 아래 이미지는 프로젝트에서 직접 렌더링했다.
- 빌드 후 Shapely 2 환경에서 `python3 scripts/meridien_seoul.py`를 실행한다. 표제부 CSV 경로를 인자로 주면 해당 행도 검사한다. 두 번 생성한 JSON이 일치했다.

## 검증

`npm run build`와 `npm test` 294개가 통과했다. `node scripts/check-roofs.mjs meridien-seoul`에서 겹침 후보는 0개였다. LOD 1·1.5·2·3에서 삼각형은 각각 140·672·4,260·9,184개다. 청크별 일반 건물 중복 제거, 행 순서, 가림막과 보행 경계, 지형 표본, 조명과 그림자를 검사했다.

서울 전역에서는 확대·축소 19개 시점마다 모형 1개를 확인했다. 검색 이동과 기타 건물·지형 토글을 확인했다. 구역 지도는 고정 상세 모형으로 확대·축소했다.

| 변경 전 | 변경 후 | 야간 |
|---|---|---|
| ![기존](../research/evidence/meridien-seoul/before261.jpg) | ![현장](../research/evidence/meridien-seoul/after261.jpg) | ![야간](../research/evidence/meridien-seoul/night261.jpg) |

[사평역 낮](../research/evidence/meridien-seoul/dayx5z3.jpg) · [밤](../research/evidence/meridien-seoul/nightx5z3.jpg) · [역삼역 낮](../research/evidence/meridien-seoul/dayx6z3.jpg) · [밤](../research/evidence/meridien-seoul/nightx6z3.jpg) · [강남대로 낮](../research/evidence/meridien-seoul/daygangnam.jpg) · [밤](../research/evidence/meridien-seoul/nightgangnam.jpg)

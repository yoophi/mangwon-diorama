# 삼성동 GBC 공사장 동남측

[요청 시점](https://yoophi.github.io/seoul-tour/#v=14036.77903,39.67662,4689.18815,-0.94908,0.89869,794.59203) · [가설동 근접](https://yoophi.github.io/seoul-tour/#v=14238.47,25.47,4803.11,2.48,0.75,153.18519)

## 어느 구획인가

[서울시 GBC 사업 개요](https://news.seoul.go.kr/citybuild/archives/44461)의 주소는 강남구 영동대로 512(삼성동 167)다. [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html)의 34028922번은 이 지번의 동남측 한 구획이다. 원본 중심 (14238.02, 4802.56) m를 포함한다. 외곽에서 동쪽 봉은사로108길 중심선까지 약 21 m, 남쪽 영동대로96길까지 약 30 m다. 동쪽 191번과 773번, 남동쪽 대윤빌딩 1349번과 별도다.

| 항목 | 확인한 값 |
|---|---|
| 서울시 | PNU 1168010500101670000, 면적 3,673.41 ㎡, 명칭·층수·용도 공란 |
| 봉은사역 구역 | public/tiles/x7z2.json의 buildings[1133], 4점, 3,672.11 ㎡ |
| 적용 | samseong-167 한 개, 기타 건물 레이어, 원래 행·걷기 윤곽 유지 |
| 외곽 | 회전 경계 상자 약 81.24 × 47.09 m. 원본을 지역 좌표로 반올림한 윤곽 3,672.55 ㎡ |

[건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) 확보본에서 같은 지번의 해당 건물을 찾지 못했다. [OpenStreetMap](https://www.openstreetmap.org/copyright) 건물 자료에도 이 위치의 개별 높이 근거가 없다. 도로 자료는 © OpenStreetMap 기여자, ODbL. 서울시가 안내한 49층은 사업 계획이므로 이 구획에는 적용하지 않았다.

## 관찰과 모델링 가정

[카카오맵 항공](https://map.kakao.com/?map_type=TYPE_SKYVIEW&map_hybrid=false&urlX=514310&urlY=1114570&urlLevel=1)에서 도로 교차점과 두 줄의 흰 지붕, 주변 작은 시설을 대조했다. [세계일보 현장 사진](https://www.segye.com/newsView/20260106515157)과 [브릿지경제 사진](https://www.viva100.com/article/20260423501143)에서 흰 지붕과 녹색 망·사선 지지대의 상대 위치를 확인했다. 2026년 6월 [동쪽 거리뷰](https://map.kakao.com/?panoid=1212301769&pan=247&zoom=0&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=514404.0&urlY=1114588.0)와 [남쪽 거리뷰](https://map.kakao.com/?panoid=1212301353&pan=339&zoom=0&map_type=TYPE_MAP&map_attribute=ROADVIEW&urlX=514352.0&urlY=1114410.0)에는 주로 공사장 가림막이 보인다. 사진·지도는 시각 대조에만 사용했다.

- 1133번을 공사장 가설시설 묶음으로 해석했다. 현장 전체와 지하 굴착부는 생략하고 해당 윤곽 안에 보이는 형태를 축약했다. 촬영 시점과 현재 배치는 다를 수 있다.
- **가설동 최고점 6.9 m는 기존 추정치**다. 층수는 미상으로 유지했다. 흰 지붕 아래 두 줄의 창, 가설동 한 동당 28 × 7.8 m 규모, 자재와 부속 모듈 수, 가림막 위치, 지붕 경사, 세부 입면과 야간 점등은 추정이다.
- 원본 지형 표본은 18.70~27.79 m다. 기존 지형을 유지하고 가설동 바닥을 22.47 m로 잡았다. 지형에 맞춘 네 면과 5 m 기초로 경사를 흡수하고 사선 지지대는 바닥 위에서 보이도록 단순화했다. 실측 표고나 구조 도면을 의미하지 않는다.

## 재현과 확인

빌드 후 Shapely 2 환경에서 `python3 scripts/samseong_167.py`를 두 번 실행해 JSON 일치를 확인했다. `node scripts/check-roofs.mjs samseong-167`의 지붕 겹침 후보는 0개다. LOD 1·1.5·2·3은 각각 274·620·5,800·6,952개 삼각형을 사용한다.

| 기존 | 동일 시점 | 야간 |
|---|---|---|
| ![기존](../research/evidence/samseong-167/before261.jpg) | ![변경](../research/evidence/samseong-167/after261.jpg) | ![야간](../research/evidence/samseong-167/night147.jpg) |

빌드와 테스트 291개가 통과했다. 원본 행, 인접 건물 보존, 일반 건물 청크 중복 제거, 외곽과 경사면 지면 정합, 조명과 최고점을 검사했다. 서울 전역 표시 폭 300 m~9.17 km 왕복 19회에서 각 1개, 봉은사역 고정 상세 지도에서 검색 결과 1개를 확인했다. 지형과 기타 건물 레이어 전환 후에도 정상 복귀했다.

[요청 시점 낮](../research/evidence/samseong-167/talluser.jpg) · [밤](../research/evidence/samseong-167/nightuser.jpg) · [구역 지도 낮](../research/evidence/samseong-167/dayx7z2.jpg) · [밤](../research/evidence/samseong-167/nightx7z2.jpg)

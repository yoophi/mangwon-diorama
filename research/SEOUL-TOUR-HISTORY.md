# 서울 가상 투어 작업 이력

[초기 망원 디오라마와 연구 자료](README.md) · [초기 커밋·배포 대조표](COMMITS.md) · [개발 인사이트와 주의사항](../docs/SEOUL-TOUR-LESSONS.md)

이 문서는 망원에서 서울 304개 구역으로 확장한 뒤의 주요 작업을 기록한다. 2026년 12월 13~14일 `main`에 기록된 커밋이 기준이며, 표의 시각은 한국 시각이다. 각 링크에서 해당 변경과 근거 자료를 확인할 수 있다. 연구용 브랜치의 미통합 작업은 공개본 기록에서 제외했다.

## 주요 변경

| 날짜와 시각 | 사용자에게 달라진 점 | 관련 커밋 |
|---|---|---|
| 12/13 05:59–12:06 | 망원역을 중심으로 서울 304개 구역을 만들고 573개 공유 경계를 검사했다. 제작 자료와 FluffyDAG 기록을 복원했다. | [8d0c467](https://github.com/yoophi/seoul-tour/commit/8d0c4673ae66cae6559aab3132b3f0a62fc48ae3) · [e183acd](https://github.com/yoophi/seoul-tour/commit/e183acdb614371c55ddcc83fa01acc8ec48026e0) |
| 12/13 12:33–15:30 | 망원의 교차로·가로수·건물 외관을 개선하고 높이 0 m 정사영 비교와 스페이스바 드래그를 추가했다. | [f31c7da](https://github.com/yoophi/seoul-tour/commit/f31c7da71be3428c14e0a2295b730eee4b47a61f) · [5da31c8](https://github.com/yoophi/seoul-tour/commit/5da31c8b316839eb3700b8fad5c51762c4b005ab) · [017efcf](https://github.com/yoophi/seoul-tour/commit/017efcf2f59a59a589c50995e466e78fd368218a) |
| 12/13 15:43–16:31 | 지형과 건물 표시 조건, 도로만 보는 평면 모드, 구역 선택과 공통 조작부를 적용했다. | [33b261b](https://github.com/yoophi/seoul-tour/commit/33b261b52d8fc7b94348aaa945a2ae6204cca8aa) · [95733d7](https://github.com/yoophi/seoul-tour/commit/95733d7332863d09e015a2a4fb88a29cf20398ea) · [7b8e734](https://github.com/yoophi/seoul-tour/commit/7b8e7345709e5f4c73c5639e97894e2531077fde) · [3e69006](https://github.com/yoophi/seoul-tour/commit/3e69006afa5582b142c11ce912cc5115b0081f87) |
| 12/13 16:44–17:03 | 서울을 한 화면에 연결했다. 더블클릭으로 이동하고 주변 조각을 먼저 준비해 현재 화면부터 정밀하게 그린다. | [1828245](https://github.com/yoophi/seoul-tour/commit/18282451c6334bc6aa2a0e12889036916017b150) · [ab859e2](https://github.com/yoophi/seoul-tour/commit/ab859e2689eb8b7ac152edcfcadfe7dffc944956) · [3f61bab](https://github.com/yoophi/seoul-tour/commit/3f61babba44d588d3a279a78e13c148f35403526) · [310d70f](https://github.com/yoophi/seoul-tour/commit/310d70f9c1937cdbf704b200957c6a52bdc51e93) |
| 12/13 20:36–21:10 | 디버그 표시, 라벨 밀도와 회전축을 개선했다. 중간 단계 LOD 1.5를 304개 구역에 적용했다. | [e7efa06](https://github.com/yoophi/seoul-tour/commit/e7efa067c2e45ea7f68927025969805d85ec084e) · [995f925](https://github.com/yoophi/seoul-tour/commit/995f9253786b0801ca1586ab64ee052e39ab8232) · [46cadab](https://github.com/yoophi/seoul-tour/commit/46cadab23dc89a0c136b77d0b4f3b2f6e9333282) · [4ddaa51](https://github.com/yoophi/seoul-tour/commit/4ddaa51c30b06d5923cd3cd5e8e4b35a598c6866) |
| 12/13 21:23–21:47 | 경유지를 따라 1인칭·후방·버드뷰로 걸을 수 있게 했다. 중간점 삽입과 세 가지 크기의 거대 보행자를 추가했다. | [001023f](https://github.com/yoophi/seoul-tour/commit/001023fb2f246841535eaff2263bcda07311dcbf) · [ccc12e0](https://github.com/yoophi/seoul-tour/commit/ccc12e0195853db96105d06ea6f99f078433085d) · [49f6f6a](https://github.com/yoophi/seoul-tour/commit/49f6f6a6e63c493fd1672beba7a3237ec9daecb6) · [c77fede](https://github.com/yoophi/seoul-tour/commit/c77fedeaa088dff3370cc955fa983ecb5040cad8) |
| 12/13 22:07–22:18 | 지하철 19개 노선의 역과 노선 색상, 환승 추천, 정차를 반영한 버드뷰를 추가했다. | [a6907fb](https://github.com/yoophi/seoul-tour/commit/a6907fb804ec49a9d653ca19b438f5172839c551) · [b0453db](https://github.com/yoophi/seoul-tour/commit/b0453db2eb5bb6099702ed00289b40759a789f21) · [b4f2e32](https://github.com/yoophi/seoul-tour/commit/b4f2e32cce63bc476e6c9469a00521780d7e2550) |
| 12/14 00:16–01:05 | 전용 랜드마크, 건물 그림자와 재질을 개선하고 다섯 궁궐과 자치구별 추가 명소를 구현했다. | [53864be](https://github.com/yoophi/seoul-tour/commit/53864beef354c6628510e7c55d0b84ea7e376360) · [02b7d75](https://github.com/yoophi/seoul-tour/commit/02b7d75fb25079c6a66f69b9e4855013d6d002d9) · [b942612](https://github.com/yoophi/seoul-tour/commit/b94261234394fa4949a43508a3a3e91e9b9fe7c7) · [5c2724b](https://github.com/yoophi/seoul-tour/commit/5c2724b42b2191bff47263fe9c3c740df2467ad1) |
| 12/14 01:09–01:48 | 망원 한강 지표의 누락을 복구했다. 수면 물결과 빛 반사를 맞추고 서울 지도 조작부를 간소화했다. | [aefdfdc](https://github.com/yoophi/seoul-tour/commit/aefdfdcdbdae1f006fb3bdaf62af1c73f20e1563) · [667819b](https://github.com/yoophi/seoul-tour/commit/667819b9df2862004c2fa013b9b6c2f276d5fa3f) · [843122c](https://github.com/yoophi/seoul-tour/commit/843122c52e257532c3430ace7de15152561da45f) · [70e7aaa](https://github.com/yoophi/seoul-tour/commit/70e7aaa888357118d9fbc6008434ce3ca525775f) |
| 12/14 02:30–02:40 | 남산과 퇴계로에서 차선, 용도별 창호, 산림과 한옥의 표현을 다듬고 비교 화면을 남겼다. | [997a0be](https://github.com/yoophi/seoul-tour/commit/997a0be40d6bc5df2a3fc812552bc637a7733064) · [1c4db62](https://github.com/yoophi/seoul-tour/commit/1c4db6230962e4c1933caabafbb526d96b1bd572) · [ce6f356](https://github.com/yoophi/seoul-tour/commit/ce6f35660f2d8897cf04611817994cdd032a906f) · [c901e33](https://github.com/yoophi/seoul-tour/commit/c901e337444fab797c74d8c8799ba4abe9d24ee8) |
| 12/14 11:15–11:20 | 지하철 467개 역간 구간과 누적 거리를 선로에 맞췄다. 저장소와 공개 주소를 seoul-tour로 통일했다. | [802b58f](https://github.com/yoophi/seoul-tour/commit/802b58faed1599326dcc7a7b768e895ccc3cf590) · [ab11fa6](https://github.com/yoophi/seoul-tour/commit/ab11fa62934f80e16d23996a76b7ad118639dbd9) · [2c1b4cb](https://github.com/yoophi/seoul-tour/commit/2c1b4cb7dfc1573b2b2b68d4244db3aff3495e28) |
| 12/14 11:37–11:46 | 서울 보호수 203그루의 제원과 수종별 모형·관찰 시점을 지도와 검색에 연결했다. | [38146ae](https://github.com/yoophi/seoul-tour/commit/38146ae184de75a4778a475c6e3ba9dc11f0446e) · [085d018](https://github.com/yoophi/seoul-tour/commit/085d01867bc437360f0502e257abeafe1d64477f) · [23ead0c](https://github.com/yoophi/seoul-tour/commit/23ead0cb77915a33a40c404c20fa01b85e911802) |
| 12/14 11:59–12:17 | 추천 산책 21개 코스와 GPS 위치 추적을 도입했다. | [7b3b6c6](https://github.com/yoophi/seoul-tour/commit/7b3b6c6d78585ba4329984502c95474f4fa27ae7) · [9839cb2](https://github.com/yoophi/seoul-tour/commit/9839cb28a9e6297383e42b801d83d7f087c1b9c9) · [93f57bd](https://github.com/yoophi/seoul-tour/commit/93f57bd956e41287fd4f315912b867946e0c8284) |
| 12/14 12:31–12:54 | 올림픽공원 등 31개 시설, 지하철 출입구 2,110곳, 한강 교량 29개와 고가도로 모형을 추가했다. | [f184005](https://github.com/yoophi/seoul-tour/commit/f184005d0e39dca54e066bde82f6ec56f7fd6ace) · [51c998d](https://github.com/yoophi/seoul-tour/commit/51c998dc46dcd346d40aacf30fd0ebf267f8bb5f) · [2259ebf](https://github.com/yoophi/seoul-tour/commit/2259ebf69e5ea436736d6206af3be7e55231bc41) |
| 12/14 13:09–13:28 | 건축 투어 100곳의 높이와 경계 조각을 대조하고 전용 모형, 검색, 관람 링크와 화면을 묶었다. | [e2372d4](https://github.com/yoophi/seoul-tour/commit/e2372d4d3d1f1f3f30dd876e35a166d6e435fe27) · [a6bd38e](https://github.com/yoophi/seoul-tour/commit/a6bd38e9a41824182293799af52d6d9c96826d55) · [f53d3fc](https://github.com/yoophi/seoul-tour/commit/f53d3fcb9ad6ef0810c524f716748930d62f341d) |
| 12/14 13:39–14:00 | 첫 화면을 서울 전체 지도로 전환했다. 56개교 63개 캠퍼스 검색과 이전·다음·무작위 탐색을 추가했다. | [469bd85](https://github.com/yoophi/seoul-tour/commit/469bd857a93c43937b3369796b5bf385d11816c8) · [884da6e](https://github.com/yoophi/seoul-tour/commit/884da6e1a3a7e4be46c7393b332cd0d74d735697) · [f72a9c3](https://github.com/yoophi/seoul-tour/commit/f72a9c37ccb1a5a9e2ff969242a51f045c1231a9) |
| 12/14 14:06–14:18 | 걷기 설정 저장과 검색에서 산책 경로 미리보기를 지원하고 좁은 화면에서도 경로가 보이도록 했다. | [30fc232](https://github.com/yoophi/seoul-tour/commit/30fc232d25a424cc97adaee212335f303f25a154) · [24e7e8b](https://github.com/yoophi/seoul-tour/commit/24e7e8bf2f2a95ca0de63830a375e4a40d16dda8) · [a8a3a37](https://github.com/yoophi/seoul-tour/commit/a8a3a3714a68975237d18c8c4f108ab88c973bff) |
| 12/14 14:25–14:37 | GPS 위치 튐을 줄이고 지하철 이동에서 GPS를 선택할 수 있게 했다. 지하철 노선도는 도로 높이에 표시했다. | [8d86f82](https://github.com/yoophi/seoul-tour/commit/8d86f829129c1ad83f44064a34ed0ddbf65e93c3) · [b59c467](https://github.com/yoophi/seoul-tour/commit/b59c467f65cb30a388107eaad7e5090a6bef29ab) · [b19c1c3](https://github.com/yoophi/seoul-tour/commit/b19c1c3b88778d09607266d0777bf9407a1afcc4) |
| 12/14 14:47–14:55 | 서울함공원 등 한강 시설과 여의도에서 출발하는 유람선 세 코스를 추가했다. | [8a87c5f](https://github.com/yoophi/seoul-tour/commit/8a87c5fc74959039a8b80f257f4646c33c950ce3) · [d2d67fd](https://github.com/yoophi/seoul-tour/commit/d2d67fd90a4c0096527dfd53e8968b34fc8165f0) |
| 12/14 15:15–15:33 | 여의도 건물 83곳을 전용 모형으로 교체했다. 건물 교체 규칙을 정리하고 저해상도 지도의 지류·호수 표현을 개선했다. | [26ef5b1](https://github.com/yoophi/seoul-tour/commit/26ef5b1086b20fb643f22274aceeaca6ac6cad6d) · [673f65a](https://github.com/yoophi/seoul-tour/commit/673f65adab7c9b0ca2cc4e4c98d3ef116132c090) · [946bb19](https://github.com/yoophi/seoul-tour/commit/946bb19bbd35e0b251ff758b4ef628e0fce4ad3f) |
| 12/14 15:53 | 여의도 도로 돌출을 재현했다. 서울 도심·수변 지형, 건물 기단과 교량 아래 지면을 함께 보정했다. | [b4dc06a](https://github.com/yoophi/seoul-tour/commit/b4dc06a1764380960fe4d5b7b93edb84748a6d61) |
| 12/14 16:13 | 서울 실시간 시계로 계절·조명·교통량을 연동하고, 수동 날짜·시각·계절을 지도 간에 유지하도록 했다. | [fa14db1](https://github.com/yoophi/seoul-tour/commit/fa14db1b3fd3acba3a7f7316ce46ead63977f19c) |
| 12/14 16:38 | [공원 8곳과 광장 2곳의 전용 모형 23곳](../docs/PARK-FACILITIES.md)을 추가하고 검색과 구역 지도를 연결했다. 기존 도형 8개 행을 교체하고 6개 시점을 비교했다. | [8b32c86](https://github.com/yoophi/seoul-tour/commit/8b32c862a03e96f0e67fea19b0e2e7e928252273) |

## 실시간 연동과 수동 시각 저장

[서울 지도](https://yoophi.github.io/seoul-tour/)에서 **오른쪽 위 날짜와 시각**을 누르면 시간 설정이 열린다. 직접 고른 시각에는 실시간 표시가 숨겨진다. **지도 메뉴 → 시간 → 서울 실시간**을 켜면 현재로 돌아온다. 망원 상세와 구역 지도는 기존 상단 시계를 사용한다.

- **기준과 결정** — 계절과 시작 시각을 봄 14시 30분으로 고정하던 동작을 변경했다. 기기의 현재 시각을 서울 시간대로 변환하고, 실시간 상태에서는 매분과 화면 복귀 시 다시 읽는다. 수동 설정은 날짜, 하루 중 분, 계절을 한 묶음으로 보관한다.
- **브라우저 검증** — 망원에서 6월 21일 22시 47분을 지정하고 구역 지도와 서울 전역에서 여름 야경을 확인했다. 망원 교통량에서 03시를 선택하면 새로고침 후에도 모형 차량이 85대였고 실시간 복귀 시 16시대의 433대로 돌아왔다. 경의선숲길 걷기 중 분 표시도 갱신됐다. 좁은 화면은 브라우저에서 요소의 위치와 폭을 측정했다.
- **자동 검사** — [시계 테스트](../test/seoul-clock.test.js) 6개를 추가했다. 자정·윤일·연말, 실제 시각 복귀, 잘못된 저장값과 타임랩스 정지를 포함해 로컬 테스트 177개가 통과했다. [빌드 기록](https://github.com/yoophi/seoul-tour/actions/runs/49233417691)
- **한계** — 날짜에 따른 일조는 근사치다. 교통량은 시간대별 통계로 만든 모형이고 실제 날씨나 실시간 차량 관측을 가져오지 않는다. 실기기별 날짜 입력기와 저장소 차단 시의 제약은 [개발 주의사항](../docs/SEOUL-TOUR-LESSONS.md)에 정리했다.

## 여의도 지형 수정 기록

[서울 전경](https://yoophi.github.io/seoul-tour/#v=6000,0,-1000,0,0.79,50359.69947)에서 시작해 [여의도공원 동쪽 교차로](https://yoophi.github.io/seoul-tour/#v=1649.02002,49.12423,3434.99499,-1.65874,0.42656,855.9383)에서 재현했다. 표고 원본 자체가 튀어 있어 도로와 가로수가 함께 올라갔다. 304개 타일의 경계는 수정 전에도 정확히 일치했다.

1. 원본과 기존 공개본의 전경 표고를 대조하고 같은 방향에서 수정 전 화면을 저장했다. 상세 표고의 최대값과 이웃 한 칸의 높이 차이를 검사하는 테스트가 기존 빌드에서 실패했다.
2. 도심·수변에서 주변 지면보다 높은 후보를 선별해 완만하게 연결했다. 일감호는 호숫가 경계에 맞춰 수면 높이를 통일했다. 전용 건물 등 142개 모형의 바닥 기준점을 보정해 서울 지도와 구역 지도에 적용했다.
3. 보정 후 남은 급경사 후보를 다시 확인했다. 월드컵대교 남단과 마포대교 주변에서 지면이 상판을 가리는 장면을 확인해 한강 교량 29개의 상판 아래에 높이 제한을 적용했다. 교량 모델의 궤적과 높이는 유지했다.
4. 배경 음영과 미니맵을 다시 생성하고 전경 표고·모형 조각·구역 데이터의 캐시 버전을 갱신했다.

### 동일 시점 전후 비교

기준은 변경 전 `946bb19`와 변경 후 `b4dc06a`다. 서울 지도에서 WebGL 캔버스만 같은 크기로 저장했다. 행마다 같은 카메라 중심·회전각·고도각·화면 폭을 사용했다. 움직이는 차량과 수면 반사는 캡처 시각에 따라 달라질 수 있다. 지명을 누르면 해당 위치가 열린다.

| 장소와 확인할 부분 | 변경 전 | 변경 후 |
|---|---|---|
| [여의도공원 동쪽](https://yoophi.github.io/seoul-tour/#v=1649.02002,49.12423,3434.99499,-1.65874,0.42656,855.9383) 교차로와 가로수 | ![솟아오른 도로](evidence/terrain/specific-before.png) | ![이어진 교차로](evidence/terrain/specific-after.png) |
| [마포대교 남단](https://yoophi.github.io/seoul-tour/#v=2484,25,2906,0.36,0.45,535) 여의도한강공원 산책로 | ![공원과 상판 겹침](evidence/terrain/park-before.png) | ![공원 위로 이어진 상판](evidence/terrain/park-after.png) |
| [월드컵대교 남단](https://yoophi.github.io/seoul-tour/#v=-1828,18,406,0.25,0.45,625) 교량과 강변 도로 | ![지면에 가려진 상판](evidence/terrain/west-before.png) | ![다리 아래를 지나는 도로](evidence/terrain/west-after.png) |
| [한강 동쪽 둔치](https://yoophi.github.io/seoul-tour/#v=24600,25,-2900,-0.15,0.56,840) 물가 산책로 | ![둔치의 뾰족한 돌출](evidence/terrain/eastern-before.png) | ![완만하게 이어진 둔치](evidence/terrain/eastern-after.png) |
| [건국대 일감호](https://yoophi.github.io/seoul-tour/#v=15240,26,1570,-0.36,0.53,750) 북동쪽 수면 | ![솟은 수면](evidence/terrain/ilgam-before.png) | ![평평해진 일감호](evidence/terrain/ilgam-after.png) |

### 검사 수치와 해석

[검사 스크립트](../scripts/check-terrain.js)는 폭 4 m 이상인 도로 선을 격자 반 칸 이내 간격으로 따라가며 가장 가까운 격자점을 표시한다. 중복을 제외한 777,970개 점에서 동쪽 또는 남쪽 이웃과의 높이 차이 중 큰 값을 집계했다. 길 옆 둑이나 수면이 포함될 수 있다. 표의 각 기준은 서로 중복되며 수치는 격자점 개수다.

| 항목 | 변경 전 | 변경 후 |
|---|---:|---:|
| 여의도 검사 범위 최고 표고 | 114.2 m | 25.0 m |
| 여의도 원래 정점의 표고 | 114.2 m | 21.7 m |
| 여의도 인접 격자 최대 높이 차 | 42.4 m | 3.0 m |
| 서울 도로 주변에서 10 m 초과 | 953 | 429 |
| 15 m 초과 | 247 | 97 |
| 20 m 초과 | 37 | 2 |
| 30 m 초과 | 6 | 0 |
| 공유 경계 표본 불일치 | 0 / 73,647 | 0 / 73,647 |

여의도 검사 범위는 망원 기준 동쪽 1,500~1,950 m, 남쪽 3,300~3,700 m다. 원래 정점은 동쪽 1,750 m, 남쪽 3,546.875 m에 있다. 20 m 초과로 남은 두 표본은 [북쪽 강변](https://yoophi.github.io/seoul-tour/#v=10000,20,1969,0.35,0.45,700)과 [남쪽 강변](https://yoophi.github.io/seoul-tour/#v=6062,20,5359,-0.25,0.45,670)에서 강물과 인접 육지를 가로질러 비교한 값이다. 두 화면과 표고를 확인한 뒤 물가 경계를 보존했다.

- **확인한 범위** — 로컬 빌드와 테스트 171개 통과. 한강 교량 29개의 중심과 양쪽 끝선을 5 m마다 검사했다. 전경·중간·상세 표본, 여의도 건물 기단과 숲의 표본 지점도 [회귀 검사](../test/terrain.test.js)에 포함했다. [GitHub 빌드와 배포 기록](https://github.com/yoophi/seoul-tour/actions/runs/49230620747)을 함께 확인할 수 있다.
- **공개본 확인** — 2026년 12월 14일 15시 56분경 공개 주소에서 여의도 교차로가 정상적으로 이어졌다. 배포된 전경 표고와 뷰어가 로컬 빌드와 일치했다. 압축 파일의 크기에 차이가 있어 여의도 상세 조각 `x1z2-5`의 압축을 해제하고 전체 내용을 대조했다. 상세 조각, 구역별 위치·경계, 전용 모형의 바닥 높이가 일치했다.
- **검증의 한계** — 현장 실측, 모든 도로의 종단 경사, 전 구역의 모든 시야각, 전체 산책 코스의 실제 재생 검사는 수행하지 않았다. 교량 검사는 상세 지면과 모델 상판의 높이를 대조한다. 교각과 진입 램프의 실측 치수나 모든 차량의 주행까지 보증하지 않는다.
- **후속 변경** — [재생성 방법과 주의사항](../docs/SEOUL-TOUR-LESSONS.md)을 따른다. 같은 시점으로 다시 비교하려면 위 표의 링크에서 `#v=` 뒤 여섯 값을 그대로 사용한다.

## 2026년 12월 14일 추가 작업

- [43158b1](https://github.com/yoophi/seoul-tour/commit/43158b1)에서 디버그 화면의 건물 선택에 원본 행·기존 전용 ID·현재 시점과 자유 요청을 담은 지시문 미리보기 및 복사를 추가했다. 브라우저에서 일반 건물과 전용 모형을 각각 선택하고 복사를 확인했다.
- [782015a](https://github.com/yoophi/seoul-tour/commit/782015a)에서 [나홀로나무와 올림픽공원 군락](../docs/OLYMPIC-TREE.md)을 개선했다. 공원 전체와 나무 근처의 항공사진을 대조하고 전후 5개 시점을 기록했다.
- [2ab303e](https://github.com/yoophi/seoul-tour/commit/2ab303e)에서 [21개 추천 산책 경로](../docs/WALK-REVIEW.md)의 보행면·식생·담장·교량 하부를 개선했다. [156쌍 비교](https://yoophi.github.io/seoul-tour/walk-review/)와 출발부터 도착까지 재생 기록을 별도로 보관했다.

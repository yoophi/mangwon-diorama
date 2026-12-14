# 공원과 광장의 시설 24곳

2026년 12월 14일 · [서울 가상 투어에서 광화문광장 열기](https://yoophi.github.io/seoul-tour/#v=6480,40,-1900,0.41,0.83,422) · [시설별 좌표·설명·시점](../src/park-sites.js) · [모형 코드](../src/park-models.js)

서울 지도에서 **장소 검색 → 공원·광장**을 누르면 광장 2곳과 공원 8곳의 시설을 골라 볼 수 있다. 이전·다음·무작위 버튼으로 둘러보고 검색으로 돌아오면 선택과 스크롤이 유지된다. **지형 · 땅**과 **기타 건물**을 켜면 모형이 보인다. 나홀로나무도 이 목록에서 찾는 명소여서 같은 레이어로 묶었다.

운영기관 자료에서 시설과 형태를 확인하고, 원본 지도와 위치를 대조할 수 있는 대상을 우선했다. 한 지점 안의 작은 부속물은 묶어서 센다. 명량분수와 이순신 동상처럼 따로 접근할 수 있는 대상은 나눴다. 기존 서울숲 거울연못, 어린이대공원 음악분수, 올림픽공원 세계평화의문·경기장 등은 유지했으며 신규 24곳에 포함하지 않았다.

## 같은 시점에서 본 변화

봄 14시 30분, 같은 카메라 좌표로 로컬 빌드의 3D 화면을 캡처했다. 링크는 시점을 복원한다. 계절·시간·교통과 보행자는 현재 설정에 따라 달라질 수 있다.

| 위치와 확인할 부분 | 변경 전 | 변경 후 |
|---|---|---|
| [광화문광장](https://yoophi.github.io/seoul-tour/#v=6480,40,-1900,0.41,0.83,422) 중앙의 건물과 차도 | ![광장을 가로막은 건물](../research/evidence/parks/before-plaza.png) | ![광장 중앙 보행로, 세종대왕과 이순신 동상](../research/evidence/parks/after-plaza.png) |
| [감사의 정원](https://yoophi.github.io/seoul-tour/#v=6455,41,-1996,0.39,0.58,76) 조형물 배열 | ![기존 건물과 잔디](../research/evidence/parks/before-garden.png) | ![석재 조형물과 양쪽 보행로](../research/evidence/parks/after-garden.png) |
| [탑골공원](https://yoophi.github.io/seoul-tour/#v=7497,39,-1793,-0.6,0.58,149) 지붕과 기둥 사이 | ![단층 건물로 표시된 공원](../research/evidence/parks/before-tap.png) | ![석탑과 팔각정, 비각](../research/evidence/parks/after-tap.png) |
| [서대문독립공원](https://yoophi.github.io/seoul-tour/#v=4951,60,-1909,1.02,0.51,86) 아치 통로 | ![보행로 위의 4층 건물](../research/evidence/parks/before-gate.png) | ![가운데가 뚫린 석조문](../research/evidence/parks/after-gate.png) |
| [서울숲](https://yoophi.github.io/seoul-tour/#v=12234,19,1234,0.51,0.63,109) 입구 쪽 시설 | ![나무와 산책로](../research/evidence/parks/before-forest.png) | ![바닥분수와 군마상](../research/evidence/parks/after-forest.png) |
| [어린이대공원](https://yoophi.github.io/seoul-tour/#v=15813,48,594,0.53,0.48,116) 팔각당과 연결동 | ![일반 건물 외관](../research/evidence/parks/before-pal.png) | ![팔각당의 기와 지붕과 전망층](../research/evidence/parks/after-pal.png) |

## 자료 대조표

아래 숫자는 공개 근거가 있는 제원이다. [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 서울 추출본에서 점(n)과 선·윤곽(w)을 대조했다. OSM 파생 위치 자료에는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 적용한다. 안내도와 사진은 위치·사실 확인에만 사용했다. 비교 이미지는 이 프로젝트에서 직접 그린 장면이다.

| 구역과 지점 | 공개 근거와 반영한 특징 | 지도 객체와 판단 |
|---|---|---|
| 광화문광장 중앙 보행로 | [서울시 광장 안내](https://uri.seoul.go.kr/ghm/facility/list.do?codeId=CODE_01&mid=1011&siteGrpKey=ghm&siteId=ghm)와 [지하 전시관](https://mediahub.seoul.go.kr/archives/2018754)을 대조했다. 세종문화회관 앞 석재 바닥과 벤치를 표현했다. | w759569676 안쪽의 일부 구간만 표현했다. 지하 공간의 실제 경계는 미확인이다. |
| 감사의 정원 | [서울시 개장 안내](https://news.seoul.go.kr/culture/archives/532816)의 6.25 m 조형물 23개를 남북 한 줄로 배치했다. | w1518476437. 간격과 식재는 추정했다. |
| 세종대왕 동상 | [서울미래유산](https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=393)의 6.2 m 좌상과 4.2 m 기단을 분리했다. | w380883710 중심을 사용했다. n3841809527 표식과 중복 배치하지 않았다. |
| 세종대왕 과학기구 | [서울시 현장 기록](https://mediahub.seoul.go.kr/archives/2005268)에서 확인한 혼천의·측우기·앙부일구를 한 지점으로 묶었다. | n3841809478, n3841809480, n3841809481. 기구별 세부 치수는 추정했다. |
| 이순신 장군 동상 | [서울미래유산](https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=391)의 6.5 m 입상과 10.5 m 기단을 구분했다. | n2653074012. 인물은 단순화했다. |
| 명량분수 | [광장 현장 기록](https://mediahub.seoul.go.kr/archives/2005250)에 따라 동상 남쪽에 물줄기를 배치했다. | 동상과 광장 보행축을 기준으로 위치·폭·노즐을 추정했다. |
| 청계광장 스프링 | [서울시 해설](https://mediahub.seoul.go.kr/archives/2015785)의 높이 범위 20~21 m에서 20.5 m로 설정했다. | n3806620356. 두 색의 나선 표면으로 요약했다. |
| 탑골공원 원각사지 십층석탑 | [국가유산청](https://www.heritage.go.kr/heri/cul/culGuidePostDetail.do?ccbaCpno=1111100020000&ccgbGbtype=IND&ccgbGbtypeNo=1&pageNo=1_5_0_0)의 12 m 석탑과 보호각 골조를 분리했다. | w320791143. 원본 건물 중심을 우선했다. 보호각 15.6 m는 추정이다. |
| 탑골공원 팔각정·대원각사비 | [서울의 공원](https://parks.seoul.go.kr/park/detailView.do?key=2604070019&pIdx=60&tabTarget=1)과 [서울역사편찬원](https://history.seoul.go.kr/bbsctt/view.do?bbscttSn=2510140001&key=2210200044)에서 확인한 두 시설의 평면과 지붕을 구별했다. | w320791145, w320791141. 팔각정은 원본 건물 중심, 비각은 OSM을 기준으로 했다. |
| 서대문독립공원 독립문 | [서울기록원](https://archives.seoul.go.kr/contents/dongnimmun2)의 폭 11.48 m, 높이 14.28 m를 적용했다. | w777660094 방향과 지도의 보행축을 대조했다. 아치 곡률과 깊이는 추정했다. |
| 남산공원 팔각정·봉수대 | [서울 한양도성](https://seoulcitywall.seoul.go.kr/wallcourse/4.do)과 [서울역사박물관](https://museum.seoul.go.kr/www/board/NR_boardView.do?bbsCd=1182&seq=20221212095517201&sso=ok)의 정상부 시설을 참고했다. | w1555991263, w378371654. 복원 시설을 단순화했다. 역사적 원형의 고증은 범위에서 제외했다. |
| 여의도공원 세종대왕 동상 | [서울시 현장 기록](https://mediahub.seoul.go.kr/archives/2002858)의 10 m 동상과 주변의 과학기구를 묶었다. | w402090011, n13935466701, n13935466703, n13935467301, n13935469601. 광화문 좌상과 구별했다. 기단 비율은 추정했다. |
| 여의도공원 여의정·사모정·태극기 게양대 | [공원 안내도](https://parks.seoul.go.kr/maps/yeouido/yeouido_map_KR.pdf)와 [서울시 시설 안내](https://parks.seoul.go.kr/park/detailView.do?key=2604070019&pIdx=21&tabTarget=2)의 두 정자와 50 m 게양대를 반영했다. | w686292190, w686292185, n5160162326. 처마와 깃발 세부는 추정했다. |
| 서울숲 군마상·바닥분수 | [서울숲 안내도](https://parks.seoul.go.kr/maps/dreamforest/%EC%84%9C%EC%9A%B8%EC%88%B2%EC%95%88%EB%82%B4%EC%A7%80%EB%8F%84_1.pdf)의 02·03번 시설과 [군마상 현장 기록](https://leeesann.tistory.com/2237)의 여섯 마리를 반영했다. | n6807931336, w924019515. 말의 자세와 정렬, 분사 높이는 연출이다. |
| 보라매공원 음악분수·중앙바닥분수 | [공원 안내](https://parks.seoul.go.kr/content.do?key=2604300015)와 [안내도](https://parks.seoul.go.kr/maps/boramae/boramae_map.pdf)를 대조해 연못의 부채꼴 물줄기와 원형 바닥분수를 구분했다. | w615438263, n5819711934, n5826231801~1804, w282907453. 수면 노즐 간격은 추정했다. |
| 서울어린이대공원 팔각당 | [서울시 리모델링 자료](https://culture.seoul.go.kr/culture/cmmn/file/fileDown.do?atchFileId=d0e74efa65ae402b8b7341b82d3ed8d4&bbsId=&fileSn=2&menuNo=200051)에서 확인한 지상 4층과 전망 공간을 표현했다. | w629022482와 지도 두 행을 대조했다. 지하 1층을 제외하고 지붕 포함 21.5 m로 추정했다. |
| 올림픽공원 나홀로나무 | [운영기관 올림픽공원 9경](https://www.ksponco.or.kr/olympicpark/menu.es?mid=a20107010000)의 약 10 m 측백나무를 가지와 수관 덩어리로 만들었다. | n3739451104. 언덕 표고를 유지했다. |
| 올림픽공원 장미광장 | [화단별 품종과 출처](OLYMPIC-FLORA.md). 지형과 나무 레이어에서 볼 수 있다. | n6402379776 주변 원형 보행로 기준. 화단 안의 식재 간격은 추정했다. |

## 일반 건물과의 중복 처리

원본 배열과 순서는 보존한다. 아래 8개 행만 전용 모형이 소유하며 구역 지도와 서울 전역의 일반 건물 생성 단계에서 제외한다. 원본 속성은 지도 행의 값으로 해당 시설의 실제 건물 등록을 뜻하지 않는다.

| 구역과 행 | 원본 지상층·용도 | 전용 모형 |
|---|---|---|
| x3z-1 4107, 161 | 각각 2층 문화및집회시설 | 광장과 겹치는 두 지상 덩어리를 보행로와 감사의 정원으로 교체 |
| x4z-1 260, 4874, 1403 | 1층, 1층, 층수 미상 | 석탑 보호각, 팔각정, 대원각사비 |
| x2z-1 1639 | 4층 제1종근린생활시설 | 독립문 보행축과 겹치는 건물을 석조문으로 교체 |
| x8z0 7509, 2848 | 두 행 모두 4층 창고시설 | 팔각당 본관 4층과 낮은 부속동을 한 모형으로 통합 |

## 확인한 내용과 한계

- 24곳을 네 가지 상세 단계로 생성했다. 단계별 삼각형 상한은 300, 1,500, 8,000, 20,000개다. 높이, 유한한 정점과 인덱스, 소유 행 중복, 독립문 통로, 지면 높이와 가로수 보존을 검사했다.
- 서울 304개 구역의 공유 경계 573개를 대조했다. 독립문 부근의 경계 차이 0.12 m를 수정했다. 재현은 저장소 루트에서 `npm run build`, `npm test`, `node scripts/check-terrain.js` 순서로 한다. 구현 커밋의 로컬 테스트 180개가 통과했다.
- 데스크톱에서 23개 진입 시점, 검색·다음 결과, 광화문광장 야간과 지형·기타 건물 전환을 확인했다. 전경 단계에서는 기존 정책대로 개별 건물이 생략된다.
- 개별 시설의 실측 도면과 현장 측량은 확보하지 않았다. 위에 명시한 제원 이외의 형상과 색, 기단·식재·벤치, 외곽선의 세부는 근사치다. 분수는 가동 장면을 정적으로 표현하며 실제 운영 시간과 연동하지 않는다. 실내와 지하, 조각의 세밀한 도상, 모든 모바일 기기와 보행 경로는 검증하지 않았다.

[올림픽공원 나홀로나무의 수관과 공원 수목 분포 개선 및 전후 사진](OLYMPIC-TREE.md)

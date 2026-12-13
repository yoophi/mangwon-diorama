# 서울 5대 궁궐의 건물과 지형

[서울 지도에서 경복궁 보기](https://yoophi.github.io/mangwon-diorama/metro.html#v=6460,48,-2590,.37,.785,810) · [고궁 10장면 변경 전후 비교](https://yoophi.github.io/mangwon-diorama/studies/landmarks/#gb)

서울 지도에서 **검색 → 고궁**을 누르면 정전 다섯 곳이 나온다. 개별 전각이나 후원은 **랜드마크** 목록 또는 검색어로 찾을 수 있다. 여러 건물이 한 묶음인 경우에는 대표 전각으로 이동한다.

## 목록과 조사 범위

[서울시의 5대 궁궐 분류](https://www.seoul.go.kr/seoul/history.do)에 따라 경복궁·창덕궁·창경궁·덕수궁(경운궁)·경희궁을 선정했다. [운현궁은 별도의 왕실 사저](https://mediahub.seoul.go.kr/archives/2001849)로 구분하고 기존 지도 표기를 유지했다. 종묘도 이번 궁궐 모델 범위에서 제외했다.

| 지도에서 보기 | 건축의 특징과 모델 적용 | 마당과 정원 | 조사 자료 |
|---|---|---|---|
| [경복궁](https://yoophi.github.io/mangwon-diorama/metro.html#v=6460,48,-2590,.37,.785,810) | 기존 광화문에서 흥례문·근정문·근정전과 강녕전 일대로 이어지는 축을 살렸다. 근정전에는 두 단의 월대와 계단, 난간을 두었다. | 경회루의 48개 돌기둥과 다리 세 곳, 향원지의 육각 정자와 북쪽 취향교를 표현했다. | [서울시 경회루와 향원정](https://mediahub.seoul.go.kr/archives/2019337) · [서울역사편찬원 경복궁 중건 기록](https://history.seoul.go.kr/ebook/getFile/pvGtOcoF6I3/pdf#page=159) |
| [창덕궁](https://yoophi.github.io/mangwon-diorama/metro.html#v=7785,51,-2664,.4,.74,443) | 돈화문과 인정전 일대, 청기와를 얹은 선정전, 낙선재 일대의 방향을 각각 잡았다. | 부용지의 작은 섬과 숲을 남기고 물가의 부용정과 위쪽 주합루의 높이 차를 살렸다. | [궁능유적본부 관람 동선](https://royal.khs.go.kr/ROYAL/contents/R701000000.do?schGroupCode=cdg) · [서울시 후원 해설](https://mediahub.seoul.go.kr/archives/1259398) |
| [창경궁](https://yoophi.github.io/mangwon-diorama/metro.html#v=8105,42,-2620,1.27,.72,381) | 홍화문·명정문·명정전의 동향 배치와 단층 정전, 통명전 일대를 표현했다. | 옥천교 쪽 물길과 춘당지 수면을 정리하고 대온실의 골조와 화단을 만들었다. | [궁능유적본부 창경궁 소개](https://royal.khs.go.kr/ROYAL/contents/R103010000.do) · [관람 구역](https://royal.khs.go.kr/ROYAL/contents/R702000000.do?grpCode=cgg) |
| [덕수궁](https://yoophi.github.io/mangwon-diorama/metro.html#v=6330,48,-1187,.17,.78,424) | 중화전·중화문의 목조 건물과 석조전의 밝은 열주, 서관을 구분했다. | 중화전 앞 품계석과 어도, 석조전 분수와 좌우 대칭 화단을 배치했다. | [서울시 중화전과 석조전](https://mediahub.seoul.go.kr/archives/2002841) |
| [경희궁](https://yoophi.github.io/mangwon-diorama/metro.html#v=5715,56,-1780,.87,.63,246) | 기존의 큰 건물 하나를 숭정전·숭정문과 회랑으로 나누고 뒤쪽 자정전 일대를 구성했다. | 기울어진 궁역의 축을 따라 박석 마당을 놓고 바깥쪽 경사에 연결했다. | [서울역사박물관 전각 소개](https://museum.seoul.go.kr/www/intro/annexIntro/annex_20/annex_20_04.jsp?sso=ok) |

## 구현 범위

- [건물 배치](../src/palace-sites.js)는 기존 지도 건물과 도로, 수면의 윤곽을 대조한 16개 권역이다. 기존 근정전을 갱신하고 15개 권역을 추가했다. 기존 광화문은 별도 모형으로 유지했다. 일반 건물의 원본 행 102개를 중복 렌더링에서 제외한다. [원본 데이터와 이용 조건](../COVERAGE.md)
- [전각 모형](../src/palace-models.js)은 확대 단계에 따라 지붕 윤곽에서 기둥·창호·단청과 기와 선으로 세부 묘사를 늘린다. 용도 레이어는 **기타 건물**이다. 지형을 끄면 전각과 전용 라벨이 숨겨진다.
- [지표 처리](../src/palace-grounds.js)는 마당과 연못 구역의 높이를 맞추고 가장자리를 주변 지형에 연결한다. 석재 포장과 어도, 화단은 지형에 그린다. 가로수와 도로 원본은 유지한다. 건물 주변의 자동 생성 수목을 정리하고 연못 섬과 길가에 수목을 추가했다.
- 건물 크기, 재료, 기단 높이, 전각 사이 간격, 식재와 포장은 **지도용 근사치**다. 시대별 원형 복원과 전체 부속채의 실측 재현은 범위에 포함하지 않았다. 실내를 구현하지 않았으며 보행 높이는 지표를 따른다.

## 확인 방법

`npm run build` 후 `npm test`를 실행한다. [고궁 검사](../test/palaces.test.js)는 정전 목록과 방향, 기단과 지면의 높이 차, 구역 경계 수면, 원본 중복과 새로 심은 나무의 수면 침범을 확인한다. [랜드마크 검사](../test/landmarks.test.js)는 4개 모델 단계의 형상과 삼각형 수를 확인한다.

[브라우저 검사](../scripts/landmarks-smoke.cjs)로 1200px과 390px 너비에서 고궁 목록, 전체 35개 검색 지점 이동과 도로 전용 모드 복원을 확인했다. 390px은 데스크톱 Chrome의 좁은 화면이다. [비교 페이지](https://yoophi.github.io/mangwon-diorama/studies/landmarks/#gb)의 고궁 장면은 같은 시점과 시간대에서 촬영했다.

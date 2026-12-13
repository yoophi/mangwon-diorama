# 서울 3D 지하철

[서울 3D 지도](https://yoophi.github.io/mangwon-diorama/metro.html)에서 줌 3부터 역명과 호선 배지를 표시한다. 검색창에 망원역, 신촌역, 6호선 등을 입력하면 해당 역으로 이동할 수 있다. 지역명과 역명이 비슷한 경우 검색 결과에서 색상 배지가 붙은 항목을 선택한다.

## 자료와 적용 범위

- 서울특별시 교통정책지원시스템(TAIMS) [지하철역 좌표정보](https://t-data.seoul.go.kr/dataprovide/trafficdataviewfile.do?data_id=36), 저작권자표시(BY), 2026-12-13 수집. CSV의 경위도를 망원 기준 미터 좌표로 변환하고 역명과 환승 정보를 가공했다.
- [서울시 수도권 전철 노선도](https://english.seoul.go.kr/wp-content/uploads/2025/09/route-map.pdf)와 [기후동행카드 이용 범위도](https://japanese.seoul.go.kr/wp-content/uploads/2025/08/cliamte-card-service-availability.pdf)를 참고해 승객 기준 노선, 분기와 색 계열을 정리했다. 화면용 RGB는 지도 배경과 가독성을 고려한 근사값이다.
- 서울을 지나는 19개 노선 중 38 × 32 km 지도에 들어오는 369개 역을 수록했다. 경계 안의 인접 시 역도 포함한다. 여러 노선이 지나는 92개 역은 대표점 하나로 합쳤다. 승강장이나 출입구의 정확한 위치와 다를 수 있다. 신촌역 두 곳은 분리하고 총신대입구는 이수역으로 묶었다. 자료의 뚝섬유원지는 자양, 화전은 한국항공대로 표기했다.
- 실시간 운행 정보는 제공하지 않는다. [한국교통안전공단의 GTX-A 연결 사업 안내](https://main.kotsa.or.kr/portal/bbs/report_view.do?bbscCode=report&bbscSeqn=18907&menuCode=05010200)를 참고했다. 서울역과 수서 사이의 직결 영업을 확인하지 못해 분리했다. 삼성역에는 2호선만 표시한다.

## 갱신

1. 위 자료 페이지에서 지하철역_GEOM CSV를 다운로드한다. 이번 [원본 파일](https://t-data.seoul.go.kr/dataprovide/download.do?id=10229)의 SHA-256은 `f6a1eb4282660041ce791ef9391848f320a3b8f7ea7ffbd4365372ea6e5b1608`이다.
2. `src/subway-lines.js`에서 호선별 운행 순서와 색상을 확인한다. 숫자는 CSV 첫 열의 식별자다. 환승역 중 일부는 다른 노선의 식별자를 공유한다. 경부·경인·경원 구간과 2·5호선 지선, 6호선 순환 등은 ID 정렬만으로 복원할 수 없다.
3. `node scripts/subway.js stations.csv > src/subway-data.js`로 다시 생성한다. 누락된 ID, 범위 밖 좌표, 550 m 넘게 떨어진 동명역은 직접 확인한다. 일반 빌드는 외부 자료를 다시 받지 않는다.
4. `npm run build`와 `npm test`를 실행한다. 역 수나 연결 관계 변경 시 차이를 확인한 뒤 테스트와 문서를 갱신한다.

## 노선 보기

[지하철을 켠 서울 지도](https://yoophi.github.io/mangwon-diorama/metro.html?subway=1)에서 우측 상단 **전체 노선**을 눌러 한 노선만 고를 수 있다. 예를 들어 [6호선](https://yoophi.github.io/mangwon-diorama/metro.html?subway=1&line=6)을 고르면 합정역에는 환승 가능한 2호선 배지도 남는다. 여러 노선이 공유하는 구간은 나란히 표시한다. 역 중심 사이를 직선으로 연결하므로 지하 선로나 터널의 실제 형상과 다르다.

**라벨**을 끄면 역명은 사라지고 선과 정차 지점은 남는다. 지하철을 끄면 일반 지도로 돌아간다. 화면을 확대하면 일반 지도에서도 역명이 보인다. `scripts/metro-subway.cjs`로 데스크톱과 모바일의 색상, 호선 필터, 동명역 검색을 확인한다.

# 서울 3D 지도 · 망원역에서 시작하는 304구역

[서울 지도 열기](https://yoophi.github.io/mangwon-diorama/atlas.html) · [남산](https://yoophi.github.io/mangwon-diorama/atlas.html#x4z0) · [잠실](https://yoophi.github.io/mangwon-diorama/atlas.html#x9z2) · [강남대로 374 독립 지도](https://yoophi.github.io/mangwon-diorama/atlas.html?gangnam)

한 번에 2 × 2 km를 표시한다. 구역표에서 지명을 검색하거나 이웃의 점선 바닥을 누르면 이동한다. 망원을 기준으로 서쪽 6칸, 동쪽 12칸, 북쪽 8칸, 남쪽 7칸까지 펼쳤다. 19 × 16칸의 직사각형에는 서울 경계 밖도 포함된다.

[자료 범위](COVERAGE.md) · [건물 높이 대조](docs/BUILDINGS-ALL.md) · [장소·교통량 기준](docs/REGIONAL.md) · [추가 255칸 교차 검증](docs/REGIONAL_CHECK.md) · [단계별 작업 기록](EXPANSION.md)

[개발 이력과 연구 자료](research/README.md) · [FluffyDAG 계획과 검토 순서](research/fluffy-dag/README.md) · [구현·배포 커밋 대조표](research/COMMITS.md)

## 망원역 · 골목과 한강

[3D 디오라마 열기](https://yoophi.github.io/mangwon-diorama/) · [자료와 정확도](DATA.md) · [제작 일지와 원작 비교 10회](WORKLOG.md) · [남산과의 디자인 비교 및 개선 결과](docs/DESIGN-REVIEW.md)

[![망원동 봄 전경](public/shots/0-0.webp)](https://yoophi.github.io/mangwon-diorama/)

망원역에서 시장, 망리단길, 한강까지 2 km × 2 km를 정사영으로 둘러보는 Three.js 모형이다. [남산 정상과 골목](https://namsan-summit.bouncydell16.chatgpt.site/)의 조작과 시점 전환을 참고해 새로 구현했다.

- [건축 산책 → 강변과 공원 → 망원나들목](https://yoophi.github.io/mangwon-diorama/#mangwon-deck)에서 체육관과 주차장 상부 녹지, 테니스장을 확인한다.
- **망원역**에서 출구와 가로수를 확대해 본다. 건물을 누르면 층수와 높이 출처를 볼 수 있다.
- **동네 정보 → 망원 빵지도**에서 다섯 곳을 차례로 둘러본다. **생활시설**에서는 화장실, 편의점, 지하철 출구, 자전거 대여소, 공공시설을 선택한다.
- **라벨**에서 아홉 가지 표시 항목을 개별 선택하거나 한꺼번에 끈다. 지도가 복잡해지면 겹치는 이름을 줄인다.
- **레이어**에서 지형, 도로, 건물 세 종류, 나무, 차량·보행자를 켜고 끈다. 지형을 끄면 건물과 나무, 차량·보행자가 꺼지고 잠긴다. 지형을 다시 켜고 원하는 항목을 선택하거나 **전체 켜기**를 누른다. 차량·보행자는 도로도 필요하다.
- **레이어 → 도로만**은 높이 0 m의 평면에 도로만 표시한다. 원래 시점에서 회전, 확대, 이동할 수 있다. **지형만**을 누르면 건물과 도로가 없는 땅을 볼 수 있다. 라벨은 별도로 설정한다.
- 건물 주용도가 단독·공동주택이면 **주택**, 근린생활·판매·업무·숙박시설이면 **상업·업무 건물**, 그 외와 용도 미상은 **기타 건물**로 분류한다. 시장 아케이드는 상업·업무 건물, 망원역 출구는 기타 건물에 포함한다.
- **평면**을 누르면 같은 정사영 카메라로 높이 0 m의 지도를 볼 수 있다. 전경에서 전환하면 시점을 유지한다. 500 m 격자와 화면에 표시된 북·남변, 동·서변의 길이로 평행 여부를 확인한다. 다시 누르면 입체 모형으로 돌아온다.
- **용지**에서는 토지 이용과 필지선을, **표고**에서는 높이와 5 m 간격의 등고선을 본다.
- 서울 시각을 움직이면 조명과 차량 수가 변한다. **차량 수**를 누르면 TOPIS 지점별 시간 평균과 적용 방법이 나온다. 시내버스나 택시를 선택해 따라갈 수 있다.

드래그로 회전하고 휠로 확대한다. 스페이스바를 누른 채 드래그하거나 우클릭 드래그로 화면을 이동한다. 망원 상세 지도에서 스페이스바만 눌렀다 놓으면 차량과 보행자를 재생하거나 일시 정지한다. 터치 기기에서는 두 손가락으로 이동하고 확대한다. WebGL 2가 없는 환경은 같은 모형의 12개 계절·시간대별 전경을 보여준다.

## 실행과 배포

Node.js 24와 npm을 기준으로 한다.

```sh
npm ci
npm run build
npm test
python3 -m http.server 8080 --directory dist
```

망원의 지표와 도로 분리 이미지는 저장소에 포함된다. 원본 지도가 바뀌면 NumPy와 Pillow가 설치된 환경에서 `python3 scripts/paint.py --layers`로 `public/earth.webp`와 `public/network.webp`를 다시 만든 뒤 빌드한다.

main에 푸시하면 GitHub Actions가 빌드와 테스트를 실행한다. 성공한 동일 산출물을 gh-pages 브랜치에 보관한 뒤 GitHub Pages에 배포한다. PR은 빌드와 테스트까지만 수행한다. 운영 환경에서 별도 지도 API 키가 필요하지 않다.

## 정확도

5,811개 건물 외곽선 중 3,180개에 건축물대장 높이를 적용했다. 나머지 높이, 외벽, 출구의 세부 형태와 보행은 추정이다. 교통량은 2026년 11월 주변 지점의 일평균 패턴을 이용한 모형이다. 상호와 시설은 출처에 등록된 위치를 안내한다. 실시간 영업·개방 여부와 공사 상황은 반영하지 않는다.

## 재점검과 지역 확장

[노드별 개선 기록](REVIEW.md) · [원작과 대조한 10개 기능](docs/reference.md) · [연결 지도 제작 일지](EXPANSION.md)

동네 정보에서 상호, 업종, 도로명을 검색한다. 생활시설과 공원까지의 거리는 망원역 표시점 기준 직선거리다. 라벨 설정은 직접 변경할 때 해당 브라우저에 보관한다. 차량 수를 눌러 한 시간 단위로 비교할 수 있다.

빌드 후 정적 서버에서 Playwright와 Chromium이 설치된 환경으로 `node scripts/smoke.cjs http://127.0.0.1:4177/`을 실행하면 데스크톱, 모바일, 대체 화면을 확인한다.

### 구역별 지도

[구역별 높이 자료와 지표·도로·가로수 집계](COVERAGE.md)

[망원 중심 304구역](https://yoophi.github.io/mangwon-diorama/atlas.html) · [강남대로 374](https://yoophi.github.io/mangwon-diorama/atlas.html?gangnam) · [서울월드컵경기장](https://yoophi.github.io/mangwon-diorama/atlas.html#n)

3D 점선 바닥 또는 가장자리의 지명을 눌러 이동한다. 현재 2 × 2 km 구역 한 개만 입체로 보인다. 가장자리 ‘준비중입니다’는 아직 데이터가 없는 방향이다. 회전과 확대 중에도 방향 버튼은 유지되며 ‘시야 복원’으로 시야를 복원한다. 구역표에서는 위치를 직접 고를 수 있다. 강남은 독립된 2 × 2 km 지도다.

구역판은 scripts/atlas-smoke.cjs로 시각과 시설, scripts/regions-smoke.cjs로 데스크톱과 모바일 구역 이동을 검사한다. 첫 인자는 정적 사이트의 루트 URL이며 끝에 /를 붙인다. 제작 중간 파일은 배포 데이터에 통합했고 개별 구역을 다시 조사할 때 필요한 자료 종류는 [확장 기록](EXPANSION.md)에 적었다.

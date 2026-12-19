# 서울 가상 투어의 사람·자동차·지하철 모형

[추가 적용 후보 33종의 이미지와 삼각형 수 비교](KENNEY-RECOMMENDATIONS.html)에서 9개 분야의 적용 순서와 배치 조건을 확인할 수 있다. 신규 후보 31종과 비교 기준인 기존 세단·전동차 2종을 포함한다.

## 배포본과 사용 범위

세 배포본의 `License.txt`에서 Kenney의 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 표기를 확인했다. Train Kit에는 Guus Vermeulen과 Tony Schaer도 기재돼 있다. 아래 ZIP은 Kenney가 OpenGameArt에 올린 배포본이다.

| 모델 | 사용 파일 | 원본 배포 및 로컬 ZIP 이름 |
|---|---|---|
| [Blocky Characters 2.0](https://opengameart.org/content/blocky-characters) | character-m.glb, texture-*.png 12종 | [blocky-characters.zip](https://opengameart.org/sites/default/files/kenney_blocky-characters_2.0.zip) |
| [Car Kit 3.1](https://opengameart.org/content/car-kit) | sedan.glb, colormap.png | [car-kit.zip](https://opengameart.org/sites/default/files/kenney_car-kit_3.1.zip) |
| [Train Kit 1.1](https://kenney.nl/assets/train-kit) · [배포 페이지](https://opengameart.org/content/train-kit) | train-electric-subway-a.glb, colormap.png | [train.zip](https://opengameart.org/sites/default/files/kenney_train-kit_0.zip) |

- **걷기와 거리 보행자**는 같은 관절 구조에 12가지 얼굴과 복장을 적용한다. 출발 전과 이동 중 **경로**에서 캐릭터를 선택할 수 있다. 선택은 브라우저에 저장하고 공유 링크의 `character` 값은 해당 방문에만 적용한다. 기본은 탐험가(m)다. 거리 보행자의 외형은 경로의 최초 출발 위치로 결정한다. 일반 모형은 키 1.76m, 1인칭 시점은 기존 눈높이 1.60m다. 거대 모드의 키는 10·30·150m다. 같은 관절과 텍스처를 균일하게 확대하고, 기존 속도와 그림자 정책을 유지한다. 걸음은 원본 동작 클립 대신 이동 거리와 재생 시간에 맞춰 계산한다.
- **차량**은 일반 교통과 드라이브의 3D·버드뷰에 사용한다. 기존 차로에 맞춰 세단을 길이 4.28m, 너비 1.87m, 높이 1.64m로 조정했다. 차체 도장만 인스턴스별로 바꾼다. 일반 교통은 기존 표시 조건을 따르며, 넓은 시야에서는 바퀴를 생략한다. 국토지리정보원 도로를 켠 상태에서 기존 교통을 숨기는 동작도 유지한다.
- **지하철**은 모의 운행 중 **경로 → 현재 위치 → 열차 모형**을 켜면 핀 자리에 선두차 한 량을 보여 준다. 선로 진행 방향을 따르는 예시 모형으로, 크기는 가독성을 위해 최대 길이 19.5m로 제한한다. 기본 핀은 지면에 수직으로 세우고 최대 높이를 20m로 제한한다. 넓은 앞면은 열차와 같은 선로 진행 방향을 향한다. 카메라 회전과 기울기에는 영향을 받지 않는다. GPS에서는 위치 점 또는 진행 방향 화살표로 표시한다. 핀·열차·GPS는 모두 지도와 같은 깊이 버퍼를 사용하므로 건물 뒤로 가려진다. 역명은 화면에 따로 그린다.

## 보행자 표시와 구역 전환

사람은 배포본의 m·a·b·c·e·f·i·j·k·l·p·q 텍스처를 한 장에 4열 3행으로 배치한다. 캐릭터당 512×512화소다. 각 구역은 거리 보행자를 상체와 사지 총 다섯 묶음으로 그린다. 인스턴스 색상 속성에는 그림의 열·행을 전달한다. 플레이어의 선택은 별도로 관리한다.

구역이 전환될 때 이전 구역의 교통은 이미 숨겨진다. 공용 재질에 구역별 투명 마스크를 덧붙이면 걷기 캐릭터까지 흐려지고, 여러 구역이 바뀌면 같은 셰이더 변수가 중복 선언된다. `coverage`에서 `sharedKit` 메시를 제외해야 한다. 브라우저 검증 시 동작 줄이기를 끈 상태로 구역을 여러 번 넘어야 이 문제가 드러난다.

## 상세 지도 캐시

거리 보행자와 자동차의 `sharedKit` 메시가 쓰는 지오메트리와 텍스처는 여러 구역이 함께 사용한다. `streamMemory`는 각 자산을 처음 확인할 때 전체 캐시에 한 번만 더한다. 자동차 이미지가 늦게 도착하면 크기가 확인된 시점에 더한다. 구역별로는 인스턴스의 위치·방향과 색상 버퍼, 해당 구역 전용 자산만 계산하고 구역을 내릴 때 이 비용만 뺀다.

상세 구역을 선택하는 `allocateCells`에는 구역별 비용만 전달한다. 2048×1536 보행자 텍스처 한 장의 추정치는 밉맵을 포함해 16 MiB다. 이를 관절 다섯 묶음마다 더하면 보행자가 있는 칸마다 80 MiB가 잡혀 같은 줌에서도 주변 건물이 저해상도로 바뀐다. 디버그 화면의 캐시 수치는 이 계산에 따른 추정치이며 실제 GPU 메모리 사용량은 별도 측정해야 한다.

## 재생성

세 ZIP을 표의 로컬 이름으로 같은 디렉터리에 두고 저장소 루트에서 실행한다. 원본 ZIP과 별도 변환 프로그램은 서비스 실행에 필요하지 않다.

```sh
node scripts/kenney-models.js .openai/kenney
node --test test/kenney.test.js test/walk.test.js test/walk-detour.test.js
npm test
```

변환기는 GLB의 월드 변환을 적용하고 중복 정점을 합친 뒤 위치·법선·UV·인덱스를 압축해 차량·열차의 원본 PNG 또는 사람의 통합 텍스처와 함께 `src/kenney/*.json`에 저장한다. `src/kenney.js`는 처음 사용할 때 모델별로 메시와 재질을 생성한다. 구역이 해제될 때 공유 자원은 남겨 두고 구역별 인스턴스 버퍼를 해제한다.

| ZIP | SHA-256 |
|---|---|
| blocky-characters.zip | `5e123859aa0c1598342b600c6db197024a1d63eb9ec531398b310725f589887e` |
| car-kit.zip | `fac7dacac5c7874348cf19729af3ef205f3d366493edaf0a827d93f4fdf3d0c4` |
| train.zip | `cf50d77e8cbacbf38dd50826d4bce5392db8e4f67373d3c4e583b0ed0e474475` |

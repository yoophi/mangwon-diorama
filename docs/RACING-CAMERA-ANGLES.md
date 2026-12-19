# 레이싱 게임의 후방 추적과 조감 시점

수평을 0°, 수직 아래를 90°로 두고 화면 중앙의 시선이 아래로 기운 각도를 비교했다. 표는 각 게임의 소스에서 확인한 개별 사례다. 평지에서 차량이 수평이고 카메라 보간과 흔들림이 멈춘 상태를 기준으로 삼았다. 실제 주행 화면은 측정하지 않았다.

| 게임과 시점 | 하향각 | 설정과 시선 계산 근거 |
| --- | ---: | --- |
| SuperTuxKart · Standard | 약 9.93° | 정지 시 계산값. [표준 설정][stk-standard]과 [속도별 위치·주시점][stk-smooth] |
| Stunt Rally · Follow close | 11° | [기본 추적 설정][sr-presets]. [카메라 위치][sr-position]와 [주시점][sr-aim]에 같은 오프셋을 더한다. |
| Stunt Rally · Follow view / Follow near slow | 9° / 14° | [활성화된 후방 추적 프리셋][sr-presets]의 평지 설정이다. |
| Stunt Rally · Follow far slow / Follow far dist | 20° / 32° | [원거리 추적 설정][sr-presets]. [지형 기울기 보정][sr-position]이 0일 때의 값이다. |
| OpenStreetMap Racer · Chase | 약 15.01° | [장면의 회전 행렬][osm-scene]과 [차량 방향 추종 코드][osm-chase]에서 계산했다. |
| SuperTuxKart · Drone | 33° | [드론 설정][stk-drone]에서 보간을 끈다. [주시점][stk-target]과 [카메라 위치][stk-pos]의 높이 차는 수평 거리 × tan(33°)다. |
| OpenStreetMap Racer · Isometric | 35.264° | [직교 투영, 방위각 45° 고정][osm-scene]. [시선 회전][osm-basis]을 위치 보간과 분리한다. |
| OpenStreetMap Racer · TopDown | 90° | [직교 투영, 차량 진행 방향 추종][osm-scene]. [같은 회전 계산][osm-basis]을 사용한다. |
| Stunt Rally · Arena Up low | 90° | [설정값 −90°][sr-top]를 [고정 위치에서 X축 회전으로 적용][sr-arena]한다. |

## 각도 조절 범위

SuperTuxKart의 [카메라 설정 창][stk-slider]은 전방과 후방의 각도 입력을 각각 **0–80°**로, 화각 입력을 75–115°로 둔다. 표의 Stunt Rally와 OpenStreetMap Racer 값은 각 시점에 지정된 개별 값이다. 세 게임에 공통된 최솟값이나 최댓값은 확인하지 못했다.

## 위치와 시야각을 구분하는 두 가지 예

- **SuperTuxKart**의 [Standard 전방 각도 설정][stk-standard]은 0°다. [일반 주행 모드][stk-mode]에서 [보간 경로][stk-branch]를 따라 정지 상태에 수렴하면 [수평 거리][stk-smooth]는 `max(2.8 × √0.2, 2 × 1.0) = 2.0`이고 높이 차는 `0.85 − 0.5 = 0.35`다. 따라서 하향각은 `atan2(0.35, 2) ≈ 9.93°`다. 속도가 바뀌면 두 값 모두 달라진다. [Standard의 80°][stk-standard]와 [Drone의 100°][stk-drone]는 [1인 화면의 시야각(FOV)][stk-fov]이다.
- **OpenStreetMap Racer**의 [후방 카메라][osm-scene]는 피벗을 기준으로 위로 3, 뒤로 8만큼 떨어져 있다. 피벗을 바라본다고 가정하면 `atan2(3, 8) ≈ 20.56°`가 나온다. 실제로는 [카메라의 −Z축][osm-chase]이 시선을 정하므로 회전 행렬에서 읽은 하향각은 `atan2(0.259, 0.966) ≈ 15.01°`다. [기본 FOV 70°][osm-scene]는 [속도에 따라 별도로 넓어진다][osm-chase].

## 서울투어 적용

[시점 제어](../src/drive-camera.js)와 [렌더링](../src/metro-drive.js)에 사용한 설계값이다. 기존 공통 범위 15–85°를 시점별로 나눴다.

| 시점 | 기존 기본값 | 변경 기본값 | 조절 범위 | 설계 이유 |
| --- | ---: | ---: | ---: | --- |
| 3D 추적 | 40° | 14° | 8–40° | Stunt Rally의 14°와 OpenStreetMap Racer의 약 15°를 참고했다. 최솟값은 9° 근접 추적보다 조금 낮추고 기존 기본값까지 올릴 수 있게 했다. |
| 버드뷰 | 45° | 35° | 25–85° | 드론 33°와 등각 35.264°를 참고했다. 높이 10 m에서 차량까지 수평 이격이 약 19.3 m 이내가 되도록 하한을 정했다. 수직에 가까운 상한은 유지했다. |

- 3D는 줌 1배, 수직 화각 50°에서 위쪽 시선이 수평선보다 11° 위에 닿는다. 40°일 때는 수평선 아래 15°였다. 차량까지의 거리 설정 55 m는 유지했다. 낮은 각도에서는 도로 주변 건물이 차를 가릴 수 있다.
- 버드뷰는 원근 투영과 차량 방향 추종을 유지한다. 평지에서 가로 화면, 줌 1배, 수직 화각 62° 기준으로 화면 상단이 지면과 만나는 지점까지의 전방 거리는 차 기준 `10 / tan(기울기 − 31°) − 9 / tan(기울기)`다. 45°일 때 약 31 m, 35°에서는 약 130 m다. 장애물이 없는 평지의 기하 계산이며 실제 가시거리는 경사, 건물, 안개에 따라 달라진다.
- 두 시점의 25–40° 구간은 겹친다. 각도를 맞춘 채 거리 조절형 3D와 높이 고정형 버드뷰를 비교할 수 있다. 수직 정사영은 기존 90° 지도에서 제공한다. 시점을 바꾸면 각도와 줌을 별도로 복원한다.
- [망원역 → 강남역 재생 방법](ROAD-ROUTING.md)대로 Chrome 1100×680에서 출발 후 0.34, 3.45, 6.68, 9.5, 15.8 km 지점을 같은 배율로 비교했다. 3.45 km 지점에서 버드뷰의 화면 상단에 다음 횡단보도가 들어왔고, 9.5 km 지점에서 3D로 도로 양옆 가로수와 전방 굽은 구간이 함께 보였다.

[stk-slider]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/states_screens/dialogs/custom_camera_settings.cpp#L62-L68
[sr-presets]: https://github.com/stuntrally/stuntrally/blob/9a7efa5aea7f792f88220d75a6e0d9e22c8ea6e6/data/cars/cameras.xml#L22-L35
[sr-top]: https://github.com/stuntrally/stuntrally/blob/9a7efa5aea7f792f88220d75a6e0d9e22c8ea6e6/data/cars/cameras.xml#L50
[sr-position]: https://github.com/stuntrally/stuntrally/blob/9a7efa5aea7f792f88220d75a6e0d9e22c8ea6e6/source/ogre/FollowCamera.cpp#L152-L184
[sr-aim]: https://github.com/stuntrally/stuntrally/blob/9a7efa5aea7f792f88220d75a6e0d9e22c8ea6e6/source/ogre/FollowCamera.cpp#L235-L258
[sr-arena]: https://github.com/stuntrally/stuntrally/blob/9a7efa5aea7f792f88220d75a6e0d9e22c8ea6e6/source/ogre/FollowCamera.cpp#L219-L231
[osm-scene]: https://github.com/egore/openstreetmap-racer/blob/0e6e0234e25daf044efdf76dfce7b261a96a21e7/scenes/main.tscn#L224-L255
[osm-chase]: https://github.com/egore/openstreetmap-racer/blob/0e6e0234e25daf044efdf76dfce7b261a96a21e7/scripts/car_controller.gd#L916-L946
[osm-basis]: https://github.com/egore/openstreetmap-racer/blob/0e6e0234e25daf044efdf76dfce7b261a96a21e7/scripts/top_down_camera.gd#L189-L225
[stk-standard]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/config/user_config.hpp#L1088-L1121
[stk-drone]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/config/user_config.hpp#L1128-L1167
[stk-mode]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/graphics/camera/camera_normal.cpp#L208-L222
[stk-branch]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/graphics/camera/camera_normal.cpp#L353-L361
[stk-smooth]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/graphics/camera/camera_normal.cpp#L104-L168
[stk-target]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/graphics/camera/camera_normal.cpp#L384-L387
[stk-pos]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/graphics/camera/camera_normal.cpp#L473-L491
[stk-fov]: https://github.com/supertuxkart/stk-code/blob/d9801c670f13b46e3d522c476ba5550123b03eff/src/graphics/camera/camera.cpp#L131-L140

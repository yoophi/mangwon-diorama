# 조사 자료와 가공 방법

이 디렉터리는 2026년 12월 13일 실험의 여러 시점에 쓰인 코드와 절차를 보존한다. 현재 앱은 [public](../../public)의 가공 자료로 빌드한다. 재검증은 [저장소용 검사](../verify.mjs)를 사용한다.

## 자료별로 따라가기

| 자료와 역할 | 당시 처리 과정 | 남은 제약 |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright) 도로·시설·토지 | [초기 좌표 변환](research/base.py), [전국 PBF 절단](expansion/geo/pbf_subset.py), [구역별 분류](expansion/geo/bulk_index.py) | 초기 소범위 API와 12월 11일자 [Geofabrik 추출본](https://download.geofabrik.de/asia/south-korea.html)의 선형이 일부 달랐다. [경계 보정](../../docs/GEOGRAPHY4.md)을 참조한다. |
| [Terrarium 지형](https://registry.opendata.aws/terrain-tiles/)과 [Esri 항공영상](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) | [초기 모자이크](research/terrain.py), [공통 고도장](expansion/geo/dem_bulk.py), [수면·도로 비교](expansion/geo/audit_bulk.py) | 표고는 격자에 다시 표본화했다. 영상은 누락과 수변 대조에만 썼다. |
| [마포구 연속지적도](https://www.data.go.kr/data/15162460/fileData.do)와 [서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) | [필지 좌표 변환](research/fit.py), [건물 외곽선 비교](research/city.py), [용지색 분류](research/uses.py) | 지번과 대표점을 대조했다. 경계에 걸친 건물을 필지별로 자르지 않았다. |
| [건축물대장 표제부 OA-22424](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) | [망원 대장 추출](research/reg.py), [서울 대장 색인](expansion/build/all_register.py), [확장부 조립](expansion/build/city.py), [고층 건물 확인](expansion/build/high60.py) | 주소 하나에 여러 동이 있어 연면적·층수·연도와 후보 유일성을 비교했다. 개별 동을 수정한 사례는 [개발 이력](../README.md)에 있다. |
| [Overture](https://overturemaps.org/attribution/)와 [동아시아 건물 자료](https://doi.org/10.5281/zenodo.8174931) | [초기 후보 투영](research/ov.py), [외곽 후보 처리](expansion/build/ov_batch.py), [조각별 출처 확인](expansion/build/verify_batch.py) | 망원 중심은 서울시 윤곽으로 교체했다. 서울 밖의 OSM·Overture 보완분은 별도로 집계했다. |
| [서울시 가로수 OA-23040](https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do) | [초기 수종 추출](research/street.py), [건물 충돌 확인](research/collision.py), [수관 제한](expansion/local/canopy.py) | 서울시 가로수 좌표가 없는 134칸이 있다. 공원과 산의 연출 수목은 별도다. |
| [공중화장실 OA-22586](https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do), 가게와 명소 | [생활시설](research/guides.py), [초기 상점 후보](research/shops.py), [지점 선별](expansion/local/selection.py) | 후보는 탈락한 장소도 포함한다. 망원 최종 상호와 각 출처는 [places.json](../../public/places.json)에 있다. |
| [서울 TOPIS 교통량](https://topis.seoul.go.kr/refRoom/openRefRoom_2.do) | [시간대 평균](research/profiles.py), [도로별 관측소 선택](expansion/local/selection.py), [최종 대조](expansion/local/audit_local.py) | 2026년 11월 패턴으로 화면의 차량 비율을 조정한다. 관측소가 없는 도로에는 대체 지점의 패턴을 적용했다. |

## 조사 당시의 파일 구조

- [research](research/)는 망원 초기 모형과 수정 실험이다. `mangwon/dist`는 초기 제작본이며 `mangwon-diorama`는 공개 앱이었다. 두 작업 폴더와 `research`, `expansion`이 같은 상위 폴더에 있었다.
- [expansion/build](expansion/build/)는 건물 분석용 코드다. [expansion/geo](expansion/geo/)에는 [인접 구역](expansion/geo/README.md), [2~3단계](expansion/geo/RINGS.md), [4~12단계](expansion/geo/BULK.md)의 지형·도로 처리법이 있다. 7단계부터는 서쪽 한계 때문에 정사각형 공식이 적용되지 않는다.
- [expansion/local](expansion/local/)의 [초기 절차](expansion/local/PIPELINE.md)와 [확장부 검사](expansion/local/audit_local.py)는 가로수·가게·교통량을 다룬다. 각 분야에서 만든 `expansion/data/<구역 ID>`의 JSON을 [블록 생성기](../../scripts/blocks.py)가 합쳤다. [당시 대조 코드](research/verifyall.py)는 이 중간본을 읽는다.

[11개 주요 입력의 크기와 SHA-256](../evidence/inputs.json)은 같은 판본인지 확인하기 위한 값이다. 예를 들어 실제 사용한 표제부는 276,444,684바이트다. 별도로 참고한 9월 8일 조사 메모의 262,234,541바이트 CSV와 구분해야 한다.

과거 스크립트에는 초기 형식을 전제로 파일을 덮어쓰거나 외부 서비스에 요청하는 코드가 있다. 일부는 원래의 가상환경, 당시 파일과 캐시를 요구한다. 별도 작업 사본에서 필요한 단계만 검토하고 출처를 확인하지 못한 pickle 캐시는 열지 않는다. 공개용 `upis.py`에서는 당시의 고정 서비스 주소를 `UPIS_QUERY_URL` 환경 변수로 바꿨다. 자료 재수집과 전 단계 재실행은 이번 복원 검증 범위에 포함하지 않았다.

OSM 파생 자료는 © OpenStreetMap 기여자, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)이다. Qian Shi 등의 동아시아 건물 자료는 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)이다. [중심부 출처](../../DATA.md)와 [확장부 출처](../../docs/BUILDINGS-ALL.md)에서 원자료별 가공 범위를 확인할 수 있다.

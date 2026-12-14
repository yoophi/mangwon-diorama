# 서울 가상 투어 거리뷰 활용 조사

2026-12-14 · [기준 코드 470d75a](https://github.com/yoophi/seoul-tour/tree/470d75a) · [망원시장 걷기](https://yoophi.github.io/seoul-tour/metro.html?walk=market&camera=first) · [망원 상세](https://yoophi.github.io/seoul-tour/mangwon.html)

**망원시장 걷기에서 지붕과 매대를 먼저 구현하는 것을 추천한다.** 걷기 모드에 기본 예시 경로가 있고 망원 상세 지도에 이미 해당 모형이 있어 두 화면을 비교하기 좋다. 입구는 한국관광공사 공개 사진으로 보완할 수 있다. 세 지도사의 거리 사진은 이용자가 현장을 별도로 보는 용도로 두고, 건물별 특징을 추출해 배포하는 작업은 별도 이용권을 확보한 자료로 진행한다.

## 망원시장에서 확인한 개선점

[망원 상세 코드](../src/main.js#L145-L165)는 [시장 중심선](../src/locations.js#L1)을 따라 4m 간격으로 기둥·지붕·매대를 놓는다. [서울 전체 지도 구역 생성](../scripts/metro-chunks.js)과 [걷기 시점의 상세 렌더링](../src/metro-detail.js)은 이 모형을 불러오지 않는다. [건물 생성 코드](../src/metro-worker.js)에서 쓰는 [점포 규칙](../src/city.js#L62-L96)은 주용도와 [도로를 향한 벽의 방향·길이](../src/facades.js)로 쇼윈도를 정한다. 차양은 벽 길이가 3.5m를 넘고 건물별 스타일 값이 0.16을 넘을 때만 생긴다. 주택 1층에 있는 가게는 이 규칙에서 빠질 수 있다.

[시장 산책로](../src/walk-route.js) 264.69m를 따라 0~264m에서 1m마다 좌우로 15m까지 직선을 그어 가장 먼저 닿는 벽을 셌다. 거리 기준 15m는 이번 조사에서 정했다. 아래는 평면 도형을 이용한 진단이며 실제 점포 수나 화면에서 보이는 면적을 뜻하지 않는다.

| 확인 항목 | 결과 | 디자인에 미치는 영향 |
|---|---:|---|
| 양쪽 530개 표본 중 외벽에 닿은 표본 | 333개, 건물 윤곽 32개 | 나머지 197개에는 교차로와 빈 공간도 포함되므로 매대를 연속 배치하지 않는다. |
| 그중 쇼윈도 조건을 만족한 표본 | 208개, 건물 윤곽 19개 | 남은 125개 표본은 1층 업종과 출입구를 확인할 우선 대상이다. |
| 기존 아케이드의 첫 67개 단면에서 좌우 기둥 중심이 건물 윤곽 안에 있는 경우 | 134곳 중 2곳 | 아케이드 시작점에서 52m와 80m 진행한 오른쪽 기둥이다. 걷기 경로와 아케이드의 시작점은 다르다. |

기둥 검사는 중심점만 비교했다. 실제로 옮길 때는 기둥 밑면, 매대 폭, 차양 끝과 교차로까지 검사해야 한다. [기존 데이터 설명](../DATA.md)에 따르면 등록된 가게 14곳도 주소를 건물에 연결한 자료여서 출입구를 확정할 수 없다.

## 세 지도 서비스에서 할 수 있는 일

| 서비스 | 이용자가 거리 사진을 보는 방법 | 3D 제작에 사용하기 어려운 이유 |
|---|---|---|
| Google Street View | [Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)로 키 없이 외부 화면을 열 수 있다. [Static API 메타데이터](https://developers.google.com/maps/documentation/streetview/metadata)는 키가 필요하며 영상 유무와 촬영일 등을 조회할 수 있다. | [플랫폼 약관 §3.2.3](https://cloud.google.com/maps-platform/terms)과 [Street View 정책](https://developers.google.com/maps/documentation/streetview/policies)은 대량 수집, 임의 저장, 파생 콘텐츠 제작을 제한한다. 파노라마 ID의 저장 예외는 사진에 적용되지 않는다. 자체 3D 지도 옆에 Google API 거리 사진을 같이 띄우는 구성도 피한다. |
| 네이버 거리뷰 | [Maps JavaScript API v3](https://navermaps.github.io/maps.js.ncp/docs/tutorial-Panorama.html)의 `panorama` 모듈로 위치와 시야를 지정해 공식 뷰어에 표시한다. | [Maps 약관](https://www.ncloud.com/policy/terms/maps) [제7조 9~11항](https://xv-ncloud.pstatic.net/images/provision/%5B%EB%AF%BC%EA%B0%84%5DMaps%EC%84%9C%EB%B9%84%EC%8A%A4%EC%9D%B4%EC%9A%A9%EC%95%BD%EA%B4%80_v0.4_%28CLEAN%29_1742433558704.pdf#page=2)은 결과를 즉시 한 번 쓰도록 하고 별도 저장·DB화·재사용을 금지한다. 벽면 사진이나 색상표를 축적하려면 사전에 허용 범위를 확인해야 한다. |
| 카카오 로드뷰 | [공식 바로가기](https://apis.map.kakao.com/web/guide/) 또는 [Web SDK의 최근접 파노라마 조회](https://apis.map.kakao.com/web/sample/basicRoadview/)를 사용한다. | [직접 호출·저장 제한 공지](https://devtalk.kakao.com/t/api-daumcdn-net/152465)와 [컴퓨터 비전 관련 공식 답변](https://devtalk.kakao.com/t/topic/152943)에 따르면 판정만 저장하거나, 실시간 추론 후 입력과 결과를 모두 버려도 허용되지 않는다. [운영정책 제3조](https://developers.kakao.com/terms/ko/site-policies)는 게임 관련 서비스를 제한하므로 SDK 도입 전 거대괴물 모드의 해당 여부를 확인한다. |

자동 산책 중 연속으로 호출하는 대신, 이용자가 정지 후 요청하면 외부 화면을 여는 방안을 권한다. [자체 좌표 변환](../src/geography.js#L8-L10)으로 계산한 132m 지점은 북위 37.556362°, 동경 126.906116°, 진행 방향 약 345°다. [Google에서 열기](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.556362%2C126.906116&heading=345) · [카카오에서 열기](https://map.kakao.com/link/roadview/37.556362,126.906116)

두 링크는 좌표를 넣은 예시다. 이 지점의 촬영 유무·날짜·방향은 세 서비스 모두 미검증이다. 인근 다른 도로가 열릴 수 있다. 실제 GPS 좌표는 자동 전송하지 않는 방식을 권한다. 세 회사와 별도 계약을 검토한다면 원본 보관, 자동 분석, 속성 DB 작성, 3D 변환, 공개 웹 배포를 각각 서면으로 확인한다.

## 대체 자료와 적용 순서

1. **시장 입구와 통로**. [한국관광공사 망원시장 사진 3010084201810003k](https://korean1.visitkorea.or.kr/enu/nphotogallery/photo.kto?func_name=photo_view&newphotoDTO.photo_code=3010084201810003k&newphotoDTO.searchWord=&newphotoDTO.sub_menu=plan&newphotoDTO.sub_menu_detail=45967)에서 밝은 입구 외장, 위쪽 직사각형 전광판, 옆 점포보다 높은 중앙 통로, 안쪽으로 이어지는 두 줄의 조명을 확인했다. 이 형태를 단순화해 입구와 내부의 밝기 차이를 살린다. 2018년 10월 사진이므로 현재 상호·정확한 치수·반대편 입구까지 추정하지 않는다. ⓒKorea Tourism Organization-Neoteny Studio · [공공누리 제1유형](https://www.kogl.or.kr/info/licenseType1.do). 출처를 표시하고 사진 속 인물·상표는 옮기지 않는다.
2. **1층 점포**. [소상공인시장진흥공단 상가 정보](https://www.data.go.kr/data/15012005/openapi.do)의 주소·좌표·업종과 선택 항목인 층 정보(`flrNo`)를 사용한다. 1층으로 확인되고 건물 하나에만 연결되면 업종별 진열대·창 비율을 적용한다. 층이 비었거나 여러 벽이 후보면 기존 표현을 유지한다. 실제 출입구 위치는 별도로 조사한다.
3. **교차로와 가로수**. [서울시 교차로 및 횡단보도 시설·위치정보](https://data.seoul.go.kr/dataList/OA-23081/F/1/datasetView.do)의 좌표와 보행신호등 유무를 [도로 표시 코드](../src/metro-markings.js)에 연결한다. 좌표계와 도로 정합성을 먼저 확인하고 점 하나로 횡단보도 폭과 방향을 확정하지 않는다. 나무는 [기존 서울시 가로수 위치·수종](../DATA.md#거리와-생활-정보)을 유지한다.
4. **추가 거리 사진**. [KartaView 사진 API](https://kartaview.org/doc/photos)로 [시장 경로를 포함한 범위](https://api.kartaview.org/2.0/photo/?nwLat=37.5578&nwLng=126.9054&seLat=37.5549&seLng=126.9068&itemsPerPage=100&page=1)를 조회했다. 응답은 HTTP 200, 0건, 다음 페이지 없음이었다. [망원 일대 약 2km 사각형](https://api.kartaview.org/2.0/photo/?nwLat=37.5642&nwLng=126.8922&seLat=37.5462&seLng=126.9148&itemsPerPage=100&page=1)에서는 첫 페이지 100건과 다음 페이지가 확인됐다. [KartaView 약관](https://kartaview.org/terms)과 [Mapillary 사진 정책](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data)에 따라 개별 사진의 저작자·원본 링크·허가 조건을 기록하고, 변형물을 공개할 때는 [변경 표시와 동일조건 공유](https://creativecommons.org/licenses/by-sa/4.0/)를 검토한다. [Mapillary API](https://help.mapillary.com/hc/en-us/articles/360010234680-Accessing-imagery-and-data-through-the-Mapillary-API)의 시장 사진 수는 확인하지 않았다.
5. **확인이 필요한 지점**. 출입구와 가림막은 현장 기록이나 이용권이 확보된 직접 촬영본으로 보완한다. 출발점, 100m, 132m, 200m, 도착점과 옆길마다 양쪽을 기록하고, 건물·벽 구간별로 관찰 날짜, 출처, 이용 조건, 개구부 수, 차양 깊이, 확인 수준을 남긴다. 원본은 공개 저장소에서 제외하고 필요한 경우 얼굴과 번호판을 가린다.

## 시범 적용과 검증 제안

- 망원 상세의 아케이드를 공용 함수로 분리하고, 서울 전체 지도에서는 망원 구역의 가까운 거리에서만 기둥·지붕·매대를 그린다. 반복 부품은 [기존 인스턴싱 방식](../src/metro-detail.js)을 사용한다. 500m 구역 경계에서 중복되는 부품이 없는지 확인한다.
- [걷기 모드](WALK_MODE.md)에서 같은 지점·각도·시간대로 전후 화면을 비교한다. 입구 인지, 옆길 시야, 1인칭 카메라 관통, 야간 조명, 버드뷰 전환을 확인한다. 기둥 중심과 건물의 겹침은 0건을 목표로 하고 같은 기기에서 프레임 시간과 그리기 호출 수도 비교한다.
- 이번 조사에서 확인한 범위는 문서·코드, 공개 사진 1건, KartaView 메타데이터, 아래의 평면 표본이다. 세 지도사의 사진을 수집하거나 모델에 입력하지 않았다. 상가·횡단보도 원자료 결합, 앱 수정, 화면 성능 측정은 아직 하지 않았다.

<details>
<summary>망원시장 표본과 기둥 위치 재계산</summary>

저장소 루트에서 아래 코드를 `node --input-type=module`의 표준 입력으로 실행한다. 첫 줄은 경로 길이, 외벽 표본, 점포 표본, 외벽이 잡힌 건물 수, 점포 조건에 맞은 건물 수 순이다. 두 번째 줄은 아케이드 시작점부터의 거리와 방향이며 +1은 오른쪽이다.

```js
import data from './public/map.json' with {type:'json'}
import {marketWalk} from './src/walk-route.js'
import {marketAxis} from './src/locations.js'
import {path} from './src/path.js'
import {coordinates,inside} from './src/geography.js'
import {frontage,facadeStyle} from './src/facades.js'
import {chunks} from './scripts/metro-chunks.js'
const line=path(marketWalk), roof=path(marketAxis)
const walls=[], rings=[]
for(const part of chunks({id:'c',x:0,z:0},data).parts){
  const faces=frontage(part.roads)
  for(const row of part.buildings){
    const [ring,,structure,,use]=row
    rings.push(ring)
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length]
      walls.push({a,b,ring,shop:facadeStyle(use,structure)===4&&faces(a,b)})
    })
  }
}
const hits=[]
for(let s=0;s<line.length;s++){
  const [x,z,angle]=line.at(s)
  for(const side of [-1,1]){
    const dx=-side*Math.sin(angle),dz=side*Math.cos(angle)
    let nearest,limit=15
    for(const wall of walls){
      const {a,b}=wall, u=b[0]-a[0],v=b[1]-a[1],det=dx*v-dz*u
      if(Math.abs(det)<1e-9)continue
      const d=((a[0]-x)*v-(a[1]-z)*u)/det
      const t=((a[0]-x)*dz-(a[1]-z)*dx)/det
      if(t>=0&&t<=1&&d>=0&&d<=limit){nearest=wall;limit=d}
    }
    if(nearest)hits.push(nearest)
  }
}
const shops=hits.filter(w=>w.shop)
const count=arr=>new Set(arr.map(w=>w.ring)).size
console.log(line.length,hits.length,shops.length,count(hits),count(shops))
const conflicts=[]
for(let s=0;s<line.length;s+=4)for(const side of [-1,1]){
  const [x,z]=roof.at(s,3.45*side)
  if(rings.some(p=>inside([x,z],p)))conflicts.push([s,side])
}
console.log(conflicts)
for(const s of [0,100,132,200,line.length]){
 const [x,z,a]=line.at(s)
 console.log(s,coordinates(x,z),(450+a*180/Math.PI)%360)
}
```

</details>

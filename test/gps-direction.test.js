import test from 'node:test'
import assert from 'node:assert/strict'
import {drawDirection,matchRoad} from '../src/gps-direction.js'

const region={x:6000,z:6000}
const cell=(roads,passages)=>({region,roadCell:{x:500,z:-500,roads,passages}})
const horizontal=[[[500,-80],[800,-80]],12,'현충로',true]
const vertical=[[[720,-100],[720,-50]],8]
const point={x:6721,z:5923,heading:90}

test('교차로에서는 가까운 횡단 도로보다 진행 방향과 맞는 도로의 중심선을 선택한다',()=>{
 const roads=[vertical,horizontal]
 const east=matchRoad([cell(roads)],point)
 assert.equal(east.x,6721)
 assert.equal(east.z,5920)
 assert.equal(east.dx,1)
 const north=matchRoad([cell(roads)],{...point,heading:0})
 assert.equal(north.x,6720)
 assert.equal(north.z,5923)
 assert.equal(north.dz,-1)
 assert.equal(point.z,5923)
})

test('평행한 차도는 진행 방향을 우선하되 역방향 보행자의 화살표를 뒤집지 않는다',()=>{
 const west=[[[800,-73],[500,-73]],12,'현충로',true]
 const reverse={...point,heading:270}
 assert.equal(matchRoad([cell([horizontal,west])],reverse).z,5927)
 assert.equal(matchRoad([cell([horizontal])],reverse).dx,-1)
})

test('도로 폭 밖, 수직 횡단, 구간 끝 밖, 영 길이 및 로딩 중에는 GPS 방향을 유지한다',()=>{
 for(const cells of [[],[{}],[cell([vertical])],[cell([[[[721,-77],[721,-77]],20]])],
  [cell([[[[500,-80],[800,-80]],5]])],[cell([[[[500,-80],[710,-80]],12]])]]){
  const free=matchRoad(cells,point)
  assert.equal(free.road,false)
  assert.equal(free.x,point.x)
  assert.equal(free.z,point.z)
  assert.equal(free.dx,1)
 }
})

test('경계 너머 인접 셀의 고가 레벨과 건물 통과 도로를 인식한다',()=>{
 const raised=[[[999,-100],[999,-50]],10,'',false,'primary',null,null,null,2]
 const p={x:7002,z:5920,heading:180}
 const hit=matchRoad([cell([raised])],p)
 assert.equal(hit.level,2)
 assert.equal(hit.x,6999)
 assert.equal(matchRoad([cell([], [horizontal])],point).z,5920)
})

test('화면 회전과 기울기를 반영해 고정 크기 화살표를 그리며 중단 시 숨긴다',()=>{
 const element={style:{}},p={x:3,z:4,dx:1,dz:-1}
 drawDirection(element,p,(x,y,z)=>[-z,x*.5-y],()=>10)
 assert.equal(element.style.left,'-4px')
 assert.equal(element.style.top,'-8.5px')
 assert.ok(element.style.transform.includes(Math.atan2(1,-.5)+'rad'))
 assert.equal(element.hidden,false)
 assert.equal(drawDirection(element,null),false)
 assert.equal(element.hidden,true)
})

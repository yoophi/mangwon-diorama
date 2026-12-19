import test from 'node:test'
import assert from 'node:assert/strict'
import {gpsOverlayFor,matchRoad} from '../src/gps-direction.js'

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

function setup(){
 const marker={style:{},classList:{toggle(_,on){marker.stale=on}}},arrow={style:{}}
 const draw=gpsOverlayFor({marker,arrow,viewport:{innerWidth:800,innerHeight:600},
  project:(x,y,z)=>[x-6500,z-5700-y],ground:()=>5,roadHeight:()=>10,
  match:p=>matchRoad([cell([horizontal])],p)})
 return {marker,arrow,draw}
}
const pose={x:6721,z:5923,y:5,span:400,e:Math.PI/6,a:Math.PI/4}
test('화살표와 GPS 위치·오차 원은 같은 지면에 투영하고 도로 보정은 화살표에만 적용한다',()=>{
 const {marker,arrow,draw}=setup()
 const stopped={...point,accuracy:6,heading:null}
 draw(stopped,pose)
 assert.equal(marker.style.left,'221px')
 assert.equal(marker.style.top,'218px')
 assert.equal(marker.style.width,'24px')
 assert.equal(marker.style.height,'24px')
 const flat='translate(-50%,-50%) scaleY('+Math.sin(pose.e)+')'
 assert.equal(marker.style.transform,flat)
 draw(point,pose)
 assert.equal(arrow.style.top,'210px')
 assert.equal(arrow.style.transform,flat+' rotate('+(Math.PI/2+pose.a)+'rad)')
 const overhead={...pose,e:Math.PI/2,a:0,span:200}
 draw(stopped,overhead)
 assert.equal(marker.style.transform,'translate(-50%,-50%) scaleY(1)')
 assert.equal(marker.style.width,'48px')
 draw(point,overhead)
 assert.equal(arrow.style.transform,marker.style.transform+' rotate('+Math.PI/2+'rad)')
})
test('GPS 방향이 없거나 신호가 끊기면 위치만 남고 추적 종료 시 두 표시를 모두 숨긴다',()=>{
 const {marker,arrow,draw}=setup()
 const fix={...point,accuracy:4}
 draw(fix,pose)
 assert.ok(marker.hidden&&!arrow.hidden)
 draw({...fix,heading:undefined},pose)
 assert.ok(!marker.hidden&&arrow.hidden&&!marker.stale)
 draw(fix,pose,true)
 assert.ok(!marker.hidden&&arrow.hidden&&marker.stale)
 draw(fix,pose)
 assert.ok(marker.hidden&&!arrow.hidden)
 draw({...fix,x:6400},pose)
 assert.ok(marker.hidden&&arrow.hidden)
 draw({...fix,heading:0},pose)
 assert.ok(marker.hidden&&!arrow.hidden)
 draw(null)
 assert.ok(marker.hidden&&arrow.hidden)
})

test('도로에 맞춘 화살표만 화면 밖에 있으면 원래 GPS 위치를 표시한다',()=>{
 const {marker,arrow,draw}=setup()
 draw({...point,z:5706,accuracy:4},pose)
 assert.ok(!marker.hidden&&arrow.hidden)
})

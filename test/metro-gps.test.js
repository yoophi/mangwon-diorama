import test from 'node:test'
import assert from 'node:assert/strict'
import {mapFix,trackLocation,followCamera} from '../src/metro-gps.js'
import {coordinates} from '../src/geography.js'
import {regions} from '../src/regions.js'
import {left,right,north,south} from '../src/metro-grid.js'

const coords={latitude:37.5552,longitude:126.9035,accuracy:12}
test('GPS 좌표를 망원 기준 동·남 방향 미터로 변환하고 지도 밖은 거부한다',()=>{
 assert.deepEqual(mapFix(coords),{x:0,z:0,accuracy:12})
 for(const {x,z} of regions){
  const [latitude,longitude]=coordinates(x,z)
  const p=mapFix({...coords,latitude,longitude})
  assert.ok(Math.hypot(x-p.x,z-p.z)<1e-7)
 }
 for(const [x,z] of [[left-1,0],[right+1,0],[0,north-1],[0,south+1]]){
  const [latitude,longitude]=coordinates(x,z)
  assert.equal(mapFix({...coords,latitude,longitude}).error,'outside')
 }
 for(const bad of [{latitude:null},{longitude:NaN},{accuracy:Infinity},{accuracy:-1}])
  assert.equal(mapFix({...coords,...bad}).error,'unavailable')
})

function device(){
 const states=[],calls=[],cleared=[],tracker=trackLocation(state=>states.push(state))
 const geo={
  watchPosition(ok,fail,options){return calls.push({ok,fail,options})-1},
  clearWatch(id){cleared.push(id)}
 }
 return {tracker,geo,calls,cleared,states}
}
test('명시적으로 시작해 한 번만 감시하고 취소한 세션과 오래된 응답을 무시한다',()=>{
 const {tracker,geo,calls,cleared,states}=device()
 assert.equal(calls.length,0)
 tracker.start(geo,true);tracker.start(geo,true)
 assert.equal(calls.length,1)
 assert.ok(calls[0].options.enableHighAccuracy)
 assert.deepEqual(states,[{waiting:true}])
 tracker.stop();tracker.stop()
 assert.deepEqual(cleared,[0])
 tracker.start(geo,true)
 calls[0].ok({coords});calls[0].fail({code:1})
 assert.deepEqual(states.at(-1),{waiting:true})
 calls[1].ok({coords,timestamp:1})
 calls[1].ok({coords:{...coords,longitude:126.91},timestamp:5})
 calls[1].ok({coords,timestamp:2})
 assert.equal(states.filter(s=>s.fix).length,2)
 assert.ok(states.at(-1).fix.x>500)
 calls[1].ok({coords:{...coords,latitude:35},timestamp:6})
 assert.equal(states.at(-1).error,'outside')
 assert.equal(tracker.active,false)
 assert.deepEqual(cleared,[0,1])
})
test('비보안 환경, 미지원, 권한 거부, 위치 오류, 시간 초과 후 다시 시도할 수 있다',()=>{
 const {tracker,geo,calls,cleared,states}=device()
 tracker.start(geo,false);tracker.start(null,true)
 tracker.start({watchPosition(){throw new DOMException('','SecurityError')}},true)
 assert.equal(calls.length,0)
 for(const code of [1,2,3]){
  tracker.start(geo,true)
  calls.at(-1).fail({code})
  assert.equal(tracker.active,false)
 }
 assert.deepEqual(cleared,[0,1,2])
 assert.deepEqual(states.map(s=>s.error).filter(Boolean),['insecure','unsupported','denied','denied','unavailable','timeout'])
})
test('첫 위치에서 근접하고 위치 갱신 중에도 회전과 사용자 확대를 보존하며 지면 높이를 따른다',()=>{
 const view={x:8000,z:4000,y:0,span:60000,a:.3,e:.5}
 const cam=followCamera(view),ground=()=>41
 cam.target(mapFix(coords),1.5,0)
 assert.ok(cam.step(390,ground))
 assert.equal(view.x,4000)
 assert.ok(view.span<60000&&view.span>480)
 cam.target({x:40,z:-55,accuracy:12},1.5,500)
 assert.equal(cam.step(780,ground),false)
 assert.deepEqual(view,{x:40,z:-55,y:41,span:480,a:.3,e:.5})
 view.span=114;view.a=2
 cam.target(mapFix(coords),1.5,1000)
 cam.step(1100,ground,true)
 cam.step(1500,()=>18)
 assert.deepEqual(view,{x:0,z:0,y:18,span:114,a:2,e:.5})
 cam.stop()
 cam.target(mapFix(coords),1,2000)
 cam.zoom();view.span=75
 cam.step(2800,ground)
 assert.equal(view.span,75)
 cam.stop()
 assert.equal(cam.step(3000,()=>0),false)
 assert.equal(view.y,41)
 assert.equal(cam.point,null)
})

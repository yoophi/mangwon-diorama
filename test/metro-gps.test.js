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

function device(now=()=>6000){
 const states=[],calls=[],cleared=[],tracker=trackLocation(state=>states.push(state),now)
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
 calls[1].ok({coords:{...coords,longitude:126.9036},timestamp:1001})
 calls[1].ok({coords,timestamp:2})
 assert.equal(states.filter(s=>s.fix).length,2)
 assert.ok(states.at(-1).fix.x>8)
 calls[1].ok({coords:{...coords,latitude:35},timestamp:2000})
 assert.equal(states.at(-1).stale,true)
 assert.equal(tracker.active,true)
 tracker.stop()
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

function measurement(x,time,accuracy=9){
 const [latitude,longitude]=coordinates(x,0)
 return {coords:{latitude,longitude,accuracy},timestamp:time}
}
test('일시적인 시간 초과, 부정확한 위치, 단독 이상치는 기존 위치를 움직이지 않는다',()=>{
 let time=20000
 const {tracker,geo,calls,cleared,states}=device(()=>time)
 tracker.start(geo,true)
 const {ok,fail}=calls[0]
 ok(measurement(0,time))
 fail({code:3});fail({code:2})
 ok(measurement(730,time+=1000,500))
 ok(measurement(1500,time+=1000))
 assert.equal(states.at(-1).stale,true)
 assert.equal(states.filter(s=>s.fix).length,1)
 assert.deepEqual(cleared,[])
 ok(measurement(1,time+=1000))
 assert.equal(states.at(-1).fix.x,0)
 assert.equal(states.at(-1).recovered,true)
 fail({code:1})
 assert.equal(states.at(-1).error,'denied')
 assert.deepEqual(cleared,[0])
})
test('갱신 중단 뒤에는 오래된 좌표를 버리고 연속 측정을 확인한 후 복귀한다',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 let time=20000
 const {tracker,geo,calls,states}=device(()=>time)
 tracker.start(geo,true)
 const {ok}=calls[0]
 ok(measurement(0,time))
 time+=60000
 t.mock.timers.tick(12000)
 assert.equal(states.at(-1).stale,true)
 ok(measurement(1500,time-30000))
 ok(measurement(1500,time))
 ok(measurement(1500,time))
 assert.equal(states.filter(s=>s.fix).length,1)
 ok(measurement(1510,time+=1000))
 assert.equal(states.at(-1).recovered,true)
 assert.ok(Math.abs(states.at(-1).fix.x-1510)<1e-5)
 ok(measurement(1530,time+=1000))
 assert.ok(Math.abs(states.at(-1).fix.x-1530)<1e-5)
 tracker.stop()
 t.mock.timers.tick(16000)
 assert.equal(states.at(-1).stale,undefined)
})
test('신호 복귀 시 핀과 시점이 함께 이동하고 새 측정이 와도 화면이 순간 이동하지 않는다',()=>{
 const view={x:0,y:0,z:0,span:550,a:0,e:1}
 const cam=followCamera(view)
 cam.target(mapFix(coords),1,0)
 cam.step(800,()=>0)
 cam.target({x:500,z:0,accuracy:10},1,2000,true)
 assert.equal(cam.marker.x,0)
 cam.step(2500,()=>0)
 assert.ok(view.x>0&&view.x<250)
 const before=view.x
 cam.target({x:510,z:0,accuracy:10},1,2500)
 cam.step(2500,()=>0)
 assert.equal(cam.marker.x,before)
 cam.step(6000,()=>0)
 assert.equal(cam.marker.x,510)
})

test('기기 이동 방위각은 정북 0도도 유효하며 정지하거나 방향을 모르면 만들지 않는다',()=>{
 const {tracker,geo,calls,states}=device()
 tracker.start(geo,true)
 const send=(time,heading,speed)=>{
  calls[0].ok({coords:{...coords,heading,speed},timestamp:time})
  return states.at(-1).fix.heading
 }
 assert.equal(send(0,null,null),undefined)
 assert.equal(send(100,0,2),0)
 assert.equal(send(200,120,2),120)
 assert.equal(send(300,220,0),undefined)
 assert.equal(send(400,NaN,null),undefined)
 assert.equal(send(500,-1,null),undefined)
 tracker.stop()
})

test('방위각이 없으면 작은 이동을 누적하고 흔들림이나 신호 손실을 방향으로 오인하지 않는다',()=>{
 let time=10000
 const {tracker,geo,calls,states}=device(()=>time)
 tracker.start(geo,true)
 const send=(x,z)=>{
  const [latitude,longitude]=coordinates(x,z)
  calls[0].ok({coords:{latitude,longitude,accuracy:9},timestamp:time+=1000})
  return states.at(-1).fix.heading
 }
 assert.equal(send(0,0),undefined)
 assert.equal(send(1,1),undefined)
 assert.equal(send(4,0),undefined)
 assert.equal(send(8,0),90)
 assert.equal(send(8,1),90)
 assert.equal(send(8,10),180)
 assert.equal(send(0,10),270)
 assert.equal(send(0,0),0)
 time+=5000
 assert.equal(send(0,0),undefined)
 calls[0].fail({code:3})
 assert.equal(send(15,0),undefined)
 assert.equal(send(25,0),90)
 tracker.stop()
})

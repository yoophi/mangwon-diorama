import test from 'node:test'
import assert from 'node:assert/strict'
import {stations} from '../src/subway.js'
import {itinerary} from '../src/train-route.js'
import {coordinates} from '../src/geography.js'
import {nearbyStep,trainLocation} from '../src/train-gps.js'

const plan=itinerary(...['망원역','서울역'].map(name=>stations.find(q=>q.name===name)))
test('GPS 지하철 구간은 가까운 실제 선로만 안내하고 바깥 위치를 노선 위로 옮기지 않는다',()=>{
 const point={x:580,z:-99,accuracy:10}
 assert.equal(nearbyStep(plan,point),plan.steps[0])
 assert.deepEqual(point,{x:580,z:-99,accuracy:10})
 assert.equal(nearbyStep(plan,{x:-4000,z:-500,accuracy:150}),undefined)
 for(const step of plan.steps){
  const {x,z}=step.track.points[Math.floor(step.track.points.length/2)]
  assert.ok(nearbyStep(plan,{x,z,accuracy:15}))
 }
})

test('지하철 GPS 대기·수신·신호 손실·복귀·감시 종료 시 모의 좌표를 섞지 않는다',t=>{
 const events={},controls={}
 let ok,fail,cleared=false
 const geolocation={watchPosition(a,b){ok=a;fail=b;return 0},clearWatch(id){assert.equal(id,0);cleared=true}}
 const listener={addEventListener(name,fn){events[name]=fn}}
 const setup={document:listener,window:{...listener,isSecureContext:true},navigator:{geolocation},matchMedia:()=>({matches:true})}
 for(const [key,value] of Object.entries(setup)){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]})
 }
 const $=id=>controls[id]??={classList:{toggle(){}},setAttribute(){}}
 const gps=trainLocation($,()=>{})
 gps.start()
 assert.equal(gps.position(0),undefined)
 let time=Date.now()-5000
 function send(x,z){
  const [latitude,longitude]=coordinates(x,z)
  ok({coords:{latitude,longitude,accuracy:10},timestamp:time+=1000})
 }
 send(580,-99)
 const first=gps.position(1000)
 assert.ok(Math.abs(first.x-580)<.001&&Math.abs(first.z+99)<.001)
 fail({code:3})
 send(5100,800)
 assert.equal(gps.stale,true)
 assert.deepEqual(gps.position(2000),first)
 send(599,-80)
 assert.ok(!gps.stale&&gps.position(3000).x>598)
 events.pagehide()
 assert.ok(!gps.active&&cleared)
 send(620,-50)
 assert.equal(gps.position(4000),null)
})

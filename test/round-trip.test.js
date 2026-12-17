import {test} from 'node:test'
import assert from 'node:assert/strict'
import {route,advanceWalk} from '../src/walk-route.js'
import {courses} from '../src/walk-courses.js'
import {cruises,advanceCruise} from '../src/cruise-route.js'

test('걷기 왕복은 양 끝을 넘은 거리만큼 계속 진행하고 해제하면 진행 방향의 끝에서 멈춘다',()=>{
 const step=(d,back,m,repeat=true)=>advanceWalk(d,back,m,10,repeat)
 assert.deepEqual(step(8,false,2),{distance:10,returning:true})
 assert.deepEqual(step(8,false,5),{distance:7,returning:true})
 assert.deepEqual(step(2,true,2),{distance:0,returning:false})
 assert.deepEqual(step(2,true,47),{distance:5,returning:false})
 assert.deepEqual(step(2,true,5,false),{distance:0,returning:true})
 assert.deepEqual(step(8,false,5,false),{distance:10,returning:false})
})
test('편집 경로와 추천 산책 모두 복귀할 때 시선과 다음 경유지 순서가 반대다',()=>{
 const custom=route([[0,0],[10,0],[10,20]])
 assert.equal(custom.sample(10,1,true).next,0)
 assert.equal(custom.sample(11,1,true).next,1)
 for(const r of [custom,...courses.map(c=>c.trail)]){
  const d=r.length*.85
  const a=r.sample(d,5),b=r.sample(d,5,true)
  assert.deepEqual([a.x,a.z],[b.x,b.z])
  assert.ok(Math.cos(a.heading-b.heading)<-.999)
  assert.ok(r.stops[b.next]<d&&r.stops[a.next]>d)
 }
})
test('유람선 왕복 항로는 체크한 경우만 출발 선착장에서 다음 운항으로 이어진다',()=>{
 for(const r of cruises){
  const t=r.duration
  assert.equal(advanceCruise(t-2,6,t,false),t)
  assert.equal(advanceCruise(t-2,2,t,true),0)
  assert.equal(advanceCruise(t-2,6,t,true),4)
  assert.equal(advanceCruise(t-2,2*t+6,t,true),4)
 }
})

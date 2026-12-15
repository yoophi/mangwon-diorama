import test from 'node:test'
import assert from 'node:assert/strict'
import {walkPlanner} from '../src/walk-plan.js'

const points=[[-5,5],[15,5],[25,5]]
function workers(t){
 const previous=Object.getOwnPropertyDescriptor(globalThis,'Worker')
 const tasks=[]
 globalThis.Worker=class {
  constructor(){tasks.push(this)}
  postMessage(data){this.data=data}
  terminate(){this.terminated=true}
 }
 t.after(()=>{
  if(previous)Object.defineProperty(globalThis,'Worker',previous)
  else delete globalThis.Worker
 })
 return tasks
}

test('통과 허용 시 사람과 거대괴물 모두 원래 경유지를 사용하고 워커를 만들지 않는다',t=>{
 const tasks=workers(t),planner=walkPlanner()
 for(const height of [0,10,30,150]){
  let trail
  planner.plan(points,{height,passThrough:true,delay:100},(error,result)=>{
   assert.ifError(error)
   trail=result
  })
  assert.deepEqual(trail.points,points)
  assert.deepEqual(trail.stops,[0,20,30])
  assert.equal(trail.sample(10).x,5)
  assert.equal(trail.sample(10,1.6,true).next,0)
 }
 assert.equal(tasks.length,0)
})

test('통과로 전환하면 이전 우회 요청과 늦은 응답을 무시하고 해제하면 원본부터 재계산한다',t=>{
 const tasks=workers(t),planner=walkPlanner()
 let trail
 const reply={data:{path:[[-5,5],[-5,-3],[15,-3],[15,5],[25,5]],marks:[0,3,4],adjusted:true}}
 planner.plan(points,{height:150},()=>assert.fail('cancelled plan'))
 planner.plan(points,{height:150,passThrough:true},(_,result)=>{trail=result})
 assert.equal(tasks[0].terminated,true)
 tasks[0].onmessage(reply)
 assert.equal(trail.length,30)
 planner.plan(points,{height:0,passThrough:false},(_,result)=>{trail=result})
 assert.deepEqual(tasks[1].data,{points,height:0})
 tasks[1].onmessage(reply)
 assert.deepEqual(trail.stops,[0,36,46])
 assert.equal(trail.adjusted,true)
})

test('허용으로 바꾸면 편집 중 예약한 검사도 취소한다',async t=>{
 const tasks=workers(t),planner=walkPlanner()
 planner.plan(points,{height:0,delay:5},()=>assert.fail('cancelled plan'))
 planner.plan(points,{height:0,passThrough:true},()=>{})
 await new Promise(resolve=>setTimeout(resolve,20))
 assert.equal(tasks.length,0)
})

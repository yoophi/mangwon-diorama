import test from 'node:test'
import assert from 'node:assert/strict'
import {marketWalk,route} from '../src/walk-route.js'
test('걷기 경유지는 거리 순서대로 지나며 꺾이는 지점에서 방향만 부드럽게 바뀐다',()=>{
 const r=route([[0,0],[10,0],[10,30]])
 assert.deepEqual(r.stops,[0,10,40])
 assert.equal(r.sample(-1).x,0)
 const {x,z,heading,next}=r.sample(10)
 assert.deepEqual([x,z,next],[10,0,2])
 assert.ok(Math.abs(heading-Math.PI/4)<1e-8)
 assert.equal(r.sample(50).z,30)
 assert.equal(r.sample(15).z,5)
})
test('같은 점과 되돌아가는 경로에서도 유효한 방향을 제공한다',()=>{
 assert.equal(route([[1,1],[1,1]]).sample(0),undefined)
 const r=route([[0,0],[4,0],[0,0]])
 assert.equal(r.sample(4).heading,Math.PI)
 assert.ok(route(marketWalk).length>250)
})

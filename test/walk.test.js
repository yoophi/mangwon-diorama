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

import {floorHeight} from '../src/walk-camera.js'
import {PlaneGeometry} from 'three'
test('눈높이 기준 표고는 표시 중인 상세 지형의 두 삼각형과 구역 원점을 사용한다',()=>{
 const g=new PlaneGeometry(500,500,32,32).rotateX(-Math.PI/2)
 const floors=[{geometry:g,parent:{position:{x:2250,z:-1750}}}]
 const step=500/32
 g.attributes.position.setY(34,10)
 assert.ok(Math.abs(floorHeight(floors,2000+step*.4,-2000+step*.4))<1e-6)
 assert.ok(Math.abs(floorHeight(floors,2000+step*.75,-2000+step*.75)-5)<1e-6)
 assert.equal(floorHeight(floors,2501,-1700),undefined)
})

import {cameraClearance} from '../src/walk-camera.js'
import {Vector3,Mesh,Group} from 'three'
test('후방 카메라는 건물 외벽 앞에서 멈추고 벽이 사라지면 추적 거리를 회복한다',()=>{
 const clear=cameraClearance()
 const wall=new Mesh(new PlaneGeometry(20,10)),region=new Group()
 region.position.set(2000,0,-500)
 region.add(wall)
 const origin=new Vector3(2000,1.6,-502),position=new Vector3(2000,1.6,-497)
 assert.ok(clear(origin,position,[wall])<2)
 assert.ok(position.z< -500)
 position.z=-497
 assert.equal(clear(origin,position,[]),5)
 assert.equal(position.z,-497)
})

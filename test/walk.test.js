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

import {walkCamera} from '../src/walk-camera.js'
import {Scene} from 'three'
test('버드뷰는 보행자를 중심에 고정하고 수직 시점에서도 회전과 줌을 유지한다',()=>{
 const scene=new Scene(),rig=walkCamera(scene)
 const g=new PlaneGeometry(500,500,32,32).rotateX(-Math.PI/2)
 const floors=[{geometry:g,parent:{position:new Vector3()}}]
 const place=(x,z,heading,aspect=1.5)=>{
  assert.ok(rig.place({x,z,heading},0,false,floors,0,[],aspect))
  return rig.camera
 }
 rig.enter()
 const rear=place(0,0,0).position.clone()
 rig.mode='bird'
 const camera=place(10,-12,0)
 assert.ok(camera.isOrthographicCamera)
 assert.ok(new Vector3(10,0,-12).project(camera).x**2<1e-12)
 assert.ok(new Vector3(11,0,-12).project(camera).y>0)
 rig.look(100,500)
 rig.zoom(.5)
 place(-9,15,Math.PI/2,.5)
 const centre=new Vector3(-9,0,15).project(camera)
 assert.ok(Math.hypot(centre.x,centre.y)<1e-8)
 assert.equal(camera.top-camera.bottom,62.5)
 assert.ok(camera.getWorldDirection(new Vector3()).y<-.99999)
 assert.ok(Math.abs(camera.up.x+Math.sin(.5))<1e-8)
 rig.mode='rear'
 assert.ok(place(0,0,0).position.distanceTo(rear)<1e-8)
 rig.mode='first'
 assert.equal(place(0,0,0).position.y,1.6)
 rig.mode='bird'
 assert.equal(place(0,0,0,.5).top,31.25)
 rig.reset()
 assert.equal(place(0,0,0,.5).top,62.5)
 assert.ok(Math.abs(camera.up.x-1)<1e-8)
 rig.exit()
 assert.equal(scene.fog,null)
})

import {Box3} from 'three'
import {candidates} from '../src/metro-stream.js'
test('버드뷰는 10~90도를 지원하며 낮은 각도에서 주변 420 m 밖의 가시 건물을 포함한다',()=>{
 const rig=walkCamera(new Scene())
 rig.mode='bird';rig.enter();rig.zoom(3)
 const point={x:0,z:0,heading:0,span:120}
 const box=new Box3(new Vector3(720,0,0),new Vector3(730,20,10))
 const part={x:720,z:0,box}
 function visible(){
  const sight=rig.follow(point,[],.5)
  return candidates([{box,parts:[part]}],rig.area,{...point,sight},2,{x:0,z:0},0).visible
 }
 rig.look(0,-1000)
 assert.equal(rig.tilt,10)
 assert.deepEqual(visible(),[part])
 rig.tilt=120
 assert.equal(rig.tilt,90)
 assert.deepEqual(visible(),[])
 rig.tilt=25
 assert.equal(rig.tilt,25)
 rig.reset()
 assert.equal(rig.tilt,60)
 rig.exit()
})

import {segmentAt} from '../src/walk-route.js'
test('경로 선을 누르면 가장 가까운 구간에서 삽입 순서와 위치를 찾는다',()=>{
 const line=[[0,0],[200,0],[200,100],[0,100]]
 assert.deepEqual(segmentAt(line,50,4),{i:1,t:.25})
 assert.deepEqual(segmentAt(line,198,8),{i:2,t:.08})
 assert.deepEqual(segmentAt(line,150,96),{i:3,t:.25})
 assert.equal(segmentAt(line,100,50),undefined)
 assert.equal(segmentAt(line,-8,2),undefined)
 assert.equal(segmentAt([[1,1],[1,1]],1,1),undefined)
})

import {giantModel,sizes,walkingSpeed} from '../src/walk-giant.js'
test('사람형 거인 모델의 밑창부터 머리까지 선택한 키와 일치하고 보행 속도는 키의 제곱근에 비례한다',()=>{
 const giant=giantModel()
 assert.equal(walkingSpeed(0),1.35)
 for(const h of sizes){
  giant.resize(h)
  giant.move(0,false)
  const box=new Box3().setFromObject(giant.body,true)
  assert.ok(Math.abs(box.min.y)<1e-6)
  assert.ok(Math.abs(box.max.y-h)<1e-6)
  assert.ok(Math.abs(walkingSpeed(h)/1.35-Math.sqrt(h/1.6))<1e-6)
  for(let n=0;n<20;n++){
   giant.move(n*h/20,true)
   const pose=new Box3().setFromObject(giant.body,true)
   assert.ok(Math.abs(pose.min.y)<.01*h)
   assert.ok(pose.max.y>.93*h&&pose.max.y<1.05*h)
  }
 }
})
test('키에 맞춰 눈높이와 후방 추적 거리를 바꾸고 사람으로 복귀한다',()=>{
 const scene=new Scene(),rig=walkCamera(scene)
 const g=new PlaneGeometry(500,500,32,32).rotateX(-Math.PI/2).translate(0,20,0)
 const floors=[{geometry:g,parent:{position:new Vector3()}}]
 rig.enter()
 for(const h of [...sizes,0]){
  rig.height=h
  rig.mode='first'
  const place=()=>rig.place({x:0,z:0,heading:0},0,false,floors,0,[],1.5)
  assert.ok(place())
  const y=rig.camera.position.y-20
  assert.ok(Math.abs(y-(h?h*.84:1.6))<.001)
  assert.equal(rig.caster,null)
  rig.mode='rear'
  assert.ok(place())
  assert.ok(Math.abs(rig.camera.position.x)>(h||1.6))
  assert.equal(scene.children.length,1)
  assert.equal(!!rig.caster,h!==0)
 }
 rig.exit()
 assert.equal(scene.children.length,0)
})

test('Blocky Characters는 키가 달라도 한 걸음의 상대 자세를 유지한다',()=>{
 const g=giantModel()
 function pose(height){
  g.resize(height);g.move(height*.18,true)
  const parts=[]
  g.body.traverse(o=>{
   if(!o.isMesh||o.geometry.type==='CircleGeometry')return
   assert.match(o.geometry.name,/^character-m\//)
   parts.push(o.matrix.elements[6])
  })
  return parts
 }
 const small=pose(10),big=pose(150)
 assert.equal(small.length,5)
 assert.ok(small.some(a=>Math.abs(a)>.1))
 assert.ok(small.every((a,i)=>Math.abs(a-big[i])<1e-6))
})

test('후방 걷기 중 좁은 골목으로 진입해도 인물을 숨기거나 카메라가 벽을 통과하지 않는다',()=>{
 const scene=new Scene(),rig=walkCamera(scene)
 const floors=[{geometry:new PlaneGeometry(500,500,32,32).rotateX(-Math.PI/2),parent:{position:new Vector3()}}]
 const wall=new Mesh(new PlaneGeometry(20,10))
 new Group().add(wall)
 rig.enter()
 for(const z of [-6,-2,-1.15,-.9,-1.15,-6]){
  assert.ok(rig.place({x:0,z,heading:-Math.PI/2},6+z,true,floors,0,[wall],1.5))
  assert.ok(scene.children[0].visible,'보행자 사라짐 z='+z)
  assert.ok(rig.camera.position.z<0)
  assert.ok(rig.camera.position.distanceTo(new Vector3(0,1.54,z))>2.35)
 }
 rig.mode='first'
 rig.place({x:0,z:-1,heading:0},0,false,floors,0,[wall],1.5)
 assert.equal(scene.children[0].visible,false)
 rig.exit()
})

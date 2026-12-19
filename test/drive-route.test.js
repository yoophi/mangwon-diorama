import {birdPosition,chaseOffset,driveTilt} from '../src/drive-camera.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {advanceDrive,drivePath,drivingLine,roadCost} from '../src/drive-route.js'

test('큰길 가중치는 길이가 조금 더 긴 간선도로를 선택하고 미연결 도로를 건너뛰지 않는다',()=>{
 const node=(x,z)=>({x,z,edges:[]})
 const a=node(0,0),b=node(50,30),c=node(100,0)
 const add=(from,to,w)=>from.edges.push({to,cost:roadCost(Math.hypot(from.x-to.x,from.z-to.z),w)})
 add(a,c,10);add(a,b,24);add(b,c,24)
 assert.deepEqual(drivePath(a,c).map(e=>e.to),[b,c])
 assert.equal(drivePath(c,a),undefined)
})
test('회전 시 진행 벡터는 항상 화면 위쪽, 운전석은 중심선 오른쪽에 위치한다',()=>{
 const line=drivingLine([[0,0],[0,-100],[100,-100],[100,0],[0,0]])
 for(let d=0;d<=line.length;d++){
  const {rotation,heading}=line.sample(d)
  assert.ok(Math.abs(Math.cos(rotation+heading))<1e-9)
  assert.equal(Math.sin(rotation+heading),-1)
 }
 assert.ok(Math.abs(line.sample(25).x-1.8)<1e-9)
 assert.ok(Math.abs(line.sample(125).z+98.2)<1e-9)
})
test('시속 40 km로 32배속 주행하며 끝점에서 멈춘다',()=>{
 assert.ok(Math.abs(advanceDrive(0,9,32,10000)-3200)<1e-8)
 assert.equal(advanceDrive(9999,1,32,10000),10000)
})
const file='dist/ngii-roads/drive.json'
if(existsSync(file))test('로컬 자동차 시연은 망원역에서 강남역까지 큰길을 우선한다',()=>{
 const {points,segments}=JSON.parse(readFileSync(file))
 const {length}=drivingLine(points)
 assert.ok(Math.hypot(points[0][0]-579,points[0][1]+99)<50)
 assert.ok(Math.hypot(points.at(-1)[0]-11002,points.at(-1)[1]-6414)<50)
 assert.equal(segments.at(-1).until,length)
 assert.equal(segments.at(-1).end,points.length-1)
 let prior=0,big=0
 for(const {width,until} of segments){
  assert.ok(width>=8&&until>prior)
  if(width>=22)big+=until-prior
  prior=until
 }
 assert.ok(big/length>.75)
})

test('3D 카메라는 어느 진행 방향에서나 차 뒤쪽에 있고 줌은 각도를 바꾸지 않는다',()=>{
 for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/2,2.3]){
  for(const tilt of Object.values(driveTilt.chase)){
   for(const zoom of [.5,1,4]){
    const {x,y,z}=chaseOffset(heading,tilt,zoom)
    assert.ok(x*Math.cos(heading)+z*Math.sin(heading)<0)
    assert.ok(Math.abs(x*Math.sin(heading)-z*Math.cos(heading))<1e-9)
    assert.ok(Math.abs(Math.atan2(y,Math.hypot(x,z))*180/Math.PI-tilt)<1e-9)
    assert.ok(Math.abs(Math.hypot(x,y,z)*zoom-55)<1e-9)
   }
  }
 }
})

test('10m 버드뷰는 차가 아닌 카메라 바로 아래의 지형을 따르고 지형 준비를 기다린다',()=>{
 const ground=(x,z)=>20+.15*x-.23*z
 for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/2,2.3]){
  const car={x:50,z:30,heading}
  for(const tilt of Object.values(driveTilt.bird)){
   const {x,y,z}=birdPosition(car,tilt,ground)
   assert.ok(Math.abs(y-ground(x,z)-10)<1e-9)
   const back=(car.x-x)*Math.cos(heading)+(car.z-z)*Math.sin(heading)
   assert.ok(Math.abs(Math.atan2(9,back)*180/Math.PI-tilt)<1e-9)
   assert.equal(birdPosition(car,tilt,()=>undefined),undefined)
  }
 }
})

test('주행 시점의 기본 각도에서 3D는 수평선까지, 버드뷰는 전방 도로를 내려다본다',()=>{
 const {chase,bird}=driveTilt
 for(const {min,max,initial} of [chase,bird]){
  assert.ok(0<min&&min<initial&&initial<max&&max<90)
 }
 assert.ok(chase.initial<50/2)
 assert.ok(bird.initial>62/2)
 assert.ok(chase.max>=bird.min)
 const eye=birdPosition({x:0,z:0,heading:0},bird.initial,()=>0)
 const visible=eye.y/Math.tan((bird.initial-62/2)*Math.PI/180)+eye.x
 assert.ok(visible>100&&visible<145)
})

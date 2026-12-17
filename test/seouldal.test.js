import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {PerspectiveCamera,Vector3} from 'three'
import {coordinates,inside} from '../src/geography.js'
import {at,chunkHeight} from '../src/metro-grid.js'
import {flightAt,launch,launchClearance,positionLens,timeAtHeight} from '../src/seouldal.js'

const {x,z}=launch
test('서울달 공식 위치는 여의도공원 상세 지면에 놓이며 탑승장 주변 나무만 제외한다',()=>{
 assert.deepEqual(coordinates(x,z),[37.5260725,126.9226439])
 const q=at(x,z),u=x-q.x,v=z-q.z
 assert.equal(q.id,'x1z2')
 const d=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x1z2-1.bin')))
 assert.ok(u>=d.x&&u<d.x+500&&v>=d.z&&v<d.z+500)
 assert.ok(Number.isFinite(chunkHeight(d,u,v)))
 assert.ok(!d.buildings.some(([ring])=>inside([u,v],ring)))
 const clear=launchClearance(q)
 assert.ok(clear(u,v)&&!clear(u+16,v))
 assert.equal(launchClearance(at(x+2000,z)),undefined)
 for(const [a,b] of d.trees)assert.equal(clear(a,b),Math.hypot(a-u,b-v)<15)
})

test('15분 비행은 지상에서 출발해 최대 130 m에 머물고 지상에서 끝난다',()=>{
 assert.deepEqual(flightAt(-1),{phase:'상승',altitude:0})
 for(const t of [120,450,780])assert.deepEqual(flightAt(t),{phase:'전망',altitude:130})
 assert.equal(flightAt(781).phase,'하강')
 for(const t of [900,1000])assert.deepEqual(flightAt(t),{phase:'착륙',altitude:0})
 for(let t=1;t<=120;t++){
  assert.ok(flightAt(t).altitude>flightAt(t-1).altitude)
  assert.equal(flightAt(t).altitude,flightAt(900-t).altitude)
 }
})

test('고도 슬라이더는 상승과 하강에서 같은 높이를 찾고 정상에서 정확히 전망으로 전환한다',()=>{
 assert.equal(timeAtHeight(130),120)
 assert.equal(timeAtHeight(130,true),780)
 for(let h=0;h<=130;h++)for(const down of [false,true]){
  assert.ok(Math.abs(flightAt(timeAtHeight(h,down)).altitude-h)<1e-8)
 }
})

test('탑승 시점은 북쪽 기준 시계방향으로 회전하고 수직에 가까운 시선에서는 난간 밖을 본다',()=>{
 const camera=new PerspectiveCamera()
 for(let i=0;i<=8;i++){
  const a=i*Math.PI/4
  positionLens(camera,140,a,0,1,1.5,false)
  assert.equal(camera.position.y,141.6)
  assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(new Vector3(Math.sin(a),0,-Math.cos(a)))<1e-8)
 }
 positionLens(camera,140,0,1.4,.25,.5,false)
 assert.ok(z-camera.position.z>3.35)
 assert.equal(camera.fov,21)
 assert.ok(camera.getWorldDirection(new Vector3()).y<-.98)
})

test('외부 시점은 가로·세로 화면에서 기구 중심을 바라보고 다시 탑승 시점으로 복귀한다',()=>{
 const camera=new PerspectiveCamera()
 for(const aspect of [.46,1.8])for(const zoom of [.25,1,4]){
  positionLens(camera,140,2,.3,zoom,aspect,true)
  const target=new Vector3(x,157,z)
  assert.ok(camera.position.distanceTo(target)>=31.99)
  const p=target.project(camera)
  assert.ok(Math.hypot(p.x,p.y)<1e-8)
  positionLens(camera,140,2,.3,zoom,aspect,false)
  assert.ok(camera.position.distanceTo(new Vector3(x,140,z))<4)
  assert.ok(camera.fov<=95)
 }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshLambertMaterial} from 'three'
import {solarDay} from '../src/seoul-clock.js'
import {nightClock,landmarkLight,lightSeed,lightProfiles,activity} from '../src/night-lights.js'
import {groundLights,lightField} from '../src/night-ground.js'

test('점등은 계절별 일몰을 따르고 자정에 초기화되지 않는다',()=>{
 for(const date of ['2026-06-21','2026-12-21']){
  const solar=solarDay(date)
  const clock=minutes=>nightClock({minutes,solar})
  const light=(minutes,seed=.5)=>landmarkLight(clock(minutes),seed,.3)
  assert.equal(light(719),0)
  assert.equal(light(720),0)
  assert.equal(light(solar.dawn+30),0)
  assert.ok(light(solar.dusk,0)>light(solar.dusk,1))
  assert.ok(light(solar.dusk+45,1)>light(120,1))
  assert.deepEqual(clock(1440),clock(0))
  assert.ok(Math.abs(light(1439)-light(0))<.02)
  assert.ok(light(120)>0)
 }
})
test('같은 건물의 두 삼각형은 점등 순서와 용도를 공유하며 생략된 건물은 건너뛴다',()=>{
 const outline=[[0,0],[12,0],[12,12],[0,12]]
 const buildings=['판매시설','단독주택','교육연구시설','숙박시설'].map(use=>[outline,0,0,0,use])
 const data={x:0,z:0,buildings,storeSigns:{0:[[0,0,'CU']]},buildingRows:[11,12,13,14],
  joins:{11:{outline:[[0,0],[24,0],[24,24],[0,24]]}}}
 const input=[data,{x:100,z:200},[0,1,2,2,3,0,4,5,6,7,8,9],[2,2,3,4],10]
 const result=lightProfiles(...input)
 assert.deepEqual(result,lightProfiles(...input))
 assert.equal(result.length,30)
 assert.equal(result[0],lightSeed(112,212)*255)
 for(let i=0;i<4;i++)assert.deepEqual(result.slice(3*i,3*i+3),result.slice(0,3))
 assert.equal(result[2],1)
 assert.equal(result[14],2)
 assert.equal(result[23],3)
 assert.ok(activity(11002,6414)>activity(-900,-800))
 assert.ok(activity(-900,-800,14)>activity(-900,-800,2))
})
const cell={x:0,z:0,shopLights:new Float32Array([150,200])}
const road=[[[0,80],[100,80],[180,80]],12,0,0,'primary']
test('도로와 점포 빛은 별도 채널에 기록하고 보행로에는 가로등을 추정하지 않는다',()=>{
 const field=lightField(cell,[road])
 assert.equal(field.byteLength,32768)
 assert.ok(field.some((v,i)=>i%2===0&&v>0))
 assert.ok(field.some((v,i)=>i%2===1&&v>0))
 assert.deepEqual(lightField(cell,[[road[0],12,0,0,'footway']]),lightField(cell,[]))
 assert.deepEqual(field,lightField(cell,[[[[0,80],[180,80]],...road.slice(1)]]))
})
test('야간 지면 텍스처는 재사용하며 도로·상업·주제도 레이어 전환을 따른다',()=>{
 const material=new MeshLambertMaterial(),lights=groundLights(material,cell)
 const shader={uniforms:{},fragmentShader:'#include <aomap_fragment>'}
 material.onBeforeCompile(shader)
 const {streetField,streetStrength}=shader.uniforms
 const layers={ground:true,business:true},roads=[road]
 const clock=minutes=>({nightClock:nightClock({solar:solarDay('2026-09-23'),minutes})})
 lights.apply(layers,roads,clock(780))
 assert.equal(streetField.value,null)
 lights.apply(layers,roads,clock(1200))
 const texture=streetField.value,version=texture.version
 assert.deepEqual(streetStrength.value.toArray(),[1,1])
 lights.apply(layers,roads,clock(120))
 assert.equal(texture.version,version)
 assert.ok(streetStrength.value.y<.1)
 lights.apply({...layers,business:false},roads,clock(1200))
 assert.deepEqual(streetStrength.value.toArray(),[1,0])
 lights.apply(layers,null,clock(1200))
 assert.deepEqual(streetStrength.value.toArray(),[0,1])
 assert.equal(streetField.value,texture)
 assert.ok(texture.version>version)
 for(const change of [{ground:false},{theme:'usage'}]){
  lights.apply({...layers,...change},roads,clock(1200))
  assert.deepEqual(streetStrength.value.toArray(),[0,0])
 }
 let disposed=false
 texture.addEventListener('dispose',()=>{disposed=true})
 lights.dispose()
 assert.ok(disposed)
})

test('상업 타워 조명은 실제 모델의 층 간격과 삼성타운 상단 단차를 따른다',async()=>{
 const {sites}=await import('../src/landmark-sites.js')
 const {commercialGrid}=await import('../src/commercial-models.js')
 const {officeGrid}=await import('../src/city-models.js')
 const {makeLandmark}=await import('../src/landmarks.js')
 for(const site of sites.filter(s=>s.commercial&&s.floors>2)){
  const [base,pitch]=commercialGrid(site)
  assert.ok(base>0&&pitch>0&&Number.isFinite(pitch),site.id)
 }
 const samsung=sites.find(s=>s.id==='seochoC')
 const [base,pitch,split]=officeGrid(samsung)
 assert.equal(base,13)
 assert.equal(pitch,(samsung.height-13)/42)
 assert.equal(split,samsung.height*.63)
 for(const level of [2,3]){
  const tower=makeLandmark(samsung,level)
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <emissivemap_fragment>'}
  tower.userData.lamp.onBeforeCompile(shader)
  assert.deepEqual(shader.uniforms.towerGrid.value.slice(0,3),[base,pitch,split])
  assert.equal(shader.uniforms.towerTime,tower.userData.windowTime)
  assert.equal(shader.uniforms.towerHotel.value,false)
  assert.match(shader.fragmentShader,/totalEmissiveRadiance/)
 }
})

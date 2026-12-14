import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {OrthographicCamera} from 'three'
import {regions,gangnam} from '../src/regions.js'
import {projectedSquare,pose} from '../src/overview.js'
import {landShapes,useAt} from '../src/atlas-maps.js'
import {labelSelection,groups} from '../src/map-ui.js'
import {layerSelection,preset,toggle} from '../src/model-layers.js'

test('망원 상세와 구역별 지도는 각 조작 도구를 한 번씩 포함한다',()=>{
 for(const name of ['mangwon','atlas']){
  const html=readFileSync('dist/'+name+'.html','utf8')
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size)
  for(const id of ['scene','modelLayers','expandMap','clock','dayPlay','rate','speed','time','north','scale','elevation','near','parks','layers','landMode','heightMode','planeMode','roads','views','save']){
   assert.ok(ids.includes(id),name+' · '+id)
  }
 }
})

test('모든 구역의 평면 격자를 해당 구역의 중심에 투영한다',()=>{
 const camera=new OrthographicCamera(-1,1,1,-1,1,32000)
 for(const region of [...regions,gangnam]){
  pose(camera,[region.x,0,region.z,-.37,.51],4000,2400)
  const {corners,lengths}=projectedSquare(camera,1200,720,region)
  for(const i of [0,1]){
   assert.ok(Math.abs(lengths[i]-lengths[i+2])<1e-7,region.id)
   assert.ok(Math.abs(corners[i][0]+corners[i+2][0]-1200)<1e-7,region.id)
   assert.ok(Math.abs(corners[i][1]+corners[i+2][1]-720)<1e-7,region.id)
  }
 }
})

test('용지 클릭은 건물과 도로 폭, 광역 경계를 그린 순서대로 판별한다',()=>{
 const square=r=>[[-r,-r],[r,-r],[r,r],[-r,r]]
 const shapes=landShapes({areas:[[square(100),'school']],roads:[[[[-70,0],[70,0]],6]],buildings:[[square(5),0,0,0,'단독주택']]})
 assert.equal(useAt([0,0],shapes),0)
 assert.equal(useAt([20,2],shapes),7)
 assert.equal(useAt([20,4],shapes),5)
 assert.equal(useAt([80,0],shapes),5)
 assert.equal(useAt([110,0],shapes),undefined)
})

test('라벨 선택과 지형을 끈 모형 선택을 별도로 복원한다',t=>{
 const roads=toggle(preset('all'),'ground')
 function provide(key,value){
  const original=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{configurable:true,value:{getItem:value}})
  t.after(()=>{
   if(original)Object.defineProperty(globalThis,key,original)
   else delete globalThis[key]
  })
 }
 let saved=null
 provide('localStorage',()=>saved)
 provide('sessionStorage',()=>JSON.stringify(roads))
 assert.deepEqual([...labelSelection()],groups.slice(0,3))
 saved=JSON.stringify(['공원','없는 분류'])
 assert.deepEqual([...labelSelection()],['공원'])
 assert.deepEqual(layerSelection(),preset('roads'))
})

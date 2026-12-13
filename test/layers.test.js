import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferGeometry} from 'three'
import {allowed,buildingLayer,filterBuildings,preset,toggle} from '../src/model-layers.js'

test('지형을 끄면 건물, 나무와 교통을 잠그고 다시 켜도 선택을 복구하지 않는다',()=>{
 const roads=toggle(preset('all'),'ground')
 assert.deepEqual(roads,preset('roads'))
 for(const key of ['homes','business','other','trees','traffic']){
  assert.equal(allowed(roads,key),false)
  assert.deepEqual(toggle(roads,key),roads)
 }
 const ground=toggle(roads,'ground')
 assert.deepEqual(ground,{...preset('ground'),roads:true})
 for(const key of ['homes','business']){
  assert.deepEqual(toggle(ground,key),{...ground,[key]:true})
 }
 const empty=toggle(roads,'roads')
 assert.ok(Object.values(empty).every(value=>!value))
 assert.deepEqual(toggle(empty,'ground'),preset('ground'))
})

test('도로가 없으면 교통만 잠긴다',()=>{
 const selection=toggle(preset('all'),'roads')
 assert.deepEqual(selection,{...preset('all'),roads:false,traffic:false})
 assert.equal(allowed(selection,'traffic'),false)
 assert.equal(toggle(selection,'roads').traffic,false)
})

test('망원 건물의 주용도 분류와 용도 미상 처리',()=>{
 const {buildings}=JSON.parse(readFileSync('dist/map.json'))
 const counts={homes:0,business:0,other:0}
 for(const house of buildings)counts[buildingLayer(house)]++
 assert.deepEqual(counts,{homes:4136,business:1337,other:338})
 assert.equal(buildingLayer([]),'other')
})

test('건물 종류를 전환해도 지형 옆면과 원래 건물 번호를 유지한다',()=>{
 const geometry=new BufferGeometry()
 const original=Array.from({length:15},(_,i)=>i)
 geometry.setIndex(original)
 const buildings=filterBuildings(geometry,1,[2,4,5],['homes','business','other'])
 const visible=()=>Array.from(geometry.index.array.slice(0,geometry.drawRange.count))
 buildings.apply({...preset('ground'),business:true})
 assert.deepEqual(visible(),[0,1,2,6,7,8,9,10,11])
 assert.deepEqual([0,1,2,3].map(buildings.pick),[-1,1,1,-1])
 buildings.apply({...preset('ground'),homes:true,other:true})
 assert.deepEqual(visible(),[0,1,2,3,4,5,12,13,14])
 assert.equal(buildings.pick(2),2)
 buildings.apply(preset('ground'))
 assert.deepEqual(visible(),[0,1,2])
 buildings.apply(preset('all'))
 assert.deepEqual(visible(),original)
 assert.deepEqual([0,1,2,3,4].map(buildings.pick),[-1,0,1,1,2])
})

test('단독 도로의 차도, 보도, 차선은 모두 표고 0 m에 놓인다',async()=>{
 const T=await import('three')
 const {roads}=await import('../src/streets.js')
 const D=JSON.parse(readFileSync('dist/map.json'))
 const markings=JSON.parse(readFileSync('dist/markings.json'))
 const {geometry}=roads(T,D,()=>25,markings,true)
 geometry.computeBoundingBox()
 assert.ok(geometry.index.count>0)
 assert.equal(geometry.boundingBox.min.y,0)
 assert.equal(geometry.boundingBox.max.y,0)
})

test('구역 도로의 분기점에서 차선을 끊고 꼭짓점을 공유하지 않는 입체 교차는 보존한다',async()=>{
 const {tileMarkings}=await import('../src/tile-surfaces.js')
 const {paths}=tileMarkings([
  [[[-20,0],[0,0],[20,0]],8,'',false,'primary'],
  [[[0,0],[0,20]],6,'',false,'secondary'],
  [[[12,-20],[12,20]],12,'',true,'trunk']
 ])
 const center=paths.filter(([i,type])=>i===0&&type==='center').map(r=>r[2])
 assert.equal(center.length,2)
 assert.ok(center[0][1][0]<-4&&center[1][0][0]>4)
 assert.ok(center[1][0][0]<12&&center[1][1][0]>12)
 assert.ok(paths.some(([i,type])=>i===2&&type==='dash'))
 assert.ok(!paths.some(([i,type])=>i===2&&['center','paving'].includes(type)))
})

test('확장 구역 수종과 조밀한 산지의 나무는 거리와 계절이 바뀌어도 수량을 유지한다',async()=>{
 const {woodland,treeProfile}=await import('../src/trees.js')
 assert.equal(treeProfile(0,0,1,'소나무').deciduous,false)
 assert.equal(treeProfile(0,0,1,'메타세쿼이아').deciduous,true)
 const meshes=[]
 const forest=woodland({capacity:8000,h:()=>10,mat:()=>null,inst:(g,m,capacity)=>{
  const batch={count:0,instanceMatrix:{},capacity}
  meshes.push(batch)
  return batch
 },put:m=>m.count++})
 for(let i=0;i<7998;i++)forest.tree(i%100,Math.floor(i/100))
 forest.tree(5,5,1,'향나무')
 forest.tree(10,10,1,'은행나무 암나무')
 for(const span of [2200,265,80]){
  for(const k of [0,3]){
   forest.update(0,0,span,k)
   assert.ok(meshes.every(m=>m.count<=m.capacity))
   const total=offset=>meshes.filter((_,i)=>i%2===offset).reduce((n,m)=>n+m.count,0)
   assert.equal(total(0),8000)
   assert.equal(total(1),k===3?7999:8000)
  }
 }
})

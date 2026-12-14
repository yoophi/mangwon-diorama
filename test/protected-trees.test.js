import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import trees from '../src/protected-data.json' with {type:'json'}
import {at} from '../src/metro-grid.js'
import {localPosition,inside,elevation,mangwonAreas} from '../src/geography.js'
import {profile} from '../src/protected-species.js'

test('보호수 대장 개체와 자연유산을 구별하고 해지·미지정 개체를 제외한다',()=>{
 assert.equal(trees.length,204)
 assert.equal(new Set(trees.map(t=>t.code)).size,204)
 assert.equal(new Set(trees.map(t=>t.district)).size,24)
 assert.equal(new Set(trees.map(t=>t.species)).size,16)
 assert.equal(trees.filter(t=>t.code.startsWith('서')).length,203)
 assert.equal(trees.find(t=>t.code==='자연유산33').age,600)
 assert.equal(trees.filter(t=>t.code.startsWith('서25-3')).length,2)
 assert.ok(!trees.some(t=>['서2-13','서22-21','서23-4'].includes(t.code)))
 for(const t of trees){
  const {width,colors}=profile(t)
  assert.ok(t.age>0&&t.height>0&&t.girth>=.9&&t.girth<10&&width>0&&colors.length>=3,t.code)
  if(t.crown)assert.equal(width,t.crown)
  const [x,z]=localPosition(...(t.anchor||[t.lat,t.lng]))
  assert.ok(Math.abs(Math.hypot(x-t.x,z-t.z)-t.move)<.08&&t.move<=75,t.code)
  assert.ok(trees.every(p=>p===t||Math.hypot(t.x-p.x,t.z-p.z)>=6),t.code)
 }
})

test('모든 보호수 줄기가 건물·수면·차도 밖에 있으며 해당 지형 높이에 놓인다',()=>{
 const tiles=Object.groupBy(trees,t=>at(t.x,t.z).id)
 for(const [id,rows] of Object.entries(tiles)){
  const d=JSON.parse(readFileSync(id==='c'?'public/map.json':'public/tiles/'+id+'.json'))
  const water=(id==='c'?mangwonAreas(d):d.areas).filter(([,k])=>k==='water'||k==='swimming_pool')
  for(const t of rows){
   const q=at(t.x,t.z),x=t.x-q.x,z=t.z-q.z
   assert.ok(Math.abs(elevation(d.terrain,x,z)-t.y)<.051,t.code)
   assert.ok(!water.some(([p])=>inside([x,z],p)),t.code)
   assert.ok(!d.buildings.some(([p])=>inside([x,z],p)),t.code)
   for(const [line,w] of d.roads)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,e]=line[i],u=c-a,v=e-b
    const k=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
    assert.ok(Math.hypot(a+k*u-x,b+k*v-z)>w/2+t.girth/(2*Math.PI),t.code)
   }
  }
 }
})

import * as T from 'three'
import {protectedTree,protectedStand} from '../src/protected-trees.js'

test('보호수 두 단계의 실제 높이와 수관 반경, 가슴높이둘레, 낙엽 여부가 제원과 일치한다',()=>{
 for(const tree of trees)for(const detail of [false,true]){
  const {group,season}=protectedTree(tree,detail)
  const [wood,leaves]=group.children
  const {width,evergreen,colors}=profile(tree)
  const box=new T.Box3().setFromObject(group)
  assert.ok(Math.abs(box.max.y-tree.height)<.01,tree.code)
  const p=leaves.geometry.attributes.position
  let r=0
  for(let i=0;i<p.count;i++)r=Math.max(r,Math.hypot(p.getX(i),p.getZ(i)))
  assert.ok(Math.abs(r-width/2)<.01,tree.code)
  const v=wood.geometry.attributes.position
  assert.ok(Math.abs(Math.hypot(v.getX(2),v.getZ(2))*2*Math.PI-tree.girth)<.001,tree.code)
  season(3)
  assert.equal(leaves.visible,evergreen)
  season(2)
  assert.ok(leaves.visible&&leaves.material.color.getHex()===colors[2])
 }
})
test('보호수는 상세 구역과 500 m 셀에 한 번씩만 나타나며 주변 일반 나무와 중복되지 않는다',()=>{
 const q={id:'c',x:0,z:0},parent=new T.Group(),cells=new T.Group()
 const stand=protectedStand(parent,q,()=>13)
 for(let x=-1000;x<1000;x+=500)for(let z=-1000;z<1000;z+=500){
  protectedStand(cells,q,()=>13,{x,z},false)
 }
 const names=g=>g.children.map(o=>o.name).sort()
 assert.deepEqual(names(parent),['tree:서14-13','tree:서14-16'])
 assert.deepEqual(names(cells),names(parent))
 stand.update(0,false)
 for(const o of parent.children){
  assert.equal(o.visible,false)
  assert.equal(o.position.y,13)
  assert.equal(stand.free(o.position.x,o.position.z),false)
 }
 stand.update(0,true)
 assert.ok(parent.children.every(o=>o.visible))
 const other=new T.Group()
 protectedStand(other,{...q,id:'gangnam'},()=>0)
 assert.equal(other.children.length,0)
})

import {treePlaces,treePose,treeDetails} from '../src/protected-places.js'
import {encodePose,readPose} from '../src/metro-grid.js'

test('보호수 검색은 개체별 고유 링크, 기준일, 추정과 보정 정보를 제공한다',()=>{
 assert.equal(new Set(treePlaces.map(p=>p.hash)).size,trees.length)
 for(const q of treePlaces){
  const t=q.tree,description=treeDetails(q).join(' ')
  assert.ok(q.alias.includes(t.code)&&q.alias.includes(t.district)&&q.alias.includes(t.species))
  assert.ok(description.includes(t.age+'년'))
  assert.ok(description.includes(t.code==='자연유산33'?'옛 보호수':t.date))
  if(t.move)assert.ok(description.includes(t.move+' m 이동'))
  if(t.anchor)assert.ok(description.includes('서울시 좌표로 보정'))
  assert.equal(description.includes('추정'),!t.crown)
  for(const aspect of [390/844,1920/1080]){
   const v=treePose(t,aspect)
   assert.ok(readPose(encodePose(v)))
   assert.ok(v.x===t.x&&v.z===t.z&&v.span/aspect>t.height)
  }
 }
})

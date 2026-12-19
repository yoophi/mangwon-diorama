import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,InstancedMesh,BoxGeometry,Matrix4,Vector3,Color,Texture,Mesh,MeshBasicMaterial} from 'three'
import {streamMemory,allocateCells} from '../src/metro-stream.js'
import {actorModel} from '../src/actors.js'
import {giantModel} from '../src/walk-giant.js'
import {blockyParts,carKit,humanHeight,trainKit} from '../src/kenney.js'
import {coverage} from '../src/metro-transition.js'
import {trainYaw} from '../src/train-pin.js'

test('보행자와 거대 모드가 같은 관절, 메시, 텍스처를 사용한다',()=>{
 const avatar=giantModel(),parts=blockyParts()
 const meshes=avatar.body.children[0].children
 assert.equal(parts.length,5)
 for(const height of [0,10,30,150,0]){
  avatar.resize(height)
  avatar.move(0,false)
  const box=new Box3().setFromObject(avatar.body,true)
  assert.ok(Math.abs(box.max.y-(height||humanHeight))<1e-6)
  meshes.forEach((m,i)=>{
   assert.equal(m.geometry,parts[i].geometry)
   assert.equal(m.material.map,parts[i].material.map)
  })
 }
})

test('자동차는 도로 방향과 경사에 맞추고 차체만 착색한다. 보행자와 차량은 프레임별로 일괄 갱신한다',()=>{
 const group=new Group(),night={value:1}
 const actor=actorModel(group,{
  night,unit:new BoxGeometry(),inst:(g,m,n)=>new InstancedMesh(g,m,n),put:o=>o.count++
 },(x,z)=>z*.1,[{}],[{}])
 actor.begin()
 actor.vehicle(0,10,Math.PI/2,0xff6f29,200,0)
 actor.pedestrian(2,2,0,{v:-1,t:0},0)
 actor.finish()
 const {paint,trim,wheels}=carKit().parts
 const find=g=>group.children.find(o=>o.geometry===g)
 const mat=new Matrix4()
 find(paint).getMatrixAt(0,mat)
 const axis=new Vector3(1,0,0).transformDirection(mat)
 assert.ok(axis.z>.99&&Math.abs(axis.y/axis.z-.1)<1e-6)
 assert.ok(find(paint).instanceColor)
 assert.equal(find(trim).instanceColor,null)
 assert.equal(find(wheels).count,1)
 assert.equal(group.children.filter(o=>o.geometry.name.startsWith('character-m/')&&o.count===1).length,5)
 assert.equal(group.children.find(o=>!o.userData.sharedKit).count,4)
 actor.begin()
 actor.finish()
 assert.ok(group.children.every(o=>!o.visible&&o.count===0))
})

test('Train Kit 전동차의 중심과 선두 방향은 현재 선로 구간을 따른다',()=>{
 const {cab}=trainKit().parts
 cab.computeBoundingBox()
 const center=cab.boundingBox.getCenter(new Vector3())
 assert.ok(Math.hypot(center.x,center.z)<1e-6)
 const points=[{x:0,z:0},{x:1,z:0},{x:1,z:-1}]
 const yaw=segment=>trainYaw({step:{track:{points}},segment})
 assert.equal(yaw(1),Math.PI/2)
 assert.equal(yaw(2),Math.PI)
 points.reverse()
 assert.equal(yaw(2),-Math.PI/2)
})

test('구역을 연속 전환해도 보행자와 자동차의 공용 재질에 구역별 투명 마스크가 누적되지 않는다',()=>{
 const avatar=giantModel()
 for(let i=0;i<3;i++){
  const root=new Group()
  actorModel(root,{unit:new BoxGeometry(),inst:(g,m,n)=>new InstancedMesh(g,m,n)},()=>0,[{}],[{}])
  coverage({root},0,.3)
 }
 for(const material of [avatar.body.children[0].children[0].material,carKit().material]){
  const shader={uniforms:{},vertexShader:'#include <color_vertex>',fragmentShader:'#include <clipping_planes_fragment>'}
  material.onBeforeCompile(shader)
  assert.doesNotMatch(shader.fragmentShader,/cellRange/)
 }
})

test('거리에서는 보행자별 외형을 유지하며 12종을 다섯 관절 배치로 그린다',()=>{
 const people=Array.from({length:12},(_,i)=>({t:i/1000,v:1}))
 const group=new Group()
 const actors=actorModel(group,{unit:new BoxGeometry(),inst:(g,m,n)=>new InstancedMesh(g,m,n)},()=>0,[],people)
 const draw=()=>{
  actors.begin()
  for(const p of people)actors.pedestrian(0,0,0,p,1)
  actors.finish()
  return group.children.filter(o=>o.visible)
 }
 const parts=draw()
 assert.equal(parts.length,5)
 const cells=parts[0].instanceColor.array.slice()
 assert.equal(new Set(people.map(p=>p.skin)).size,12)
 for(const p of people)p.t+=1.2
 for(const mesh of draw())assert.deepEqual(mesh.instanceColor.array,cells)
})

test('보행자 다섯 부위와 여러 칸이 공유한 자산은 전체 캐시에 한 번만 반영한다',()=>{
 const memory=streamMemory(),parts=blockyParts()
 const geometryBytes=parts.reduce((sum,{geometry:g})=>sum+g.index.array.byteLength+
  Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0),0)
 const {width,height}=parts[0].material.map.image
 const shared=geometryBytes+width*height*16/3
 function cell(){
  const root=new Group()
  for(const {geometry,material} of parts){
   const mesh=new InstancedMesh(geometry,material,2)
   mesh.userData.sharedKit=true
   root.add(mesh)
  }
  return {mesh:{root,maskBytes:1024}}
 }
 const items=Array.from({length:16},cell)
 const local=1024+parts.length*2*16*4
 const cells=items.map(item=>({cost:memory.measure(item)}))
 assert.ok(cells.every(p=>p.cost===local))
 assert.equal(memory.used,shared+16*local)
 const {targets}=allocateCells(cells,2,p=>p.coarse,44,36,256*1048576)
 assert.ok(cells.every(p=>targets.get(p)===p))
 const first=items[0]
 first.mesh.root.children[0].setColorAt(0,new Color())
 assert.equal(memory.measure(first),local+2*3*4)
 assert.equal(memory.used,shared+16*local+24)
 for(const item of items)memory.release(item)
 assert.equal(memory.used,shared)
 assert.equal(memory.measure(cell()),local)
 assert.equal(memory.used,shared+local)
})

test('늦게 로드된 공용 텍스처와 구역에 속한 일반 메시의 비용을 구분한다',()=>{
 const memory=streamMemory(),root=new Group()
 const map=new Texture(),g=new BoxGeometry()
 const material=new MeshBasicMaterial({map})
 const mesh=new InstancedMesh(g,material,1)
 mesh.userData.sharedKit=true
 root.add(mesh)
 const item={mesh:{root}}
 assert.equal(memory.measure(item),64)
 const before=memory.used
 map.image={width:12,height:12}
 memory.measure(item)
 memory.measure(item)
 assert.equal(memory.used,before+768)
 const local={mesh:{root:new Mesh(g.clone(),new MeshBasicMaterial({map:map.clone()}))}}
 assert.equal(memory.measure(local),before-64+768)
 memory.release(local)
 assert.equal(memory.used,before+768)
})

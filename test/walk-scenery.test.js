import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Mesh,Texture,MeshBasicMaterial,DoubleSide,Raycaster} from 'three'
import {at} from '../src/metro-grid.js'
import {pavementHeight} from '../src/metro-markings.js'
import {courses} from '../src/walk-courses.js'
import context from '../src/walk-context.json' with {type:'json'}
import {walkGeometry,walkScenery} from '../src/walk-scenery.js'

function cell(x,z){
 const q=at(x,z),i=Math.floor((x-q.x+1000)/500),j=Math.floor((z-q.z+1000)/500)
 const key=q.id+'-'+(j*4+i)
 return {q,key}
}
function read(key){
 return JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+key+'.bin')))
}
test('추천 산책 21개 노선의 실제 지형 삼각형을 따라 포장하고 1m마다 눈높이 장애물을 검사한다',()=>{
 assert.deepEqual(Object.keys(context),courses.map(c=>c.id))
 const ray=new Raycaster(),mat=new MeshBasicMaterial({side:DoubleSide})
 for(const c of courses){
  const cells=new Map(),obstacles=[]
  let points=0
  const runs=context[c.id]
  assert.equal(runs[0][0],0)
  assert(runs.every(([m,code],i)=>m<c.trail.length&&(!i||runs[i-1][0]<m)&&/^[.ugw-]{2}[bcfrsx]*$/.test(code)))
  const samples=[]
  for(let m=0;m<=Math.ceil(c.trail.length);m++){
   const {x,z,heading}=c.trail.sample(m,5),{q,key}=cell(x,z)
   if(!cells.has(key)){
    const d=read(key),result=walkGeometry(c,q,d,0)
    const {path,plants,masonry}=result
    cells.set(key,{q,d,result})
    for(const g of [path,plants,masonry]){
     if(!g)continue
     const p=g.attributes.position
     assert(g.index.array.every(i=>i<p.count))
     for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),key)
     if(g===path){
      points+=p.count
      for(let j=0;j<p.count;j++){
       const u=p.getX(j),v=p.getZ(j)
       assert(u>=d.x&&u<=d.x+500&&v>=d.z&&v<=d.z+500,key)
       assert(Math.abs(p.getY(j)-pavementHeight(d,u,v)-.018)<.002,key)
      }
     }else{
      const mesh=new Mesh(g,mat)
      mesh.position.set(q.x,0,q.z);mesh.updateMatrixWorld();obstacles.push(mesh)
     }
    }
   }
   const {d,result}=cells.get(key)
   assert(result.clearance(x-q.x,z-q.z))
   samples.push([x,pavementHeight(d,x-q.x,z-q.z)+1.6,z,heading,m])
  }
  assert(points>0,c.id)
  ray.far=1.3
  for(const [x,y,z,a,m] of samples){
   ray.ray.origin.set(x,y,z);ray.ray.direction.set(Math.cos(a),0,Math.sin(a))
   assert.equal(ray.intersectObjects(obstacles,false).length,0,c.id+' '+m)
  }
 }
})

test('수동 경로, 레이어 전환과 계절에 따라 산책 전용 모형을 회수한다',()=>{
 const course=courses.find(c=>c.id==='rose')
 const {x,z}=course.trail.sample(40),{q,key}=cell(x,z),d=read(key)
 const root=new Group(),apply=walkScenery(root,q,d,()=>new Texture())
 const layers={ground:true,trees:true,roads:false}
 const clearance=apply(course,layers,0)
 const path=root.getObjectByName('path'),plants=root.getObjectByName('plants')
 assert.equal(path.visible,false)
 assert.equal(plants.visible,true)
 assert.equal(apply(course,{...layers,roads:true,trees:false},0),clearance)
 assert.equal(path.visible,true)
 assert.equal(plants.visible,false)
 apply(course,{...layers,ground:false},0)
 assert(root.children.every(o=>!o.visible))
 let disposed=false
 path.material.map.addEventListener('dispose',()=>{disposed=true})
 apply(course,layers,3)
 assert(disposed)
 assert.equal(path.parent,null)
 const spring=walkGeometry(course,q,d,0).plants
 const winter=walkGeometry(course,q,d,3).plants
 assert(spring.index.count>winter.index.count)
 assert.deepEqual(winter.attributes.position.array,walkGeometry(course,q,d,3).plants.attributes.position.array)
 assert.equal(apply(undefined,{ground:true,trees:true},0),undefined)
 assert.equal(root.children.length,0)
})

test('청계천 상판은 지면을 가로지르는 차선만 제외하고 강변 보행로를 유지한다',async()=>{
 const {bankRoads,bridges,deckCrossing}=await import('../src/walk-structures.js')
 const course=courses.find(c=>c.id==='cheonggye')
 for(const [station] of bridges){
  const {x,z,heading}=course.trail.sample(station)
  assert(deckCrossing(course,x,z,heading+Math.PI/2))
  assert(!deckCrossing(course,x,z,heading))
  const {q,key}=cell(x,z),d=read(key)
  const roads=[[[[x-q.x,z-q.z-50],[x-q.x,z-q.z+50]],6],[[[x-q.x-20,z-q.z],[x-q.x+20,z-q.z]],2]]
  const bank=bankRoads(q,d,roads,course)
  assert.equal(bank.length,3)
  assert.deepEqual(bank[2],roads[1])
  assert.equal(bankRoads(q,d,roads,undefined),roads)
 }
})

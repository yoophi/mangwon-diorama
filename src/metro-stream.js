import * as T from 'three'
import {regions} from './regions.js'
import {left,north,width} from './metro-grid.js'
import {blocks,detail,dispose} from './metro-detail.js'

export function levelFor(m,prev=0){
 let level=prev
 const thresholds=[8,2,.5]
 while(level<3&&m<thresholds[level]*(level===prev&&prev>0?.85:1))level++
 while(level>0&&m>thresholds[level-1]*1.15)level--
 return level
}
export function manifest(index){
 return index.map(({id,cells})=>{
  const q=regions.find(t=>t.id===id)
  const parts=cells.map(([a,b,c,d,h,size],i)=>{
   const x=q.x-1000+i%4*500,z=q.z-1000+Math.floor(i/4)*500
   return {q,id:id+'-'+i,x,z,size,box:new T.Box3(new T.Vector3(q.x+a-8,0,q.z+b-8),new T.Vector3(q.x+c+8,h,q.z+d+8))}
  })
  const box=new T.Box3()
  for(const p of parts)box.union(p.box)
  return {q,id,x:q.x-1000,z:q.z-1000,box,parts}
 })
}
function replaceCells(ground){
 const g=ground.geometry,idx=g.index,original=idx.array.slice(),cols=width/125
 let last=''
 return cells=>{
  const key=cells.map(c=>c.id).sort().join('/')
  if(last===key)return
  last=key
  const mask=new Set()
  for(const {x,z} of cells){
   const start=(z-north)/125*cols+(x-left)/125
   for(let j=0;j<4;j++)mask.add((start+j*cols)*6)
  }
  let src=0,to=0
  for(const offset of [...mask].sort((a,b)=>a-b)){
   idx.array.set(original.subarray(src,offset),to)
   to+=offset-src;src=offset+24
  }
  idx.array.set(original.subarray(src),to)
  g.setDrawRange(0,to+original.length-src);idx.needsUpdate=true
 }
}
export async function streaming(scene,ground,height,update){
 const index=manifest(await (await fetch('metro-data/index.json')).json())
 const cache=new Map(),frustum=new T.Frustum(),matrix=new T.Matrix4(),replace=replaceCells(ground)
 let level=0
 async function request(t){
  const item={}
  cache.set(t.id,item)
  try{
   const r=await fetch('metro-data/'+t.id+'.bin')
   if(!r.ok)throw Error(t.id)
   const d=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
   if(item!==cache.get(t.id))return
   item.mesh=t.parts?blocks(t.q,d,height):detail(t.q,d)
   scene.add(item.mesh.root);update()
  }catch(error){console.warn('지도 조각을 준비하지 못했습니다',t.id,error)}
 }
 function sync(camera,view,layers,grid){
  level=levelFor(view.span/innerWidth,level)
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const targets=[]
  if(level&&(layers.ground||layers.roads))for(const t of index){
   if(!frustum.intersectsBox(t.box))continue
   if(level===1)targets.push(t)
   else for(const p of t.parts)if(frustum.intersectsBox(p.box))targets.push(p)
  }
  const active=new Set(targets.map(t=>t.id)),ready=[]
  for(const [id,item] of cache)if(!active.has(id)){
   dispose(item.mesh);cache.delete(id)
  }
  for(const t of targets){
   const item=cache.get(t.id)
   if(!item)request(t)
   else if(item.mesh){
    item.mesh.apply(layers,view,grid,level)
    if(item.mesh.floor)ready.push(t)
   }
  }
  replace(ready)
  document.body.dataset.lod=level
  document.body.dataset.visible=ready.length
 }
 function floors(){return [...cache.values()].map(e=>e.mesh?.floor).filter(o=>o?.visible)}
 return {sync,floors}
}

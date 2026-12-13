import * as T from 'three'
import {regions} from './regions.js'
import {left,north,width,dataVersion,thresholds,modelWidth} from './metro-grid.js'
import {blocks,detail,dispose} from './metro-detail.js'

export function levelFor(m,prev=0){
 let level=prev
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
export function candidates(index,camera,view,level,motion,limit){
 if(!level)return {visible:[],near:[]}
 const matrix=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const current=new T.Frustum().setFromProjectionMatrix(matrix)
 const h=camera.top-camera.bottom,w=view.span
 const px=Math.min(w*.15,500),py=Math.min(h*.15,500)
 const speed=Math.hypot(motion.x,motion.z),f=speed?Math.min(.4,1000/speed):0
 const margin=camera.clone()
 margin.left-=px;margin.right+=px;margin.top+=py;margin.bottom-=py
 margin.updateProjectionMatrix()
 const buffered=new T.Frustum().setFromProjectionMatrix(matrix.multiplyMatrices(margin.projectionMatrix,camera.matrixWorldInverse))
 margin.position.x+=motion.x*f;margin.position.z+=motion.z*f; margin.updateMatrixWorld()
 const forward=new T.Frustum().setFromProjectionMatrix(matrix.multiplyMatrices(margin.projectionMatrix,margin.matrixWorldInverse))
 const visible=[],near=[]
 const intersects=b=>current.intersectsBox(b)||buffered.intersectsBox(b)||forward.intersectsBox(b)
 for(const t of index){
  if(!intersects(t.box))continue
  for(const p of level===1?[t]:t.parts){
   if(current.intersectsBox(p.box))visible.push(p)
   else if(buffered.intersectsBox(p.box)||forward.intersectsBox(p.box))near.push(p)
  }
 }
 const distance=(p,lead)=>Math.hypot(p.x+(p.parts?1000:250)-view.x-motion.x*lead,p.z+(p.parts?1000:250)-view.z-motion.z*lead)
 visible.sort((a,b)=>distance(a,0)-distance(b,0))
 near.sort((a,b)=>distance(a,f)-distance(b,f))
 return {visible,near:near.slice(0,limit)}
}
function memory(root){
 let bytes=0
 root.traverse(o=>{
  if(!o.geometry)return
  for(const a of [...Object.values(o.geometry.attributes),o.geometry.index,o.instanceMatrix,o.instanceColor])bytes+=a?.array.byteLength||0
  const image=o.material.map?.image
  if(image)bytes+=image.width*image.height*16/3
 })
 return bytes
}
export async function streaming(scene,ground,height,update,renderer){
 const source=await (await fetch('metro-data/index.json'+dataVersion)).json()
 const index=manifest(source)
 const places=source.flatMap(({places},i)=>places.map(([name,x,z])=>({name,x:x+index[i].q.x,z:z+index[i].q.z,poi:true,region:index[i].q.name})))
 const mobile=matchMedia('(max-width:760px)').matches
 const cap=(mobile?96:256)*1048576,nearLimit=mobile?3:8,workerLimit=mobile?2:4
 const cache=new Map(),replace=replaceCells(ground)
 const workers=[]
 const warm=new T.Scene(),target=new T.WebGLRenderTarget(8,8)
 for(const light of scene.children.filter(o=>o.isLight))warm.add(light.clone())
 let level=0,serial=0,previous,rest,used=0,active=[],ready=[],motion={x:0,z:0}
 const failed=new Map()
 function createWorker(){
  const worker=new Worker('./metro-worker.js'+dataVersion,{type:'module'})
  workers.push(worker)
  worker.onmessage=({data:{id,token,data,error}})=>{
   if(worker.token===token)worker.token=null
   const item=cache.get(id)
   if(item?.token===token){
    item.worker=null
    if(error){
     cache.delete(id);failed.set(id,performance.now()+5000)
     setTimeout(update,5100)
    }else item.data=data
   }
   update()
  }
 }
 function drop(item){
  if(item.worker)item.worker.postMessage({token:item.token,cancel:true})
  if(item.mesh){used-=item.bytes;dispose(item.mesh)}
  cache.delete(item.t.id)
 }
 function sync(camera,view,layers,grid,environment,elevation){
  const now=performance.now()
  if(!previous||view.x!==previous.x||view.z!==previous.z){
   if(previous){
    const dt=Math.max(16,now-previous.time)/1000
    motion={x:(view.x-previous.x)/dt,z:(view.z-previous.z)/dt}
    clearTimeout(rest);rest=setTimeout(()=>{motion={x:0,z:0};update()},250)
   }
   previous={x:view.x,z:view.z,time:now}
  }
  level=elevation?0:levelFor(view.span/modelWidth(innerWidth),level)
  // At grazing angles the same screen can intersect many more cells.
  const maxCells=mobile?20:44
  let {visible,near}=candidates(index,camera,view,layers.ground||layers.roads?level:0,motion,nearLimit)
  const limited=level>1&&visible.length>maxCells
  if(limited){
   level=1
   ;({visible,near}=candidates(index,camera,view,1,motion,nearLimit))
  }
  const activeIds=new Set(visible.map(t=>t.id))
  if(visible.length&&!workers.length)for(let i=0;i<workerLimit;i++)createWorker()
  if(used>cap*.88)near=near.filter(t=>cache.get(t.id)?.mesh)
  const wanted=new Set([...visible,...near])
  for(const item of cache.values()){
   if(!wanted.has(item.t)&&!item.mesh){drop(item);continue}
   if(item.mesh)item.mesh.root.visible=false
  }
  const cold=[...cache.values()].filter(v=>!wanted.has(v.t)).sort((a,b)=>a.time-b.time)
  while(cold.length&&(cold.length>nearLimit||used>=cap||!level))drop(cold.shift())
  if(used>cap){
   for(const t of near.reverse()){
    const item=cache.get(t.id)
    if(item)drop(item)
    if(used<=cap)break
   }
   near=near.filter(t=>cache.has(t.id))
  }
  const waiting=visible.some(t=>!cache.get(t.id)?.mesh&&!failed.has(t.id))
  const queue=waiting||used>=cap?visible:[...visible,...near]
  if(waiting)for(const t of near){
   const item=cache.get(t.id)
   if(item?.worker)drop(item)
  }
  const start=performance.now()
  let built=false
  for(const t of queue){
   if(failed.get(t.id)>now)continue
   failed.delete(t.id)
   let item=cache.get(t.id)
   if(!item){
    const worker=workers.find(w=>!w.token)
    if(!worker)continue
    worker.token=++serial
    item={token:serial,t,worker}
    cache.set(t.id,item)
    worker.postMessage({token:serial,id:t.id,coarse:!!t.parts})
   }
   item.time=now
   if(!item.data)continue
   if(built&&performance.now()-start>=3){update();break}
   if(used>=cap&&!activeIds.has(t.id))break
   const mesh=t.parts?blocks(t.q,item.data,height):detail(t.q,item.data)
   item.data=null;item.mesh=mesh
   mesh.apply(layers,view,grid,level,environment)
   item.bytes=memory(mesh.root);used+=item.bytes
   // Warm only a nearby candidate, once. It stays hidden during the main pass.
   if(!visible.includes(t)){
    warm.add(mesh.root)
    const cam=camera.clone()
    cam.position.x+=t.x+(t.parts?1000:250)-view.x;cam.position.z+=t.z+(t.parts?1000:250)-view.z
    renderer.setRenderTarget(target);renderer.render(warm,cam);renderer.setRenderTarget(null)
   }
   mesh.root.visible=false;scene.add(mesh.root)
   built=true;update()
  }
  ready=[];active=[]
  for(const t of visible){
   const item=cache.get(t.id)
   if(!item?.mesh)continue
   item.mesh.root.visible=true
   item.mesh.apply(layers,view,grid,level,environment)
   if(item.mesh.floor){
    // Close views change the texture resolution of an already resident cell.
    const bytes=memory(item.mesh.root)
    used+=bytes-item.bytes;item.bytes=bytes
   }
   if(item.mesh.floor)ready.push(t)
   active.push(item.mesh)
  }
  replace(ready)
  const state={level,elevation,limited,disabled:!elevation&&!layers.ground&&!layers.roads,
   visible:active.length,wanted:visible.length,preloaded:near.filter(t=>cache.get(t.id)?.mesh).length,
   missing:visible.filter(t=>failed.has(t.id)).length,near:near.length,nearLimit,maxCells,
   busy:workers.filter(w=>w.token).length,workerLimit,cached:cache.size,used:used/1048576,cap:cap/1048576}
  Object.assign(document.body.dataset,{lod:level,visible:state.visible,wanted:state.wanted,
   preloaded:state.preloaded,cached:cache.size,mb:(used/1048576).toFixed(1),failed:failed.size})
  return state
 }
 function animate(layers,view,env){
  let count=0
  for(const item of active)if(item.move)count+=item.move(layers.traffic&&level===3,env.elapsed,env.minutes,view.span)
  return count
 }
 return {sync,animate,places,labels:()=>active.flatMap(m=>m.labels||[]),floors:()=>active.map(e=>e.floor).filter(Boolean)}
}

import {educationWalls} from './education-layer.js'
import {matchRoad} from './gps-direction.js'
import {campuses} from './campuses.js'
import {buildingHit} from './building-prompt.js'
import {hospitalPlaces} from './hospital-sites.js'
import {landmarkScene,siteNames,sitePlace} from './landmarks.js'
import {sites,grounded} from './landmark-sites.js'
import {transitionCells,coverage,alignEdges} from './metro-transition.js'
import * as T from 'three'
import {regions} from './regions.js'
import {left,north,width,dataVersion,levels,thresholds,modelWidth} from './metro-grid.js'
import {blocks,middle,detail,dispose} from './metro-detail.js'

const basicLevels=levels.filter(v=>v!==1.5)
const basicThresholds=thresholds.filter((_,i)=>levels[i+1]!==1.5)
export function levelFor(m,prev=0,intermediate=true){
 const order=intermediate?levels:basicLevels,edges=intermediate?thresholds:basicThresholds
 let i=order.indexOf(prev)
 while(i<edges.length&&m<edges[i]*(order[i]===prev&&i>0?.85:1))i++
 while(i>0&&m>edges[i-1]*1.15)i--
 return order[i]
}
export function manifest(index){
 return index.map(({id,cells,middle})=>{
  const q=regions.find(t=>t.id===id)
  const parts=cells.map(([a,b,c,d,h,size],i)=>{
   const x=q.x-1000+i%4*500,z=q.z-1000+Math.floor(i/4)*500
   return {q,id:id+'-'+i,x,z,size,box:new T.Box3(new T.Vector3(q.x+a-8,0,q.z+b-8),new T.Vector3(q.x+c+8,h,q.z+d+8))}
  })
  const box=new T.Box3()
  for(const p of parts)box.union(p.box)
  const tile={q,id,x:q.x-1000,z:q.z-1000,box,parts}
  const packs=middle?.map((size,i)=>({id:id+'-m'+i,q,size,coarse:tile,middle:true,x:q.x-1000+i%2*1000,z:q.z-1000+Math.floor(i/2)*1000}))
  parts.forEach((p,i)=>{
   p.coarse=tile
   p.midPack=packs?.[Math.floor(i/8)*2+Math.floor(i%4/2)]
  })
  return tile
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
 const h=(camera.top-camera.bottom)/camera.zoom,w=view.span
 const px=Math.min(w*.15,500),py=Math.min(h*.15,500)
 const speed=Math.hypot(motion.x,motion.z),f=speed?Math.min(.4,1000/speed):0
 const margin=camera.clone()
 margin.left-=px*camera.zoom;margin.right+=px*camera.zoom; margin.top+=py*camera.zoom;margin.bottom-=py*camera.zoom
 margin.updateProjectionMatrix()
 const buffered=new T.Frustum().setFromProjectionMatrix(matrix.multiplyMatrices(margin.projectionMatrix,camera.matrixWorldInverse))
 margin.position.x+=motion.x*f;margin.position.z+=motion.z*f; margin.updateMatrixWorld()
 const forward=new T.Frustum().setFromProjectionMatrix(matrix.multiplyMatrices(margin.projectionMatrix,margin.matrixWorldInverse))
 const visible=[],near=[]
 const onScreen=b=>current.intersectsBox(b)||view.sight?.intersectsBox(b)
 const intersects=b=>onScreen(b)||buffered.intersectsBox(b)||forward.intersectsBox(b)
 for(const t of index){
  if(!intersects(t.box))continue
  for(const p of level===1?[t]:t.parts){
   if(onScreen(p.box))visible.push(p)
   else if(buffered.intersectsBox(p.box)||forward.intersectsBox(p.box))near.push(p)
  }
 }
 const distance=(p,lead)=>Math.hypot(p.x+(p.parts?1000:250)-view.x-motion.x*lead,p.z+(p.parts?1000:250)-view.z-motion.z*lead)
 visible.sort((a,b)=>distance(a,0)-distance(b,0))
 near.sort((a,b)=>distance(a,f)-distance(b,f))
 return {visible,near:near.slice(0,limit)}
}
// Kenney assets live for the viewer lifetime. Only cell-owned buffers and
// textures compete for detail slots and are released when the cell is evicted.
export function streamMemory(){
 const shared=new WeakSet()
 let used=0
 function measure(item){
  const {root,maskBytes=0}=item.mesh
  let bytes=maskBytes
  root.traverse(o=>{
   const g=o.geometry
   if(!g)return
   bytes+=(o.instanceMatrix?.array.byteLength||0)+(o.instanceColor?.array.byteLength||0)
   const kit=o.userData.sharedKit
   if(!kit||!shared.has(g)){
    let size=g.index?.array.byteLength||0
    for(const a of Object.values(g.attributes))size+=a.array.byteLength
    if(kit){shared.add(g);used+=size}
    else bytes+=size
   }
   const map=o.material.map
   const image=map?.image
   // TextureLoader can finish after the first measurement.
   if(image?.width&&image.height&&(!kit||!shared.has(map))){
    const size=image.width*image.height*16/3
    if(kit){shared.add(map);used+=size}
    else bytes+=size
   }
  })
  used+=bytes-(item.bytes||0)
  item.bytes=bytes
  return bytes
 }
 function release(item){used-=item.bytes;item.bytes=0}
 return {measure,release,get used(){return used}}
}
// A request may cover many cells. Until it succeeds, keep each previous
// owner alive independently, including when a request fails or reverses.
export function ownersFor(targets,cache,previous){
 const shown=new Map()
 for(const [p,t] of targets){
  const next=cache.get(t.id)
  const item=next?.mesh?next:previous.get(p)
  if(item)shown.set(p,item)
 }
 return shown
}

// Use conservative transfer-size estimates until a mesh has been built.
// Hold space for boundary packs, old owners and the next replacement.
export function allocateCells(cells,level,mid,maxCells,maxPacks,cap){
 const targets=new Map(),packs=new Set()
 let total=0,fine=0,reason=''
 for(const p of cells){
  let t=p.coarse
  if(level>=2){
   const cost=p.cost??(1.7*1048576+p.size*88)
   if(fine>=maxCells)reason||='상세 칸 한도'
   else if(fine&&total+cost>cap*.74)reason='캐시 목표'
   else{t=p;total+=cost;fine++}
  }
  if(level>1&&t!==p){
   const pack=mid(p)
   if(packs.has(pack))t=pack
   else if(pack.middle){
    const cost=pack.cost??(1.6*1048576+pack.size*62)
    if(packs.size>=maxPacks)reason||='중간 묶음 한도'
    else if(total+cost>cap*.91)reason='캐시 목표'
    else{t=pack;packs.add(pack);total+=cost}
   }
  }
  targets.set(p,t)
 }
 return {targets,reason}
}

export async function streaming(scene,ground,height,update,renderer,borough){
 const source=await (await fetch('metro-data/index.json'+dataVersion)).json()
 const index=manifest(source)
 const anchors=Object.assign({},...source.map(q=>q.anchors))
 const models=sites.map(s=>grounded(s,anchors)).filter(s=>!borough||borough.site(s))
 const custom=landmarkScene(scene,models)
 const hospitals=hospitalPlaces(models)
 const named=new Set([...siteNames,...hospitals.map(h=>h.name),...models.filter(s=>s.legacyName).map(s=>s.legacyName),...campuses.map(c=>c.name)])
 const places=models.filter(s=>!s.unlisted&&!s.hospital).map(sitePlace).concat(hospitals,source.flatMap(({places},i)=>places.map(([name,x,z])=>({name,x:x+index[i].q.x,z:z+index[i].q.z,poi:true,region:index[i].q.name}))).filter(p=>!named.has(p.name)))
 const mobile=matchMedia('(max-width:760px)').matches
 const cap=(mobile?96:256)*1048576,nearLimit=mobile?3:8,workerLimit=mobile?2:4
 const walls=educationWalls(scene,ground)
 const cache=new Map(),memory=streamMemory(),replace=replaceCells(ground)
 const workers=[]
 const warm=new T.Scene(),target=new T.WebGLRenderTarget(8,8)
 for(const light of scene.children.filter(o=>o.isLight))warm.add(light.clone())
 let level=0,serial=0,previous,rest,active=[],ready=[],motion={x:0,z:0}
 let shown=new Map(),previousScale,inward,mapLevel=0
 const fades=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const intermediate=new URLSearchParams(location.search).get('mid')!=='0'&&source.some(t=>t.middle?.length)
 const failed=new Map()
 function createWorker(){
  const worker=new Worker('./metro-worker.js'+dataVersion+'&facade=3',{type:'module'})
  workers.push(worker)
  worker.onmessage=({data:{id,token,data,error}})=>{
   if(worker.token===token)worker.token=null
   const item=cache.get(id)
   if(item?.token===token){
    item.worker=null
    if(error){
     cache.delete(id);failed.set(id,performance.now()+5000)
     setTimeout(()=>{failed.delete(id);update()},5100)
    }else item.data=data
   }
   update()
  }
 }
 function drop(item){
  if(item.worker)item.worker.postMessage({token:item.token,cancel:true})
  if(item.mesh){memory.release(item);dispose(item.mesh)}
  cache.delete(item.t.id)
 }
 function sync(camera,view,layers,grid,environment,elevation){
  // Keep every legacy road consumer (including bridge models) off. The
  // standalone flat map does not need to fetch any of the city chunks.
  if(layers.ngii)layers={...layers,roads:false,traffic:false,ngiiSource:layers.roads?environment.ngii:null}
  const now=performance.now()
  if(!previous||view.x!==previous.x||view.z!==previous.z){
   if(previous){
    const dt=Math.max(16,now-previous.time)/1000
    motion={x:(view.x-previous.x)/dt,z:(view.z-previous.z)/dt}
    clearTimeout(rest);rest=setTimeout(()=>{motion={x:0,z:0};update()},250)
   }
   previous={x:view.x,z:view.z,time:now}
  }
  const forced=Number(document.querySelector('#forceLod')?.value)||0
  const scale=view.span/modelWidth(innerWidth)
  if(!view.walking&&!view.panorama){
   mapLevel=elevation||scale>9.2?0:forced||levelFor(scale,mapLevel,intermediate)
   if(mapLevel===1.5&&!intermediate)mapLevel=1
  }
  if(borough&&!elevation)mapLevel=Math.max(1,mapLevel)
  level=view.walking?3:view.panorama?2:mapLevel
  custom.sync(camera,view,layers,level,environment.dark,environment.quarter,environment.nightClock)
  // A wide, rotating skyline needs detailed meshes only near the observer.
  const maxCells=view.panorama?(mobile?6:12):mobile?20:44
  const maxPacks=view.panorama?maxCells:mobile?16:36
  const cells=candidates(index,camera,view,(layers.ground||layers.roads)&&level?2:0,motion,nearLimit*16)
  if(borough){
   cells.visible=cells.visible.filter(borough.intersects)
   cells.near=cells.near.filter(borough.intersects)
  }
  const mid=p=>intermediate&&p.midPack&&!failed.has(p.midPack.id)?p.midPack:p.coarse
  // Give existing detailed cells a 100 m advantage near a budget boundary.
  if(level>=2){
   const rank=p=>Math.hypot(p.x+250-view.x,p.z+250-view.z)-(shown.get(p)?.t===p?100:0)
   cells.visible.sort((a,b)=>rank(a)-rank(b))
  }
  const {targets,reason}=allocateCells(cells.visible,level,mid,maxCells,maxPacks,cap)
  const degraded=level>1&&cells.visible.some(p=>failed.has(p.midPack?.id)&&targets.get(p)===p.coarse)
  const limited=!!reason
  const visible=[...new Set(targets.values())]
  const edge=p=>level===1?p.coarse:level===1.5||limited?mid(p):p
  let ahead=[]
  if(previousScale!==undefined&&scale!==previousScale)inward=scale<previousScale
  if(!forced&&inward!==undefined&&!limited){
   if(inward&&level===1&&scale<4||!inward&&level===2&&scale>2)ahead=cells.visible.map(mid)
   if(level===1.5&&(inward&&scale<2||!inward&&scale>4))ahead=cells.visible.map(p=>inward?p:p.coarse)
  }
  previousScale=scale
  let near=[...new Set([...ahead.slice(0,2),...cells.near.map(edge)])].filter(t=>!visible.includes(t)).slice(0,nearLimit)
  const retained=new Set()
  for(const p of targets.keys()){
   retained.add(shown.get(p))
   retained.add(fades.get(p)?.from)
  }
  const activeIds=new Set(visible.map(t=>t.id))
  if(visible.length&&!workers.length)for(let i=0;i<workerLimit;i++)createWorker()
  if(memory.used>cap*.88)near=near.filter(t=>cache.get(t.id)?.mesh)
  const wanted=new Set([...visible,...near])
  for(const item of cache.values()){
   if(!wanted.has(item.t)&&!item.mesh){drop(item);continue}
   if(item.mesh)item.mesh.root.visible=false
  }
  const cold=[...cache.values()].filter(v=>!wanted.has(v.t)&&!retained.has(v)).sort((a,b)=>a.time-b.time)
  while(cold.length&&(cold.length>nearLimit||memory.used>=cap||!level))drop(cold.shift())
  if(memory.used>cap){
   for(const t of near.reverse()){
    const item=cache.get(t.id)
    if(item&&!retained.has(item))drop(item)
    if(memory.used<=cap)break
   }
   near=near.filter(t=>cache.has(t.id))
  }
  const waiting=visible.some(t=>!cache.get(t.id)?.mesh&&!failed.has(t.id))
  const queue=waiting||memory.used>=cap?visible:[...visible,...near]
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
    worker.postMessage({token:serial,id:t.id,origin:{x:t.q.x,z:t.q.z},coarse:!!t.parts,middle:t.middle===true,
     owners:borough?.owners[t.q.id],number:borough?.number,
     edges:borough&&(t.parts||t.middle)?borough.tileEdges(t.q):undefined})
   }
   item.time=now
   if(!item.data)continue
   if(built&&performance.now()-start>=3){update();break}
   if(memory.used>=cap&&!activeIds.has(t.id))break
   const mesh=t.middle===true?middle(t,item.data):t.parts?blocks(t,item.data,height):detail(t.q,item.data)
   item.data=null;item.mesh=mesh
   mesh.apply(layers,view,grid,level,environment)
   t.cost=memory.measure(item)
   // Warm only a nearby candidate, once. It stays hidden during the main pass.
   if(!visible.includes(t)){
    warm.add(mesh.root)
    const cam=camera.clone()
    cam.position.x+=t.x+(t.parts?1000:t.middle?500:250)-view.x;cam.position.z+=t.z+(t.parts?1000:t.middle?500:250)-view.z
    renderer.setRenderTarget(target);renderer.render(warm,cam);renderer.setRenderTarget(null)
   }
   mesh.root.visible=false;scene.add(mesh.root)
   built=true;update()
  }
  const prior=shown
  shown=ownersFor(targets,cache,prior)
  const queued=transitionCells(prior,shown,fades,now,reduced.matches||memory.used>=cap?0:mobile?4:8)
  if(fades.size||queued)update()
  ready=[];active=[]
  const usedPacks=new Set(),floors=new Map(),counts=[0,0,0]
  let fallback=0
  function unitFor(item,p){
   const mesh=item.mesh
   if(!usedPacks.has(item)){
    usedPacks.add(item)
    mesh.root.visible=true
    if(mesh.units)for(const u of mesh.units.values())u.root.visible=false
   }
   return mesh.units?mesh.units.get(p):mesh
  }
  function display(unit,lo,hi,current,other){
   if(!unit)return
   unit.root.visible=true
   unit.apply(layers,view,grid,level,environment,other?.houses,1-(hi-lo))
   coverage(unit,lo,hi)
   if(unit.floor)unit.floor.visible=current
   if(current)active.push(unit)
   else if(unit.move)unit.move(false)
  }
  for(const [p,item] of shown){
   if(item.t!==targets.get(p))fallback++
   counts[item.t.parts?0:item.t.middle?1:2]++
   const unit=unitFor(item,p),fade=fades.get(p)
   const old=fade&&unitFor(fade.from,p)
   const f=fade?(now-fade.start)/200:1
   const mix=f*f*(3-2*f)
   // Preserve the same pixel ownership when reversing a running blend.
   if(fade?.reverse){
    display(old,0,1-mix,false,unit)
    display(unit,1-mix,1,true,old)
   }else{
    display(old,mix,1,false,unit)
    display(unit,0,mix,true,old)
   }
   if(unit?.floor){ready.push(p);floors.set(p,unit.floor)}
  }
  for(const item of usedPacks)if(item.mesh.floor)memory.measure(item)
  alignEdges(floors,height)
  walls(layers.education&&layers.ground&&!elevation,level?cells.visible:null,floors)
  replace(ready)
  const blending=fades.size
  const state={counts,queued,blending,level,elevation,limited,reason,degraded,disabled:!elevation&&!layers.ground&&!layers.roads&&!layers.ngii,
   fallback,visible:visible.filter(t=>cache.get(t.id)?.mesh).length,wanted:visible.length,preloaded:near.filter(t=>cache.get(t.id)?.mesh).length,
   missing:visible.filter(t=>failed.has(t.id)).length,near:near.length,nearLimit,maxCells,
   busy:workers.filter(w=>w.token).length,workerLimit,cached:cache.size,used:memory.used/1048576,cap:cap/1048576}
  Object.assign(document.body.dataset,{lod:level,counts:counts.join(),queued,blending,fallback,covered:shown.size,cells:targets.size,visible:state.visible,wanted:state.wanted,
   preloaded:state.preloaded,cached:cache.size,mb:(memory.used/1048576).toFixed(1),failed:failed.size})
  return state
 }
 function animate(layers,view,env){
  let count=0
  for(const item of active)if(item.move)count+=item.move(!layers.ngii&&layers.traffic&&level===3,env.elapsed,env.minutes,view.span,view)
  return count
 }
 return {sync,animate,places,
  gpsDirection:p=>matchRoad(active,p),
  roadSurfaces:()=>active.flatMap(u=>[u.floor,u.root.getObjectByName('elevated-roads')]).filter(o=>o?.visible),
  pickBuilding:ray=>buildingHit(ray,active,custom.walls()),facades:()=>active.map(e=>e.facade).filter(Boolean).concat(custom.walls()),labels:()=>custom.labels().concat(active.flatMap(m=>m.labels||[]).filter(p=>!named.has(p.name))),floors:()=>active.map(e=>e.floor).filter(Boolean)}
}

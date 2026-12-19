import {groundLights} from './night-ground.js'
import {tintRows,tintBlocks} from './metro-tint.js'
import {streetFurniture} from './road-furniture.js'
import {siteGround} from './site-ground.js'
import {paintEducation} from './education-layer.js'
import {schoolGround} from './school-ground.js'
import {neighbourhoodGround} from './neighbourhood-ground.js'
import {olympicGround} from './olympic-ground.js'
import {bankRoads} from './walk-structures.js'
import {walkScenery} from './walk-scenery.js'
import {railMaterial} from './rail-surface.js'
import {elevatedModel,groundRoads} from './elevated.js'
import {exitModel} from './station-exits.js'
import {villageGround} from './namsangol.js'
import {outsideTowerBase} from './landmark-sites.js'
import {riverMaterial} from './han-water.js'
import {campusGround} from './campuses.js'
import {palaceGround} from './palace-grounds.js'
import {roofMask,contact} from './building-shadows.js'
import {motion} from './metro-motion.js'
import {actorModel} from './actors.js'
import {sixtyThree} from './tower.js'
import {stadium} from './stadium.js'
import {tunnelOverlay} from './underground.js'
import {paintNgii} from './ngii-roads.js'
import {roadPaint} from './metro-markings.js'
import * as T from 'three'
import {cityMaterial} from './city.js'
import {protectedStand} from './protected-trees.js'
import {woodland} from './trees.js'
import {filterBuildings} from './model-layers.js'
import {chunkHeight,modelWidth} from './metro-grid.js'

const dummy=new T.Object3D(),color=new T.Color()
function put(o,x,y,z,w,b,d,c,a=0){
 dummy.position.set(x,y,z);dummy.scale.set(w,b,d);dummy.rotation.set(0,-a,0);dummy.updateMatrix()
 o.setMatrixAt(o.count,dummy.matrix);o.setColorAt(o.count++,color.set(c))
}
function instance(parent,g,m,n){
 const o=new T.InstancedMesh(g,m,n)
 o.count=0;o.frustumCulled=false;parent.add(o)
 return o
}
// Build one local, ground-level car. The chase view positions the group each frame.
export function driveCar(){
 const car=new T.Group()
 const parts=actorModel(car,{unit:new T.BoxGeometry(),put,inst:(...args)=>instance(car,...args),night:{value:0}},()=>0,[{}],[])
 parts.begin()
 parts.vehicle(0,0,0,0xff6f29,0,0)
 parts.finish()
 return car
}
const mat=p=>new T.MeshLambertMaterial(p)
// Storage is per 2 km region, but visibility changes one 500 m cell at a time.
export function blocks(tile,data,height){
 const {q}=tile,root=new T.Group(),units=new Map()
 const rows=tile.parts.map(()=>[])
 const cell=x=>Math.min(3,Math.max(0,Math.floor((x+1000)/500)))
 for(const row of data)rows[row[4]??cell(row[0])+4*cell(row[1])].push(row)
 const colors={homes:0xc8987e,business:0xb9c3c3,other:0xe0d6c1}
 const box=new T.BoxGeometry()
 tile.parts.forEach((part,i)=>{
  if(!rows[i].length)return
  const count=rows[i].reduce((n,row)=>n+(row[6]?.[5]?.length??1),0)
  const o=instance(root,box,mat(),count)
  o.position.set(q.x,0,q.z)
  const visibleRows=[]
  let last
  function apply(l,view,grid,level,environment,houses,progress=0){
   const blend=houses?progress:0
   const key=[l.homes,l.business,l.other,blend,l.theme?.mode].join()
   if(key===last)return
   last=key;o.count=0
   tintBlocks(o,l.theme)
   for(const [x,z,h,k,,id,apt] of rows[i])if(l[k]){
    const shade=l.theme?.color(q.id,id)
    if(apt){
     const [w,d,a,y,base,wings]=apt
     if(wings){
      for(const [cx,cz,width,depth,angle,rise] of wings){
       visibleRows[o.count]=id
       put(o,cx,(y+rise+base)/2,cz,width,y+rise-base,depth,shade??0xdedbce,angle)
      }
      continue
     }
     visibleRows[o.count]=id
     put(o,x,(y+h+base)/2,z,w,y+h-base,d,shade??0xdedbce,a)
     continue
    }
    const match=houses?.get(id)
    const u=match?blend:0
    const width=match?34+(match[5]-34)*u:34
    const depth=match?31+(match[6]-31)*u:31
    const angle=match?Math.atan(Math.tan(match[7]*Math.PI/180))*u:0
    visibleRows[o.count]=id
    put(o,x,height(q.x+x,q.z+z)+h*.5-3,z,width,h+6,depth,shade??colors[k],angle)
   }
   o.instanceMatrix.needsUpdate=true
   if(o.instanceColor)o.instanceColor.needsUpdate=true
  }
  units.set(part,{root:o,apply,building:o,region:q,rowFor:hit=>visibleRows[hit.instanceId]})
 })
 return {root,units,apply(...args){for(const unit of units.values())unit.apply(...args)}}
}
let shade
function shadeGroves(ctx,d){
 if(!shade){
  shade=document.createElement('canvas')
  shade.width=shade.height=32
  const c=shade.getContext('2d'),r=c.createRadialGradient(16,16,1,16,16,16)
  r.addColorStop(0,'#142b24a0');r.addColorStop(.45,'#203a2d66');r.addColorStop(1,'#203a2d00')
  c.fillStyle=r;c.fillRect(0,0,32,32)
 }
 ctx.save()
 // Strong shade only under mapped woods. A forested 2 km tile can also
 // contain open lawns and ponds in neighbouring blocks.
 ctx.beginPath()
 for(const [p,k] of d.areas)if(k==='wood'||k==='forest'){
  ctx.moveTo(...p[0])
  for(const v of p)ctx.lineTo(...v)
  ctx.closePath()
 }
 ctx.clip()
 for(const [x,z] of d.trees)ctx.drawImage(shade,x-5,z-7,13,13)
 ctx.restore()
}
function paint(q,d,ctx,l,grid,middle=false,walking,campus,roadOverride,ngii){
 const size=ctx.canvas.width
 ctx.setTransform(size/500,0,0,size/500,-d.x*size/500,-d.z*size/500)
 function path(p){ctx.beginPath();for(const [x,z] of p)ctx.lineTo(x,z)}
 ctx.fillStyle=l.ground?'#d7c9af':'#f4f0e7';ctx.fillRect(d.x,d.z,500,500)
 const areas=l.ground?d.areas.filter(([,k])=>!l.hydro||k!=='water').sort((a,b)=>(a[1]==='water')-(b[1]==='water')):[]
 let banks=false
 for(const [p,k] of areas){
  // Stroke both halves of the island pond before filling either half.
  if(!banks&&k==='water'&&q.id==='x4z0'){
   for(const [ring,kind] of areas)if(kind==='water'&&ring.some(([x,z])=>Math.hypot(x+20,z+470)<40)){
    path(ring);ctx.closePath();ctx.strokeStyle='#b0a282';ctx.lineWidth=2.8;ctx.stroke()
   }
   banks=true
  }
  ctx.fillStyle=({water:'#4b858e',school:'#c9bfab',swimming_pool:'#70acb9',forest:'#587a49',wood:'#587a49',stadium:'#baa79b'})[k]||'#95af77'
  path(p);ctx.fill()
 }
 if(l.ground)olympicGround(ctx,q,d)
 if(l.ground&&l.trees&&d.dense)shadeGroves(ctx,d)
 if(l.ground)neighbourhoodGround(ctx,q)
 if(l.ground)campusGround(ctx,q,areas,500,d.x,d.z,campus,d.campusCover)
 if(l.ground)siteGround(ctx,d.siteCover)
 if(l.ground)schoolGround(ctx,d.schoolFields)
 if(l.ground)villageGround(ctx,q)
 if(l.ground)palaceGround(ctx,q,d)
 if(l.hydro)l.hydro.paint(ctx,q,l.rivers,l.ground,500/size)
 ctx.lineCap=ctx.lineJoin='round'
 function stroke(p,w,c){path(p);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
 if(ngii)paintNgii(ctx,ngii)
 else if(l.roads){
  // Draw footways first. A minor approach must not overpaint the main road.
  const rank=([,w,,,k])=>({motorway:6,trunk:5,primary:5,secondary:4,tertiary:3,residential:2,service:1}[k]??(w>=6?3:w>3?1:0))
  const roads=[...(l.ground?(roadOverride||groundRoads(q,d.roads)):d.roads),...d.passages||[]].sort((a,b)=>(a[8]||0)-(b[8]||0)||rank(a)-rank(b)||a[1]-b[1])
  for(const [p,w,,,kind] of roads)stroke(p,w+(w>=6&&kind!=='trunk'?4:1),w>=6?'#ded2c1':'#b7ad9d')
  for(const row of roads){
   const [p,w,,,kind]=row,r=rank(row)
   if(!l.ground&&row[8]>0)stroke(p,w+1.8,'#fff6e4')
   stroke(p,w,r>=4?'#545e69':r===3?'#626b73':r===2?'#777d80':r===1?'#898a86':kind==='cycleway'?'#ca876a':'#f1dfbe')
  }
  if(middle)for(const [p,w,,one] of roads)if(w>=6&&!one)stroke(p,.36,'#d9ab58')
 }
 if(l.ground&&l.education)paintEducation(ctx,q,d)
 if(l.ground&&d.shadows)contact(ctx,d.shadows,l,walking)
 if(grid){
  ctx.lineWidth=3;ctx.strokeStyle='#24484299'
  for(const x of [-1000,1000])stroke([[x,-1000],[x,1000]],3,'#244842aa')
  for(const z of [-1000,1000])stroke([[-1000,z],[1000,z]],3,'#244842aa')
 }
}
function surfaceMesh(root,d,size){
 const n=d.terrain.length-1
 const g=new T.PlaneGeometry(500,500,n,n).rotateX(-Math.PI/2).translate(d.x+250,0,d.z+250)
 const pos=g.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,d.terrain[Math.floor(i/(n+1))][i%(n+1)])
 g.computeVertexNormals()
 const surface=document.createElement('canvas')
 surface.width=surface.height=size
 const ctx=surface.getContext('2d'),map=new T.CanvasTexture(surface)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const floor=new T.Mesh(g,mat({map}))
 if(d.areas.some(([,kind])=>kind==='water'))riverMaterial(floor.material)
 railMaterial(floor.material)
 floor.receiveShadow=true;root.add(floor)
 return {floor,map,ctx,surface}
}
function buildings(root,d,material){
 const {ends,types,index,attributes}=d.city
 const geometry=new T.BufferGeometry()
 for(const [name,[array,size]] of Object.entries(attributes))geometry.setAttribute(name,new T.BufferAttribute(array,size))
 geometry.setIndex(new T.BufferAttribute(index,1))
 const mesh=new T.Mesh(geometry,material)
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 delete d.city
 return {mesh,...filterBuildings(geometry,0,ends,types)}
}
function landmark(root,d,h){
 const special=new T.Group();root.add(special)
 if(d.golden)sixtyThree(special,h)
 if(d.arena)stadium(T,special,h,d.arena)
 return special
}
const seasonTint=[0xffffff,0xdaf3d0,0xffe1b6,0xe7f1ff]
export function middle(tile,data){
 const root=new T.Group(),units=new Map()
 for(const d of data){
  const group=new T.Group()
  group.position.set(tile.q.x,0,tile.q.z);root.add(group)
  const h=(x,z)=>chunkHeight(d,x,z)
  const {floor,map,ctx}=surfaceMesh(group,d,256)
  const ids=d.houses.map(row=>row[0])
  const filter=buildings(group,d,mat({vertexColors:true,side:T.DoubleSide}))
  const special=landmark(group,d,h)
  const tunnels=tunnelOverlay(group,d)
  const raised=elevatedModel(tile.q,d,true)
  if(raised)group.add(raised)
  const heritage=protectedStand(group,tile.q,h,d,false)
  const trees=instance(group,new T.IcosahedronGeometry(1),mat(),d.trees.length)
  for(const [x,z,r] of d.trees)if(heritage.free(x,z))put(trees,x,h(x,z)+r*.55,z,r,r*.52,r,0xffffff)
  let last
  function apply(l,view,grid,level,{quarter,campus}){
   tintRows(filter.mesh,filter,ids,tile.q.id,l.theme)
   special.visible=d.lotte||d.golden?l.business:l.other
   tunnels?.(l)
   if(raised)raised.visible=l.ground&&l.roads
   heritage.update(quarter,l.trees)
   trees.visible=l.trees
   trees.material.color.set([0x85b754,0x508748,0xc88e44,0x6c8972][quarter])
   floor.material.color.set(seasonTint[quarter])
   const ngii=l.ngiiSource?.cell(tile.q,d)
   const key=[l.ground,l.education,l.roads,l.rivers,!!ngii,l.homes,l.business,l.other,grid,campus?.osm].join()
   if(last===key)return
   last=key
   filter.apply(l)
   floor.scale.y=l.ground?1:0
   paint(tile.q,d,ctx,l,grid,true,false,campus,null,ngii);map.needsUpdate=true
  }
  units.set(tile.coarse.parts[d.i],{root:group,floor,roadCell:d,apply,building:filter.mesh,region:tile.q,rowFor:hit=>d.houses[filter.pick(hit.faceIndex)]?.[0],houses:new Map(d.houses.map(row=>[row[0],row]))})
 }
 return {root,units,apply(...args){for(const u of units.values())u.apply(...args)}}
}
export function detail(q,d){
 const root=new T.Group(),trees=new T.Group(),extras=new T.Group()
 root.position.set(q.x,0,q.z);root.add(trees,extras)
 const h=(x,z)=>chunkHeight(d,x,z)
 const {floor,map,ctx,surface}=surfaceMesh(root,d,512)
 const lights=groundLights(floor.material,d)
 const rim=roofMask(d);rim.needsUpdate=true
 rim.userData.frame=d.rimFrame
 const {boxes}=d.city
 const night={value:0,clock:{value:new T.Vector3()}},snow={value:0}
 const parapetLight={value:0}
 const filter=buildings(root,d,cityMaterial(mat,night,snow,rim,parapetLight))
 const trim={}
 for(const [k,parts] of Object.entries(boxes)){
  const o=trim[k]=instance(extras,new T.BoxGeometry(),mat(),parts.length)
  for(const args of parts)put(o,...args)
 }
 const special=landmark(root,d,h)
 if(d.campusTrees)d.trees.push(...d.campusTrees)
 if(d.campusPlanting)d.trees.push(...d.campusPlanting)
 const heritage=protectedStand(trees,q,h,d)
 const forest=woodland({put,h,mat,dense:d.dense,capacity:d.street.length+d.trees.length+1,inst:(...a)=>instance(trees,...a)})
 for(const p of d.trees)if(heritage.free(p[0],p[1])&&(q.id!=='x4z0'||outsideTowerBase(p)))forest.tree(p[0],p[1],1.18,null,undefined,p[2])
 const sizes={'양버즘나무':1.25,'은행나무':.99,'느티나무':1.1,'이팝나무':.9}
 for(const [x,z,name,cap] of d.street)if(heritage.free(x,z))forest.tree(x,z,sizes[name]||.93,name,cap)
 const exits=exitModel(q,h,d)
 if(exits)root.add(exits)
 const tunnels=tunnelOverlay(root,d)
 const raised=elevatedModel(q,d)
 if(raised)root.add(raised)
 const fixtures=streetFurniture(d,h)
 if(fixtures)root.add(fixtures)
 const lower=groundRoads(q,d.roads)
 const stripes=roadPaint(root,d,lower)
 let markings,signals,source
 let bank
 const scenery=walkScenery(root,q,d)
 const move=motion(root,d,h,night,put,instance,q)
 let last=''
 function apply(l,view,grid,level,environment){
  const {quarter,dark,campus}=environment
  tintRows(filter.mesh,filter,d.buildingRows,q.id,l.theme)
  night.value=dark;night.clock.value.fromArray(environment.nightClock);snow.value=quarter===3?.84:0
  const scale=view.span/modelWidth(innerWidth)
  parapetLight.value=level===3&&!l.theme?(1-snow.value)*(1-T.MathUtils.smoothstep(scale,.32,.5)):0
  special.visible=d.lotte||d.golden?l.business:l.other
  floor.material.color.set(seasonTint[quarter])
  const close=level>=2&&view.span<Math.min(520,innerWidth*.44)&&Math.hypot(view.x-q.x-d.x-250,view.z-q.z-d.z-250)<850
  tunnels?.(l)
  if(raised)raised.visible=l.ground&&l.roads
  if(exits)exits.visible=l.ground&&l.roads&&level>=2
  if(fixtures)fixtures.visible=l.ground&&l.roads&&level>=2&&view.span<750
  const creek=view.course?.id==='cheonggye'
  if(creek&&!bank)bank=bankRoads(q,d,lower,view.course)
  const roads=creek?bank:lower
  stripes(level>=2&&l.roads,l.ground,view.span,dark,roads)
  const ngii=l.ngiiSource?.cell(q,d)
  lights.apply(l,ngii?.roads||(l.roads?roads:null),environment)
  const visible=!!ngii?.crossings&&level>=2&&l.ground
  if(visible&&ngii!==source){
   source=ngii
   const surface={x:d.x,z:d.z,terrain:d.terrain,ngii:true,roads:ngii.roads,crossings:ngii.crossings}
   markings?.(false,true,view.span,dark,ngii.roads)
   markings=roadPaint(root,surface)
   if(signals){signals.removeFromParent();signals.dispose();signals.geometry.dispose();signals.material.dispose()}
   signals=streetFurniture(ngii,h)
   if(signals)root.add(signals)
  }
  markings?.(visible,true,view.span,dark)
  if(signals)signals.visible=visible&&view.span<750
  const key=[l.ground,l.education,l.roads,l.rivers,!!ngii,l.homes,l.business,l.other,l.trees,grid,close,!!view.walking,creek,campus?.osm].join()
  if(last!==key){
   last=key
   const size=close?1024:512
   if(surface.width!==size){map.dispose();surface.width=surface.height=size}
   paint(q,d,ctx,l,grid,false,view.walking,campus,roads,ngii);map.needsUpdate=true
   floor.scale.y=l.ground?1:0
   filter.apply(l)
   for(const k in trim)trim[k].visible=l[k]
  }
  extras.visible=level===3&&!l.theme
  trees.visible=l.trees
  heritage.update(quarter)
  const clearance=scenery(view.course,l,quarter)||view.clearance?.(q)
  if(l.trees)forest.update(view.x-q.x,view.z-q.z,view.span,quarter,clearance)
 }
 return {root,apply,floor,roadCell:d,building:filter.mesh,region:q,rowFor:hit=>d.buildingRows?.[filter.pick(hit.faceIndex)],maskBytes:lights.bytes+Math.ceil(rim.image.data.byteLength*4/3)+Object.values(d.shadows||{}).reduce((n,v)=>n+v.byteLength,0),facade:filter.mesh,move,labels:d.guide.map(([kind,name,x,z])=>({kind,name,x:q.x+x,z:q.z+z,y:h(x,z)+10})),dispose:()=>{lights.dispose();rim.dispose()}}
}
export function dispose(entry){
 if(!entry)return
 entry.root.removeFromParent()
 entry.root.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.userData.sharedKit)return
  o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()
 })
 entry.dispose?.()
}

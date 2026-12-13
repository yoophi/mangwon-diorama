import * as T from 'three'
import {cityModel} from './city.js'
import {woodland} from './trees.js'
import {filterBuildings,buildingLayer} from './model-layers.js'
import {clamp} from './metro-grid.js'

export function chunkHeight(d,x,z){
 const u=clamp((x-d.x)*.064,0,32),v=clamp((z-d.z)*.064,0,32)
 const i=Math.min(31,Math.floor(u)),j=Math.min(31,Math.floor(v))
 const row=y=>d.terrain[y][i]*(1-u+i)+d.terrain[y][i+1]*(u-i)
 return row(j)*(1-v+j)+row(j+1)*(v-j)
}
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
const mat=p=>new T.MeshLambertMaterial(p)
export function blocks(q,data,height){
 const root=new T.Group()
 root.position.set(q.x,0,q.z)
 const batches={}
 for(const key of ['homes','business','other']){
  const rows=data.filter(r=>r[3]===key)
  const o=batches[key]=instance(root,new T.BoxGeometry(),mat(),rows.length)
  for(const [x,z,h] of rows)put(o,x,height(q.x+x,q.z+z)+h*.5-3,z,34,h+6,31,key==='homes'?0xc8987e:key==='business'?0xb9c3c3:0xe0d6c1)
 }
 return {root,apply(l){for(const k in batches)batches[k].visible=l[k]}}
}
function paint(d,ctx,l,grid){
 const size=ctx.canvas.width
 ctx.setTransform(size/500,0,0,size/500,-d.x*size/500,-d.z*size/500)
 function path(p){ctx.beginPath();for(const [x,z] of p)ctx.lineTo(x,z)}
 ctx.fillStyle=l.ground?'#d7c9af':'#f4f0e7';ctx.fillRect(d.x,d.z,500,500)
 if(l.ground)for(const [p,k] of [...d.areas].sort((a,b)=>(a[1]==='water')-(b[1]==='water'))){
  ctx.fillStyle=({water:'#4b858e',school:'#c9bfab',swimming_pool:'#70acb9',forest:'#789967',wood:'#789967',stadium:'#baa79b'})[k]||'#95af77'
  path(p);ctx.fill()
 }
 ctx.lineCap=ctx.lineJoin='round'
 function stroke(p,w,c){path(p);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
 if(l.roads){
  for(const [p,w] of d.roads)stroke(p,w+(w>=6?3:1),'#e7ddce')
  for(const [p,w,,,kind] of d.roads)stroke(p,w,w>=6?'#59636b':w>3?'#949390':kind==='cycleway'?'#ca876a':'#efdfc2')
  for(const [p,w,,one] of d.roads)if(w>=6&&!one)stroke(p,.42,'#e7ba63')
 }
 if(grid){
  ctx.lineWidth=3;ctx.strokeStyle='#24484299'
  for(const x of [-1000,1000])stroke([[x,-1000],[x,1000]],3,'#244842aa')
  for(const z of [-1000,1000])stroke([[-1000,z],[1000,z]],3,'#244842aa')
 }
}
export function detail(q,d){
 const root=new T.Group(),trees=new T.Group(),extras=new T.Group()
 root.position.set(q.x,0,q.z);root.add(trees,extras)
 const h=(x,z)=>chunkHeight(d,x,z)
 const g=new T.PlaneGeometry(500,500,32,32).rotateX(-Math.PI/2).translate(d.x+250,0,d.z+250)
 const pos=g.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,d.terrain[Math.floor(i/33)][i%33])
 g.computeVertexNormals()
 const surface=document.createElement('canvas')
 surface.width=surface.height=512
 const ctx=surface.getContext('2d'),map=new T.CanvasTexture(surface)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const floor=new T.Mesh(g,mat({map}))
 root.add(floor)
 let seed=1151+Math.abs(d.x*31+d.z)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rim=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);rim.needsUpdate=true
 const boxes={homes:[],other:[],business:[]}
 const model=cityModel({D:d,h,mat,mesh:(g,m)=>{
  const o=new T.Mesh(g,m);root.add(o);return o
 },rand,pick:a=>a[Math.floor(rand()*a.length)],boxFor:b=>(...args)=>boxes[buildingLayer(b)].push(args),skirt:false,rim})
 const types=d.buildings.map(buildingLayer)
 const filter=filterBuildings(model.city.geometry,0,model.ends,types)
 const trim={}
 for(const [k,parts] of Object.entries(boxes)){
  const o=trim[k]=instance(extras,new T.BoxGeometry(),mat(),parts.length)
  for(const args of parts)put(o,...args)
 }
 const forest=woodland({put,h,mat,capacity:d.street.length+d.trees.length+1,inst:(...a)=>instance(trees,...a)})
 for(const [x,z] of d.trees)forest.tree(x,z,1.18)
 const sizes={'양버즘나무':1.25,'은행나무':.99,'느티나무':1.1,'이팝나무':.9}
 for(const [x,z,name,cap] of d.street)forest.tree(x,z,sizes[name]||.93,name,cap)
 let last=''
 function apply(l,view,grid,level,quarter=0){
  const key=[l.ground,l.roads,l.homes,l.business,l.other,grid].join()
  if(last!==key){
   last=key
   paint(d,ctx,l,grid);map.needsUpdate=true
   floor.scale.y=l.ground?1:0
   filter.apply(l)
   for(const k in trim)trim[k].visible=l[k]
  }
  extras.visible=level===3
  trees.visible=l.trees
  if(l.trees)forest.update(view.x-q.x,view.z-q.z,view.span,quarter)
 }
 return {root,apply,floor,dispose:()=>rim.dispose()}
}
export function dispose(entry){
 if(!entry)return
 entry.root.removeFromParent()
 entry.root.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()
 })
 entry.dispose?.()
}

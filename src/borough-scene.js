import {makeLandmark} from './landmarks.js'
import {crosses,touches} from './borough-filter.js'
import * as T from 'three'
import {contains} from './boroughs.js'

// Clip the continuous ground, roads, rivers and vegetation in world space.
// Buildings are rejected by source footprint before the worker builds a mesh.
export function boroughScene(q,owners,scene,height){
 const w=q.right-q.left,h=q.south-q.north
 const canvas=document.createElement('canvas')
 const size=innerWidth<760?2048:4096
 canvas.width=Math.ceil(size*w/Math.max(w,h))
 canvas.height=Math.ceil(size*h/Math.max(w,h))
 const ctx=canvas.getContext('2d')
 ctx.scale(canvas.width/w,canvas.height/h);ctx.translate(-q.left,-q.north)
 const wall=[],edges=[],bottom=-105
 for(const ring of q.rings){
  ctx.moveTo(...ring[0])
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
   edges.push([[x,z],[u,v]])
   ctx.lineTo(u,v)
   const n=Math.ceil(Math.hypot(u-x,v-z)/20)
   const at=j=>{
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n
    return [a,height(a,b),b]
   }
   for(let j=0;j<n;j++){
    const a=at(j),b=at(j+1),c=[a[0],bottom,a[2]],d=[b[0],bottom,b[2]]
    wall.push(...a,...b,...c,...b,...d,...c)
   }
  }
  ctx.closePath()
 }
 ctx.fill('evenodd')
 const mask=new T.CanvasTexture(canvas)
 mask.generateMipmaps=false;mask.minFilter=T.LinearFilter
 const frame=new T.Vector4(q.left,q.south,w,-h)
 const rim=new T.BufferGeometry()
 rim.setAttribute('position',new T.Float32BufferAttribute(wall,3));rim.computeVertexNormals()
 const sides=new T.Mesh(rim,new T.MeshLambertMaterial({color:0xb99975,side:T.DoubleSide}))
 scene.add(sides)
 const seen=new WeakSet([sides.material])
 function clip(){
  scene.traverseVisible(o=>{
   const m=o.material
   if(!m||seen.has(m))return
   seen.add(m)
   const prior=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-borough'
   m.onBeforeCompile=function(shader,renderer){
    prior.call(this,shader,renderer)
    shader.uniforms.guMask={value:mask}
    shader.uniforms.guBounds={value:frame}
    shader.vertexShader='varying vec2 guUV; uniform vec4 guBounds;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     vec3 guWorld=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);
     guUV=(guWorld.xz-guBounds.xy)/guBounds.zw;`)
    shader.fragmentShader='varying vec2 guUV; uniform sampler2D guMask;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     if(any(lessThan(guUV,vec2(0.)))||any(greaterThan(guUV,vec2(1.)))||texture2D(guMask,guUV).a<.5)discard;`)
   }
   m.needsUpdate=true
  })
 }
 function site(s){
  if(s.structure)return true
  if(!contains(q,s.x,s.z))return false
  if(!Object.entries(s.rows).every(([id,rows])=>rows.every(i=>owners[id]?.charCodeAt(i)===65+q.number)))return false
  // Width is a culling box. For models near a border (including rowless
  // landmarks), test the projected triangles instead of rejecting that box.
  if(!crosses(edges,s.x,s.z,s.width,s.width))return true
  const group=makeLandmark(s,3)
  try{
   const {min,max}=new T.Box3().setFromObject(group)
   const nearby=edges.filter(([[x,z],[u,v]])=>Math.min(x,u)<=max.x&&Math.max(x,u)>=min.x&&Math.min(z,v)<=max.z&&Math.max(z,v)>=min.z)
   if(!nearby.length)return true
   const v=new T.Vector3()
   for(const mesh of group.children){
    const {attributes,index}=mesh.geometry
    const point=i=>{
     v.fromBufferAttribute(attributes.position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld)
     return [v.x,v.z]
    }
    for(let i=0;i<(index||attributes.position).count;i+=3){
     const p=[point(i),point(i+1),point(i+2)]
     if(nearby.some(([a,b])=>touches(p,a,b)))return false
    }
   }
   return true
  }finally{
   for(const m of group.children){m.geometry.dispose();m.material.dispose()}
  }
 }
 function intersects({box:{min,max}}){
  if(min.x>q.right||max.x<q.left||min.z>q.south||max.z<q.north)return false
  if(contains(q,min.x,min.z))return true
  return q.rings.some(ring=>ring.some(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length]
   return Math.min(x,u)<=max.x&&Math.max(x,u)>=min.x&&Math.min(z,v)<=max.z&&Math.max(z,v)>=min.z
  }))
 }
 const local=new Map()
 function tileEdges(tile){
  if(!local.has(tile)){
   const lines=edges.map(pair=>pair.map(([x,z])=>[x-tile.x,z-tile.z]))
   local.set(tile,lines.filter(([[x,z],[u,v]])=>Math.min(x,u)<1300&&Math.max(x,u)>-1300&&Math.min(z,v)<1300&&Math.max(z,v)>-1300))
  }
  return local.get(tile)
 }
 return {bottom,clip,site,intersects,owners,tileEdges,number:q.number}
}

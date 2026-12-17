import {zebraPaths} from './road-furniture.js'
import * as T from 'three'
import {tileMarkings} from './tile-surfaces.js'

// Use the same diagonal as PlaneGeometry. Bilinear sampling can put a line
// below the surface even when both endpoints are on the ground.
export function pavementHeight(d,x,z){
 const n=d.terrain.length-1
 const u=(x-d.x)*n/500,v=(z-d.z)*n/500
 const i=Math.min(n-1,Math.floor(u)),j=Math.min(n-1,Math.floor(v))
 const a=u-i,b=v-j,r=d.terrain[j],s=d.terrain[j+1]
 return a+b<=1?r[i]*(1-a-b)+r[i+1]*a+s[i]*b:s[i+1]*(a+b-1)+s[i]*(1-a)+r[i+1]*(1-b)
}

// Clip the actual ribbon rather than pinning outside vertices to the
// chunk border, which would draw a bright hairline along the seam.
export function clip(poly,axis,bound,sign){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=sign*(a[axis]-bound),v=sign*(b[axis]-bound)
  if(u>=0)out.push(a)
  if(u*v<0)out.push(a.map((x,k)=>k===axis?bound:x+(b[k]-x)*u/(u-v)))
 }
 return out
}
const paint={median:[.76,0xb4b6a4],zebra:[.48,0xfff9ec],center:[.23,0xffbf49],edge:[.18,0xfff3cf],dash:[.23,0xfff9ec],curb:[.35,0xa69c8c]}
export function markingGeometry(d){
 const fixed={pos:[],color:[],index:[]},broken={pos:[],color:[],index:[]}
 const size=500/(d.terrain.length-1),c=new T.Color()
 // Split strips at grid lines, including the descending diagonal. Clip to
 // the owning 500 m cell, since a road may be present in several chunks.
 for(const [,kind,[[x,z],[u,v]]] of tileMarkings(d.roads,d.ngii).paths.concat(zebraPaths(d.crossings))){
  if(!paint[kind]||Math.max(x,u)<d.x-.2||Math.min(x,u)>d.x+500.2||
    Math.max(z,v)<d.z-.2||Math.min(z,v)>d.z+500.2)continue
  const {pos,color,index}=kind==='dash'?broken:fixed
  const [width,tint]=paint[kind],dx=u-x,dz=v-z
  const half=width/(2*Math.hypot(dx,dz))
  c.set(tint)
  const cuts=[0,1]
  for(const [a,b] of [[x,u],[z,v],[x+z,u+v]]){
   for(let k=Math.floor(Math.min(a,b)/size)+1;k*size<Math.max(a,b);k++)cuts.push((k*size-a)/(b-a))
  }
  cuts.sort((a,b)=>a-b)
  let prev
  for(const t of cuts){
   if(prev!==undefined&&t-prev<1e-6)continue
   if(prev!==undefined){
    const point=(k,s)=>[x+k*dx-s*dz,z+k*dz+s*dx]
    let poly=[point(prev,-half),point(prev,half),point(t,half),point(t,-half)]
    for(const axis of [0,1]){
     const low=axis?d.z:d.x
     if(poly.some(p=>p[axis]<low))poly=clip(poly,axis,low,1)
     if(poly.some(p=>p[axis]>low+500))poly=clip(poly,axis,low+500,-1)
    }
    if(poly.length>=3){
     const i=pos.length/3
     for(const [X,Z] of poly){
      pos.push(X,pavementHeight(d,X,Z)+.035,Z)
      color.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255))
     }
     for(let j=2;j<poly.length;j++)index.push(i,i+j-1,i+j)
    }
   }
   prev=t
  }
 }
 return [fixed,broken].map(({pos,color,index})=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(color,3,true))
  g.setIndex(index)
  return g
 })
}
export function markingOpacity(span,width){
 const px=width*.23/span
 const fade=(a,b)=>T.MathUtils.smoothstep(px,a,b)
 return [fade(.24,.47),fade(.47,.65)]
}
export function roadPaint(root,d,lower=d.roads){
 let meshes,previous
 return (show,ground,span,dark,roads=lower)=>{
  const selected=ground?roads:d.roads
  const alpha=markingOpacity(span,innerWidth)
  if(meshes&&previous!==selected){
   for(const o of meshes){o.removeFromParent();o.geometry.dispose();o.material.dispose()}
   meshes=null
  }
  previous=selected
  if(!meshes){
   if(!show||!alpha[0])return
   meshes=markingGeometry({...d,roads:selected}).map(g=>{
    const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
     depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
    m.forceSinglePass=true
    const o=new T.Mesh(g,m)
    root.add(o)
    return o
   })
  }
  meshes.forEach((o,i)=>{
   o.visible=show&&alpha[i]>0
   o.material.opacity=alpha[i]
   o.material.color.setScalar(1-.89*dark)
   o.scale.y=ground?1:0
  })
 }
}

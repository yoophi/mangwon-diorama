import * as T from 'three'
import {clip} from './metro-markings.js'

// Flat inspection only. Carry the dash phase across bends, and clip to
// the owning chunk instead of drawing copies over neighbouring cells.
export function tunnelOverlay(parent,d){
 if(!d.tunnels?.length)return
 let mesh
 return layers=>{
  const show=layers.underground&&layers.roads&&!layers.ground
  if(show&&!mesh){
   const positions=[],colors=[]
   const patch=(poly,c)=>{
    if(d.x!=null)for(const [axis,start] of [[0,d.x],[1,d.z]]){
     poly=clip(clip(poly,axis,start,1),axis,start+500,-1)
    }
    for(let i=2;i<poly.length;i++)for(const [x,z] of [poly[0],poly[i-1],poly[i]]){
     positions.push(x,0,z)
     colors.push(c.r,c.g,c.b)
    }
   }
   for(const [points,w,,,kind] of d.tunnels){
    const path=['footway','steps','path','cycleway','pedestrian'].includes(kind)
    const color=new T.Color(path?0x209e90:0x7750af)
    const half=path?1:Math.min(2.6,Math.max(1.4,w*.24))
    let offset=0
    for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
     const length=Math.hypot(dx,dz)
     if(!length)continue
     const at=(t,v)=>[x+(dx*t-dz*v)/length,z+(dz*t+dx*v)/length]
     for(let t=-offset;t<length;t+=14){
      const a=Math.max(t,0),b=Math.min(t+9,length)
      if(a<b)patch([at(a,-half),at(b,-half),at(b,half),at(a,half)],color)
     }
     offset=(length+offset)%14
    }
   }
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,depthTest:false,depthWrite:false}))
   mesh.renderOrder=6
   parent.add(mesh)
  }
  if(mesh)mesh.visible=!!show
 }
}

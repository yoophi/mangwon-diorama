import * as T from 'three'
import {trainKit} from './kenney.js'

// The pointed tip is the local origin. The 50-unit body extends along +Y.
const sides=24
const circle=(radius,y)=>Array.from({length:sides},(_,i)=>{
 const a=i*2*Math.PI/sides
 return [radius*Math.sin(a),y-radius*Math.cos(a)]
})
const outline=circle(18,32)
for(const [i,[x,y]] of [[0,0],[5,4.4],[9.5,9.5],[13.1,15],[15.8,20.6],[17.4,26.3]].entries()){
 outline[i]=[x,y]
 if(i)outline[sides-i]=[-x,y]
}
const hole=circle(7.3,32)

// A shallow, closed shell with a bevel on both edges and a recessed opening.
export function pinGeometry(){
 const position=[],colors=[],indices=[]
 const base=new T.Color(0xb51925),top=new T.Color(0xf34b43)
 function band(a,z,b,w,shade){
  const offset=position.length/3
  for(let i=0;i<sides;i++){
   for(const [point,depth] of [[a[i],z],[b[i],w]]){
    const [x,y]=point
    position.push(x,y,depth)
    const c=base.clone().lerp(top,y/50)
    c.multiplyScalar(shade*(1-.09*x/18))
    colors.push(c.r,c.g,c.b)
   }
   const j=offset+2*i,k=offset+2*((i+1)%sides)
   indices.push(j,k,j+1,k,k+1,j+1)
  }
 }
 const face=outline.map(([x,y])=>[x*.93,1.8+y*.94])
 const rim=circle(9.6,30.4)
 band(outline,0,face,1.4,1.12)
 band(face,1.4,rim,1.4,1)
 band(rim,1.4,hole,0,.74)
 band(hole,0,hole,-3,.47)
 band(hole,-3,outline,-3,.55)
 band(outline,-3,outline,0,.62)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 return geometry
}

// Both the bevelled broad face and the front of the cab point along local +Z.
export function trainYaw({step,segment}){
 const a=step.track.points[segment-1],b=step.track.points[segment]
 return Math.atan2(b.x-a.x,b.z-a.z)
}

// All markers share the map's depth buffer, including the GPS alternative.
export function trainPin(update){
 const root=new T.Group()
 const mesh=new T.Mesh(pinGeometry(),new T.MeshLambertMaterial({
  vertexColors:true,flatShading:true,emissive:0x67060a
 }))
 root.add(mesh)
 let cab,gps
 function place(sample,ground,metresPerPixel,showModel,fix){
  const {x,z}=fix||sample
  root.position.set(x,ground+(fix ? .55 : .35),z)
  root.rotation.y=fix?0:trainYaw(sample)
  mesh.visible=!showModel&&!fix
  if(mesh.visible)mesh.scale.setScalar(Math.min(.4,metresPerPixel*.9))
  if(showModel){
   if(!cab){
    // The ride may be paused while the embedded texture decodes.
    const {parts,material}=trainKit(update)
    cab=new T.Mesh(parts.cab,material)
    root.add(cab)
   }
   cab.scale.setScalar(Math.min(7.5,metresPerPixel*24))
  }
  if(cab)cab.visible=showModel
  if(fix){
   if(!gps){gps=gpsMarker();root.add(gps.group)}
   gps.place(fix,Math.min(.55,metresPerPixel))
  }
  if(gps)gps.group.visible=!!fix
 }
 return {root,place}
}

function gpsMarker(){
 const group=new T.Group()
 const shape=new T.Shape()
 shape.moveTo(0,16);shape.lineTo(14,-15);shape.lineTo(0,-9);shape.lineTo(-14,-15);shape.closePath()
 const arrow=new T.ExtrudeGeometry(shape,{depth:.45,bevelEnabled:false}).rotateX(-Math.PI/2)
 const circle=new T.CylinderGeometry(8,8,.45,24)
 const blue=new T.MeshBasicMaterial({color:0x1169ef})
 const fill=new T.Mesh(circle,blue),rim=new T.Mesh(circle,new T.MeshBasicMaterial({color:0xffffff}))
 const area=new T.Mesh(new T.CircleGeometry(1,32).rotateX(-Math.PI/2),
  new T.MeshBasicMaterial({color:0x1973ff,transparent:true,opacity:.16,depthWrite:false}))
 group.add(area,rim,fill)
 return {group,place(fix,scale){
  const moving=Number.isFinite(fix.dx)
  group.rotation.y=moving?Math.atan2(-fix.dx,-fix.dz):0
  fill.geometry=rim.geometry=moving?arrow:circle
  fill.scale.setScalar(scale)
  rim.scale.setScalar(scale*(moving?1.18:1.35))
  fill.position.y=scale*.35
  blue.color.set(fix.stale?0x73787e:0x1169ef)
  area.visible=!moving
  area.scale.setScalar(fix.accuracy||0)
  area.position.y=-.25
 }}
}

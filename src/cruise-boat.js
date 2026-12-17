import * as T from 'three'
import {modelKit} from './landmark-kit.js'
import {hull} from './waterfront-models.js'
import {lightLandmark} from './landmarks.js'

function passengerBoat(){
 const k=modelKit({angle:0},3),{box,beam,oval}=k
 const white=0xfff8dc,ink=0x173d51,coral=0xf25336,glass=0x146078,wood=0xc08a5c
 hull(k,0,0,0,38,9.6,2.3,ink)
 for(const [x,y,w,d] of [[-1,2.3,28,8],[-3,5.7,20,7]]){
  box(x,y+1.5,0,w,3,d,white)
  box(x,y+1.64,0,w+.08,1.85,d+.12,glass,true)
  box(x,y+3.1,0,w+1.8,.4,d+.9,white)
  box(x,y+3.34,0,w+1.4,.09,d+.58,wood)
  for(const side of [-1,1]){
   for(let i=-w/2;i<=w/2;i+=2)box(x+i,y+1.6,side*d/2,.15,2,.25,white)
   box(x,y+.42,side*d/2,w,.24,.2,coral)
   for(let i=0;i<3;i++)beam([x-w/2,y+3.55+i*.4,side*d/2],[x+w/2,y+3.55+i*.4,side*d/2],.07,white)
   for(let i=-w/2;i<=w/2;i+=2)box(x+i,y+3.9,side*d/2,.07,1.1,.07,white)
  }
 }
 box(-5,9.2,0,3.2,1.6,3.4,coral)
 box(-5,10.1,0,3.4,.4,3.6,ink)
 for(const side of [-1,1]){
  for(let i=0;i<4;i++)box(-12+i*2,9.4,side*2.3,1.25,.4,.7,white)
  for(const x of [10,13])oval(x,6,side*2.5,1.4,1,1.4,white)
  for(const x of [-11,0,9])k.add(new T.TorusGeometry(.46,.13,6,16).translate(x,3.2,side*4.18),coral)
 }
 for(const x of [6,-14])beam([x,5.5,0],[x,11.3,0],.1,white)
 box(-15,10.65,0,2,1,.08,coral)
 return k.finish()
}

// 35.5 m × 9.5 m twin hull. Simplified cabin and pilothouse from the
// operator's specifications photo, with a clear forward boarding deck.
function busBoat(){
 const k=modelKit({angle:0},3),{box,beam,oval}=k
 const white=0xf4fcff,navy=0x0c335f,blue=0x2264ca,glass=0x143352
 for(const side of [-1,1]){
  hull(k,0,0,side*3.45,35.5,2.6,1.26,navy)
  box(-.7,1.43,side*4.63,32,.72,.16,white)
  box(-.8,1.9,side*4.63,31.8,.22,.16,blue)
  for(let i=0;i<10;i++)beam([-12+i*2.5,2,side*4.23],[-12.5+i*2.5,3.84,side*4.23],.1,white)
  for(const x of [-15,12,14,16])box(x,2.08,side*4.54,.09,.94,.09,white)
  beam([11,2.55,side*4.54],[16,2.55,side*4.54],.09,white)
  box(-13.5,2.25,side*4.32,2.8,1.52,.32,blue)
 }
 box(-.4,1.42,0,33.5,.52,9.3,white)
 box(-1.2,2.05,0,26,1.1,8.5,white)
 box(-1.2,3,0,25.9,1.5,8.42,glass,true)
 box(-1.2,3.85,0,26.5,.28,8.8,white)
 box(-4,4.06,0,15,.22,5.4,navy)
 box(8,4.24,0,5,.62,5.3,glass,true)
 box(8,4.64,0,5.4,.2,5.7,white)
 oval(5.5,4.42,0,.9,.84,.9,white)
 // Keep the cabin below the modelled lower deck of Banpo Bridge.
 const group=k.finish()
 group.scale.y=.84
 return group
}

// Lay the wake along the travelled curve so it bends behind the stern.
function wake(){
 const g=new T.BufferGeometry(),points=[],colors=[],idx=[],n=32
 for(const side of [-1,1])for(let i=0;i<=n;i++){
  const j=points.length/3
  for(const alpha of [.06,.88,0]){
   points.push(0,0,0);colors.push(.76,1,.98,alpha*(1-i/n))
  }
  if(i)for(const k of [j,j+1])idx.push(k-3,k-2,k,k-2,k+1,k)
 }
 const pos=new T.Float32BufferAttribute(points,3)
 g.setAttribute('position',pos)
 g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(idx)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}))
 mesh.frustumCulled=false
 function trail(route,distance,y){
  mesh.visible=distance>16&&distance<route.length
  if(!mesh.visible)return
  for(let i=0;i<=n;i++){
   const t=Math.min(i*3,distance-16),p=route.at(distance-16-t),v=route.at(distance-12-t).sub(p).normalize()
   for(const side of [-1,1]){
    const j=(side>0?n+1:0)*3+i*3
    const width=4+t*.24+.6*Math.sin(i*3.4+distance*.35)
    for(const [k,d] of [0,width,width+2+t*.07].entries())pos.setXYZ(j+k,p.x-side*d*v.z,y+.3,p.z+side*d*v.x)
   }
  }
  pos.needsUpdate=true
 }
 return {mesh,trail}
}

export function cruiseBoat(bus=false){
 const group=new T.Group(),boat=bus?busBoat():passengerBoat(),foam=wake()
 group.add(boat,foam.mesh)
 return {group,move(route,p,time,y,dark){
  boat.position.set(p.x,y+.08*Math.sin(time*1.7),p.z)
  boat.rotation.set(.024*Math.sin(time*1.2),-p.a,.009*Math.cos(time*1.4),'YXZ')
  lightLandmark(boat,dark)
  if(p.waiting)foam.mesh.visible=false
  else foam.trail(route,p.distance,y)
 }}
}

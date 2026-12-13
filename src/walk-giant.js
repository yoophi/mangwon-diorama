import * as T from 'three'
import {pace,eyeHeight} from './walk-route.js'

// The design uses a 100-unit skeleton. Measure the standing silhouette,
// including the horn tips, before converting its local units to metres.
export const sizes=[10,30,150]
export const walkingSpeed=height=>height?pace*Math.sqrt(height/eyeHeight):pace

export function giantModel(){
 const body=new T.Group(),stone=0x24424b,slate=0x38606a,blue=0x497880,deep=0x152f3c
 const moss=0x548552,jade=0x47c6a4,amber=0xffad4b,ivory=0xffdc96
 const gem=new T.IcosahedronGeometry(1,0),rock=new T.DodecahedronGeometry(1,0),materials=new Map()
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);parent.add(g);return g
 }
 function piece(parent,g,color,x,y,z,w,h,d,lit=false){
  if(!materials.has(color))materials.set(color,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}))
  const mesh=new T.Mesh(g,materials.get(color))
  mesh.castShadow=true;mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh)
  return mesh
 }
 const bulk=(parent,color,...args)=>piece(parent,rock,color,...args)
 const plate=(parent,color,...args)=>piece(parent,gem,color,...args)
 const axis=new T.Vector3(0,1,0)
 function taper(parent,color,start,end,base,tip){
  const a=new T.Vector3(...start),b=new T.Vector3(...end)
  const mid=a.clone().lerp(b,.5)
  const part=piece(parent,new T.CylinderGeometry(tip,base,a.distanceTo(b),8),color,mid.x,mid.y,mid.z,1,1,1)
  part.quaternion.setFromUnitVectors(axis,b.sub(a).normalize())
 }
 const core=group(body,0,42),chest=group(core),head=group(chest,0,37,-6)
 bulk(core,deep,0,2,0,18,12,13)
 bulk(chest,stone,0,14,0,20,22,14)
 bulk(chest,slate,0,24,0,27,16,17)
 // Overlapping armour encloses a luminous seam down the back.
 for(let i=0;i<5;i++){
  const y=5+i*7,z=[11,13,15,16,13][i]
  plate(chest,deep,0,y,z,7,7,5)
  plate(chest,jade,0,y+1,z+3.6,3,4.7,2,true)
  for(const s of [-1,1]){
   const w=[10,12,14,15,12][i]
   const p=plate(chest,i%2?stone:slate,s*(w*.8+1),y,z-3,w*.85,6.8,5.8)
   p.rotation.z=s*.37
  }
 }
 bulk(head,deep,0,2,0,14,13,12)
 bulk(head,slate,0,5,-2,13.6,10,12)
 bulk(head,stone,0,-4,-7,10,7,8)
 plate(head,blue,0,5,-12,4.2,8,4)
 plate(head,jade,0,8,-15,1.9,3.3,1.3,true)
 plate(chest,deep,0,23,-14,10,12,5)
 plate(chest,jade,0,24,-18,5,8,2.6,true)
 const limbs=[]
 for(const s of [-1,1]){
  // Swept horns, brow, eyes and lower tusks.
  taper(head,stone,[s*8,5,0],[s*16,9,2],5,4)
  taper(head,amber,[s*16,9,2],[s*20,15,3],4,2.5)
  taper(head,ivory,[s*20,15,3],[s*19,21,0],2.5,.1)
  plate(head,deep,s*6,2,-12,5,4,3)
  plate(head,amber,s*6,2,-14.4,3.5,1.35,1,true).rotation.z=s*.25
  plate(head,blue,s*7,5,-12,7.6,3,4).rotation.z=s*.32
  taper(head,ivory,[s*7,-7,-11],[s*9,-1,-16],2.1,.2)
  plate(chest,blue,s*12,25,-10,13,8,7).rotation.z=s*.27
  const arm=group(chest,s*26,24,0),elbow=group(arm,s*6,-17,0)
  bulk(arm,deep,s*3,-7,0,9,14,10)
  bulk(arm,stone,s*2,1,0,15,11,15)
  bulk(arm,moss,s*2,6,0,14,7,14)
  for(const [x,z,h] of [[0,0,13],[6,4,9],[-5,5,7]]){
   taper(arm,slate,[s*(2+x),8,z],[s*(5+x),8+h,z+2],4.3,.1)
  }
  bulk(elbow,slate,s*2,-9,0,10,14,11)
  plate(elbow,blue,s*8,-10,0,6,13,9)
  bulk(elbow,deep,s*2,-21,-1,9,9,10)
  for(const z of [-6,0,6])bulk(elbow,stone,s*2,-25,z,4.7,6,3.6)
  bulk(elbow,blue,-s*4,-20,-5,4,6,5)
  const thigh=group(core,s*10,0,0),knee=group(thigh,0,-22.5,0),foot=group(knee,0,-20,0)
  bulk(thigh,stone,0,-9,0,10.8,15,11)
  bulk(knee,deep,0,-7,0,9.5,14,10)
  plate(knee,blue,0,-1,-7,9,10,6)
  bulk(knee,slate,0,-12,0,10,9,11)
  bulk(foot,stone,0,-.2,-2,10.2,6.3,14)
  for(const x of [-5,0,5])bulk(foot,blue,x,-2.7,-11,3.8,3.5,6)
  limbs.push({s,arm,elbow,thigh,knee,foot})
 }
 // Two-link legs keep the supporting foot moving backwards at ground speed.
 function pose(distance,moving){
  const phase=distance/90
  const swing=moving?Math.sin(phase*2*Math.PI):0
  core.position.y=42-Math.abs(swing)*1.5
  chest.rotation.y=swing*.12
  chest.rotation.z=.044*swing
  head.rotation.y=-swing*.09
  for(const {s,arm,elbow,thigh,knee,foot} of limbs){
   const t=(phase+(s===1?.5:0))%1
   const lift=moving&&t>.5?Math.sin((t-.5)*Math.PI*2)**2:0
   const z=moving?(t<=.5?t*90-22.5:22.5*Math.cos((t-.5)*Math.PI*2)):0
   const h=core.position.y-6-lift*7
   const bend=Math.acos(T.MathUtils.clamp((h*h+z*z-22.5**2-20**2)/(2*22.5*20),-1,1))
   thigh.rotation.x=Math.atan2(-z,h)+Math.atan2(20*Math.sin(bend),22.5+20*Math.cos(bend))
   knee.rotation.x=-bend
   foot.rotation.x=bend-thigh.rotation.x
   arm.rotation.x=z*.015-.08
   elbow.rotation.x=.32+.06*s*swing
  }
 }
 pose(0,false)
 const bounds=new T.Box3().setFromObject(body,true)
 const height=bounds.max.y-bounds.min.y
 const eyeRatio=(81-bounds.min.y)/height
 const model=new T.Group()
 body.position.y=-bounds.min.y
 model.add(body)
 return {body:model,eyeRatio,resize(m){model.scale.setScalar(m/height)},move(distance,moving){pose(distance/model.scale.x,moving)}}
}

// Reuse the map's sun direction for a local shadow pass around the walker.
// Restore it before the next sky update or any off-screen tile warm-up.
export function renderGiantShadow(renderer,scene,camera,sun,foot,height){
 const direction=sun.position.clone()
 const shadow=sun.shadow,half=height*.9
 shadow.mapSize.set(1024,1024)
 Object.assign(shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:.1,far:height*7})
 shadow.camera.updateProjectionMatrix()
 shadow.bias=-.0004
 sun.target.position.copy(foot);sun.target.position.y+=height*.42
 sun.target.updateMatrixWorld()
 sun.position.normalize().multiplyScalar(height*3).add(sun.target.position)
 sun.castShadow=renderer.shadowMap.enabled=true
 try{renderer.render(scene,camera)}
 finally{
  sun.castShadow=renderer.shadowMap.enabled=false
  sun.position.copy(direction)
  sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()
 }
}

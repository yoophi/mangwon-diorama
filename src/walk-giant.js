import * as T from 'three'
import {pace,eyeHeight} from './walk-route.js'

export const sizes=[10,30,150]
export const walkingSpeed=height=>height?pace*Math.sqrt(height/eyeHeight):pace

// Local -Z is forward. The hiker is 100 blocks tall from sole to cap.
// Batch all the rectangular pieces on each articulated body part together.
export function giantModel(){
 const body=new T.Group(),cube=new T.BoxGeometry(),material=new T.MeshLambertMaterial()
 const groups=new Map(),matrix=new T.Matrix4(),tint=new T.Color()
 function joint(parent,x,y,z){
  const g=new T.Group()
  parent.add(g);g.position.set(x,y,z);groups.set(g,[])
  return g
 }
 function box(part,color,x,y,z,w,h,d){groups.get(part).push([color,x,y,z,w,h,d])}
 const skin=0xd99563,cheek=0xb76e49,hair=0x442c29,lock=0x623a30,ink=0x20212a
 const gold=0xf0a128,sun=0xffc24e,rust=0xc76c1a,zip=0x743f26
 const red=0xc34132,brick=0x942e25,cream=0xffebc2
 const teal=0x1f615e,sea=0x31827a,pine=0x153e40,slate=0x354c63,navy=0x223447
 const core=joint(body,0,46,0),torso=joint(core,0,0,0),head=joint(torso,0,28,0)
 const limbs=[]
 // Square head with a pixel face, sideburns, cap brim and adjustment strap.
 box(head,skin,0,10,0,21,19,20)
 box(head,hair,0,12,9,22,17,5)
 box(head,hair,0,17,0,22,6,21)
 box(head,hair,-6,14,-10.5,5,4,1)
 box(head,cheek,0,7,-10.5,3,2,2)
 box(head,hair,0,4,-10.5,5,1,1.2)
 for(const s of [-1,1]){
  box(head,cream,5*s,10,-10.25,5,3,1)
  box(head,ink,4*s,10,-10.9,2.5,3,1)
  box(head,hair,5*s,13,-10.6,5,1.5,1)
  box(head,skin,11*s,8,1,3,5,4)
  box(head,hair,10*s,13,1,3,9,17)
  box(head,lock,10*s,10,-5,3.5,6,3)
  box(head,lock,7*s,8,11.5,3,9,1)
  box(head,hair,4*s,4,10,3,4,2)
 }
 box(head,pine,0,18,0,24,3,24)
 box(head,teal,0,21,0,24,5,24)
 box(head,sea,0,24,0,21,2,21)
 box(head,teal,0,25.5,0,5,1,5)
 box(head,teal,0,17,-15,24,2,8)
 box(head,sea,0,17,-19,20,2,2)
 box(head,cream,0,21,-12.5,7,5,1)
 box(head,gold,0,21,-13.2,3,3,1)
 box(head,pine,0,19,12,10,3,1)
 box(head,gold,2,19,12.6,3,2,1)
 // Rain jacket, folded scarf, shoulder straps and a trail pack.
 box(core,navy,0,0,0,23,6,13)
 box(torso,gold,0,13,0,24,26,14)
 box(torso,rust,0,1,0,25,3,15)
 box(torso,zip,0,13,-7.5,1.5,24,1)
 box(torso,cream,0,21,-8.2,2,3,1)
 box(torso,brick,0,26,0,21,5,17)
 box(torso,red,0,28,0,23,3,18)
 box(torso,red,-5,22,-9,5,11,2)
 box(torso,cream,-5,18,-10,5,1,1)
 box(torso,brick,8,24,9,6,10,3)
 box(torso,pine,0,13,11,22,24,9)
 box(torso,teal,0,13,14,20,22,6)
 box(torso,sea,0,20,16,22,8,5)
 box(torso,pine,0,8,17,16,10,4)
 box(torso,sea,0,8,19,14,8,2)
 box(torso,cream,0,10,20.5,12,1,1)
 box(torso,gold,0,20,19,6,4,1.5)
 box(torso,cream,0,20,20,2,2,1)
 for(const s of [-1,1]){
  box(torso,pine,8*s,17,0,3,18,17)
  box(torso,teal,8*s,16,-8.5,3,15,1)
  box(torso,cream,8*s,13,-9,3,2,1)
  box(torso,rust,6*s,6,-7.5,8,5,1.5)
  box(torso,sun,6*s,8,-8.5,8,1.5,1)
  box(torso,pine,7*s,17,18.5,2,10,1.2)
  box(torso,gold,7*s,15,19.4,3,2,1)
  box(torso,teal,11*s,10,12,4,9,6)
  box(torso,cream,11*s,15,12,3,2,4)
  const arm=joint(torso,s*17,24,0),elbow=joint(arm,0,-14,0)
  box(arm,gold,0,-5,0,10,15,13)
  box(arm,sun,0,1,0,10,4,13.5)
  box(arm,cream,0,-8,0,10.4,2,13.5)
  box(arm,rust,0,-12,0,10,3,13)
  box(elbow,gold,0,-5,0,9.8,12,12)
  box(elbow,rust,0,-11,0,10,3,12.5)
  box(elbow,skin,0,-16,-.5,8,8,10)
  box(elbow,cheek,-s*3.5,-15,-4,3,5,5)
  const thigh=joint(core,s*6,0,0),knee=joint(thigh,0,-21,0),foot=joint(knee,0,-19,0)
  box(thigh,slate,0,-10,0,11,21,13)
  box(thigh,navy,5*s,-12,0,3,9,9)
  box(thigh,slate,5.5*s,-10,0,3,3,10)
  box(knee,slate,0,-8,0,10.8,18,12)
  box(knee,navy,0,-2,-5,10,8,4)
  box(knee,navy,0,-15,0,11,4,13)
  box(foot,hair,0,-1,-2,11,8,17)
  box(foot,lock,0,-2,-10,11,5,5)
  box(foot,gold,0,1,6.5,3,4,1)
  box(foot,cream,0,-5,-3,11.5,2,20)
  limbs.push({s,arm,elbow,thigh,knee,foot})
 }
 for(const [part,boxes] of groups){
  const batch=new T.InstancedMesh(cube,material,boxes.length)
  boxes.forEach(([color,x,y,z,w,h,d],i)=>{
   batch.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
   batch.setColorAt(i,tint.set(color))
  })
  batch.castShadow=true;part.add(batch)
 }
 // Each full gait cycle covers 72 local units. Plant the support foot and
 // bend the other knee as the floating foot swings forward.
 function move(distance,moving){
  const phase=distance/body.scale.x/72
  const swing=moving?Math.sin(phase*2*Math.PI):0
  const reach=moving?36*((phase*2)%1)-18:0
  core.position.y=6+Math.sqrt(40**2-reach**2)
  torso.rotation.y=swing*.10
  torso.rotation.z=swing*.026
  head.rotation.y=-swing*.08
  for(const {s,arm,elbow,thigh,knee,foot} of limbs){
   const t=(phase+(s===1?.5:0))%1
   const lift=moving&&t>.5?Math.sin((t-.5)*Math.PI*2):0
   const z=moving?(t<=.5?t*72-18:18*Math.cos((t-.5)*Math.PI*2)):0
   const h=core.position.y-6-lift*8
   const bend=Math.acos(T.MathUtils.clamp((h*h+z*z-21**2-19**2)/(2*21*19),-1,1))
   thigh.rotation.x=Math.atan2(-z,h)+Math.atan2(19*Math.sin(bend),21+19*Math.cos(bend))
   knee.rotation.x=-bend
   foot.rotation.x=bend-thigh.rotation.x
   arm.rotation.x=z*.023
   elbow.rotation.x=moving?.14+.08*s*swing:0
  }
 }
 return {body,eyeRatio:.84,resize(m){body.scale.setScalar(m/100)},move}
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

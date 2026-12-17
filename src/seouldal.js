import * as T from 'three'
import {localPosition} from './geography.js'
import {clamp} from './metro-grid.js'
import {modelKit} from './landmark-kit.js'

// Pin linked by seouldal.or.kr. Altitudes are relative to the boarding deck.
const [x,z]=localPosition(37.5260725,126.9226439)
export const launch={x,z,limit:130,duration:900}
const ascent=120
export function flightAt(seconds){
 const t=clamp(seconds,0,launch.duration)
 const u=Math.min(1,t/ascent,(launch.duration-t)/ascent)
 const phase=t===launch.duration?'착륙':t<ascent?'상승':t<=launch.duration-ascent?'전망':'하강'
 return {phase,altitude:launch.limit*(1-Math.cos(Math.PI*u))/2}
}
export function timeAtHeight(height,descending=false){
 const up=ascent*(Math.acos(1-2*clamp(height/launch.limit,0,1))/Math.PI)
 return descending?launch.duration-up:up
}

// The Yeouido chunk has procedural trees in the clearing. Only mask them
// during the ride, leaving the city's regular tree layer and data intact.
const clearing=(u,v)=>Math.hypot(u+2000-x,v+4000-z)<15
export const launchClearance=q=>q.id==='x1z2'?clearing:undefined

// Bearings are clockwise from north. A passenger stands inside the rail
// facing out. The exterior lens orbits the same stationary tether.
export function positionLens(camera,deck,heading,tilt,zoom,aspect,outside){
 const dx=Math.sin(heading),dz=-Math.cos(heading)
 camera.aspect=aspect
 const wide=aspect<1?74:56
 camera.fov=outside?wide:clamp(wide*zoom,21,95)
 if(outside){
  const a=clamp(tilt+.27,.09,1.38)
  const d=Math.max(32,zoom*Math.max(51,35/aspect))
  camera.position.set(x-dx*d*Math.cos(a),deck+17+d*Math.sin(a),z-dz*d*Math.cos(a))
  camera.lookAt(x,deck+17,z)
 }else{
  // Lean over the rail for a clear view straight down.
  const radius=2.4+1.12*clamp((tilt-.18)/.35,0,1)
  camera.position.set(x+dx*radius,deck+1.6,z+dz*radius)
  camera.rotation.set(-tilt,-heading,0,'YXZ')
 }
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}

function envelope(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d')
 for(let i=0;i<32;i++){
  const left=i*32,g=ctx.createLinearGradient(left,0,left+32,0)
  g.addColorStop(0,'#ead9b7');g.addColorStop(.45,'#fff9e6');g.addColorStop(1,'#f3e8d2')
  ctx.fillStyle=g;ctx.fillRect(left,0,32,512)
 }
 ctx.textAlign='center';ctx.font='900 49px sans-serif'
 for(const u of [256,768]){
  ctx.fillStyle='#21314a';ctx.fillText('서울달',u,269)
  ctx.fillStyle='#e8a624'
  ctx.beginPath();ctx.arc(u,186,25,0,Math.PI*2);ctx.fill()
  ctx.fillRect(u-45,286,90,4)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffda97})
 const mesh=new T.Mesh(new T.SphereGeometry(11.25,64,40),material)
 mesh.position.y=22.75
 return mesh
}

export function balloon(){
 const k=modelKit({angle:0},3),{add,beam,box}=k
 const metal=0x354257,trim=0xf1c689
 function circle(y,r,t,color,lit=false){
  add(new T.TorusGeometry(r,t,8,72).rotateX(Math.PI/2).translate(0,y,0),color,lit)
 }
 add(new T.CylinderGeometry(3.35,3.1,.42,64).translate(0,-.21,0),metal)
 circle(-.12,3.32,.08,trim,true)
 circle(1.12,3.3,.054,metal)
 circle(.54,3.3,.023,metal)
 circle(2.65,3.3,.08,metal)
 circle(11.85,3,.11,trim,true)
 for(let i=0;i<24;i++){
  const a=2*Math.PI*i/24,c=Math.cos(a),s=Math.sin(a)
  const point=(r,h)=>[c*r,h,s*r]
  beam(point(3.3,0),point(3.3,i%3?1.12:2.65),.038,metal)
  beam(point(3.3,2.65),point(9.4,16.7),.024,metal)
  if(i%3===0)beam(point(3.3,2.65),point(3,11.85),.036,metal)
 }
 box(0,5.7,0,.12,11.4,.12,metal)
 const group=k.finish(),sphere=envelope()
 group.add(sphere)
 const base=new T.Mesh(new T.CylinderGeometry(7,7.5,4,64),new T.MeshLambertMaterial({color:0xae987b}))
 const cable=new T.Mesh(new T.CylinderGeometry(.052,.052,1,8),new T.MeshBasicMaterial({color:metal}))
 const root=new T.Group()
 root.add(group,base,cable)
 root.position.set(x,0,z)
 return {root,place(ground,altitude,dark,heading){
  const deck=ground+1.1+altitude
  base.position.y=ground-1.4
  group.position.y=deck
  sphere.rotation.y=-heading
  sphere.material.emissiveIntensity=.09+.72*dark
  group.userData.lamp.emissive.set(0xffbd61)
  group.userData.lamp.emissiveIntensity=.22+dark
  cable.position.y=ground+.6+altitude/2
  cable.scale.y=altitude+.5
  return deck
 }}
}

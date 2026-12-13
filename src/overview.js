import {Vector3} from 'three'

// Look along a diagonal. Equal east-west and north-south distances then
// have the same projected length, without changing the terrain or buildings.
export const home=()=>[0,0,0,-Math.PI/4,Math.PI/6,1]
export const homeSpan=aspect=>Math.max(3100,2360*aspect)

export function pose(camera,[x,y,z,a,e],width,height){
 Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
 const horizontal=3500*Math.cos(e)
 camera.position.set(x+horizontal*Math.sin(a),y+3500*Math.sin(e),z+horizontal*Math.cos(a))
 camera.lookAt(x,y,z)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}

// Measure each of the four edges independently in CSS pixels, in N/E/S/W order.
export function projectedSquare(camera,width,height,origin={x:0,z:0}){
 const corners=[[-1000,-1000],[1000,-1000],[1000,1000],[-1000,1000]].map(([x,z])=>{
  const p=new Vector3(origin.x+x,0,origin.z+z).project(camera)
  return [(p.x+1)*width/2,(1-p.y)*height/2]
 })
 const lengths=corners.map(([x,y],i)=>{
  const [u,v]=corners[(i+1)%4]
  return Math.hypot(u-x,v-y)
 })
 return {corners,lengths}
}

export function drawGrid(ctx,{corners}){
 const segment=(a,b,color,width)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 }
 const along=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 ctx.lineCap='round'
 for(let i=0;i<4;i++){
  const a=corners[i],b=corners[(i+1)%4]
  if(i<2)for(const t of [.25,.5,.75]){
   const start=along(a,b,t),end=along(corners[(i+3)%4],corners[i+2],t)
   segment(start,end,'#19373766',2.5)
   segment(start,end,'#ffffffc9',1)
  }
  segment(a,b,'#fff9ea',5)
  segment(a,b,i%2?'#b45928':'#116663',2.5)
 }
 for(const p of corners){
  ctx.fillStyle='#fff9ea';ctx.beginPath();ctx.arc(...p,4,0,2*Math.PI);ctx.fill()
  ctx.strokeStyle='#193737';ctx.lineWidth=1.5;ctx.stroke()
 }
}

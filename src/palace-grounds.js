import {precincts} from './palace-sites.js'

// Each patch is in the building's own coordinate system. Keep the original
// slopes outside its apron, including the hills of Changdeokgung's garden.
const patches={
 hall:[0,29,118,139],heungnye:[0,-41,116,92],gangnyeong:[29,4,182,148],
 injeong:[-8,34,111,146],seonjeong:[43,-21,112,120],donhwa:[37,-21,118,67],nakseon:[0,-13,112,78],
 myeongjeong:[0,57,98,163],tongmyeong:[40,39,117,117],
 junghwa:[47,-7,151,174],seokjo:[-13,42,83,111],sungjeong:[-8,-5,96,115]
}
const courts={hall:[104,36,92],injeong:[77,25,70],myeongjeong:[79,19,74],
 junghwa:[61,20,68],sungjeong:[69,20,49]}
const plots=precincts.map(site=>{
 const {id,x,z,angle,ground}=site,[u,v,w,d]=patches[id]
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 const cx=x+u*c-v*s,cz=z+u*s+v*c
 function distance(X,Z){
  const dx=X-cx,dz=Z-cz
  return Math.max(Math.abs(dx*c+dz*s)-w/2,Math.abs(dz*c-dx*s)-d/2)
 }
 return {id,x,z,a,ground,distance}
})
// Use world coordinates on both sides of 2 km tile boundaries.
function nearby(q){
 return plots.filter(p=>p.distance(q.x,q.z)<1450)
}
export function preparePalaces(q,d){
 const local=nearby(q)
 if(!local.length)return
 const last=d.terrain.length-1
 for(let j=0;j<=last;j++)for(let i=0;i<=last;i++){
  const x=q.x-1000+i*2000/last,z=q.z-1000+j*2000/last
  let best=36,value
  for(const p of local){
   const r=p.distance(x,z)
   if(r<best){best=r;value=p.ground}
  }
  if(best<36){
   const t=Math.max(0,(best-7)/29)
   d.terrain[j][i]=+(value+(d.terrain[j][i]-value)*t*t*(3-2*t)).toFixed(2)
  }
 }
 d.trees=d.trees.filter(([x,z])=>local.every(p=>p.distance(q.x+x,q.z+z)>2))
}
function draw(ctx,id){
 function rect(x,z,w,d,color){
  ctx.fillStyle=color;ctx.fillRect(x-w/2,z-d/2,w,d)
 }
 const sand='#d5c4a5',rim='#b5a48a',pale='#e1d6bc'
 const court=courts[id]
 if(court){
  const [w,b,f]=court
  rect(0,(f-b)/2,w,b+f,rim)
  // Stagger individual stone joints. Integer keys keep the pattern fixed
  // across texture resolutions and neighbouring cells.
  const tones=['#c6bdad','#cfc6b6','#c1bbac','#c9c2b2','#cdc4b2']
  for(let j=0;j<(b+f-2)/2;j++)for(let i=0;i<(w-2)/3;i++){
   const x=1-w/2+3*i+(j%2)*1.5
   if(x+3>w/2)continue
   rect(x+1.5,2-b+j*2,2.89,1.91,tones[(i*i+17*j+7*i*j)%5])
  }
  rect(0,f/2,9,f,'#9e9484')
  rect(0,f/2,8.3,f,pale)
  rect(0,f/2,4.4,f,'#b2a692')
  rect(0,f/2,3.7,f,'#eae0ca')
  for(let z=12;z<f;z+=3)rect(0,z,8.3,.13,rim)
  for(const sign of [-1,1])rect(sign*(w/2-4),(f-b)/2,2,f+b,'#ac9c84')
 }
 if(id==='heungnye'){
  rect(0,-41,109,86,sand)
  rect(0,-40,108,10,'#aea795')
  rect(0,-40,108,6,'#759994')
  rect(0,-42,8,85,pale)
 }
 if(id==='myeongjeong'){
  rect(0,104,79,56,sand);rect(0,103,80,9,rim);rect(0,103,80,6,'#7fa39c')
  rect(0,104,7,58,pale)
 }
 if(id==='seokjo'){
  rect(0,54,55,64,sand)
  for(const sign of [-1,1])for(const t of [-1,1]){
   const x=sign*14,z=55+t*16
   rect(x,z,21,24,'#779358');rect(x,z,18,21,'#a1b874')
  }
  for(const [r,color] of [[14,pale],[9,rim],[7,'#608f89']]){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,55,r,0,Math.PI*2);ctx.fill()
  }
 }
 if(['gangnyeong','seonjeong','tongmyeong','nakseon'].includes(id)){
  const [u,v,w,d]=patches[id]
  rect(u,v,w-9,d-8,sand)
  for(const sign of [-1,1]){
   rect(u+sign*w*.29,v,4,d-10,pale)
   rect(u,v+sign*d*.22,w-10,3,pale)
   rect(u+sign*w*.34,v-d*.34,w*.21,d*.12,'#93a86c')
  }
  rect(u,v,5,d-8,pale)
 }
}
export function palaceGround(ctx,q,cell){
 if(!q)return
 for(const p of nearby(q)){
  if(cell&&p.distance(q.x+cell.x+250,q.z+cell.z+250)>370)continue
  ctx.save()
  ctx.translate(p.x-q.x,p.z-q.z)
  ctx.rotate(p.a)
  draw(ctx,p.id)
  ctx.restore()
 }
}

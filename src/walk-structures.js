import walls from './walk-walls.json' with {type:'json'}
import {pavementHeight} from './metro-markings.js'

// Station, public width, span and bearing along the stream. Gwanggyo
// varies from 23.3 to 35.7 m. Represent it with one typical cross section.
// The deck clearance and parapet dimensions below are illustrative.
export const bridges=[
 [130,27.5,19.5,.06],[284,14.4,23.8,.05],[439,45.5,29.5,.07],
 [703,11.8,22,.27],[878,43.5,22.6,.03]
]

export function structures(course,q,d,batch){
 const cell=(x,z)=>x>=d.x&&x<d.x+500&&z>=d.z&&z<d.z+500
 const h=(x,z)=>pavementHeight(d,Math.max(d.x,Math.min(d.x+500,x)),Math.max(d.z,Math.min(d.z+500,z)))
 // A short prism follows the grade of its two endpoints. Its midpoint
 // selects one owner even when the end cap extends into another cell.
 function block(at,x,y,z,w,t,b,tint){
  const face=dy=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,c])=>at(x+w*a/2,y+dy,z+b*c/2))
  const low=face(-t/2),high=face(t/2)
  batch.add(high,tint);batch.add([...low].reverse(),tint,.65)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   batch.add([low[i],low[j],high[j],high[i]],tint,i%2?.88:1)
  }
 }
 for(const [,surveyed,line] of walls[course.id]||[]){
  const fort=course.id==='naksan',height=surveyed??(fort?3.8:2.25)
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz)
   const n=Math.ceil(len/2.6),w=len/n,c=dx/len,s=dz/len
   for(let j=0;j<n;j++){
    const u=x-q.x+(j+.5)*dx/n,v=z-q.z+(j+.5)*dz/n
    if(!cell(u,v))continue
    const at=(a,y,b)=>[u+c*a-s*b,h(u+a*c,v+a*s)+y,v+s*a+c*b]
    block(at,0,height/2-.15,0,w+.04,height+.3,.54,fort?0x988a78:j%2?0xb7a692:0xbcad98)
    block(at,0,height+.1,0,w+.05,.2,.79,fort?0xb9af9a:0x505963)
    if(fort)block(at,0,height+.39,0,w*.73,.4,.55,0xaaa18e)
    else block(at,0,.24,0,w+.03,.5,.63,0x8a8075)
   }
  }
 }
 if(course.id!=='cheonggye')return
 for(const [m,width,length,a] of bridges){
  const point=course.trail.sample(m)
  const x=point.x-q.x,z=point.z-q.z
  if(!cell(x,z))continue
  const c=Math.cos(a),s=Math.sin(a),ground=h(x,z)
  const at=(u,y,v)=>[x+c*u-s*v,ground+y,z+s*u+c*v]
  const stone=m===284||m===130
  // The route follows the north bank, close to the north abutment.
  const center=length/2-4.2
  block(at,0,4.31,center,width,.71,length,stone?0xb2a592:0xa59e91)
  for(const side of [-1,1]){
   const u=side*(width/2-.18)
   block(at,u,5.52,center,.3,.22,length,0xcfc3ac)
   const n=Math.ceil(length/1.7)
   for(let j=0;j<=n;j++)block(at,u,5,center+length*(j/n-.5),.24,1,.24,0xb0a58e)
   block(at,0,1,center+side*(length/2-.4),width,6,.8,0x857f73)
  }
  for(let u=-width/2+1;u<width/2;u+=2.6)block(at,u,3.86,center,.45,.34,length,0x857967)
 }
}

// Ground data includes the lines carried on the five decks. Drop their
// at-grade copies only, keeping riverside lanes running parallel to the path.
const cache=new WeakMap()
export function deckCrossing(course,x,z,heading,margin=0){
 if(course?.id!=='cheonggye')return false
 let frames=cache.get(course)
 if(!frames){
  frames=bridges.map(([at,width,length,a])=>({...course.trail.sample(at),width,length,c:Math.cos(a),s:Math.sin(a)}))
  cache.set(course,frames)
 }
 const dx=Math.cos(heading),dz=Math.sin(heading)
 return frames.some(p=>{
  const u=x-p.x,v=z-p.z
  if(Math.abs(dx*p.s-dz*p.c)<.76||Math.abs(u*p.c+v*p.s)>p.width/2+2)return false
  const along=-u*p.s+v*p.c
  return along>-4.2-margin&&along<p.length-4.2+margin
 })
}

export function bankRoads(q,d,roads,course){
 if(course?.id!=='cheonggye')return roads
 if(!bridges.some(([at])=>{
  const p=course.trail.sample(at)
  return Math.abs(p.x-q.x-d.x-250)<300&&Math.abs(p.z-q.z-d.z-250)<300
 }))return roads
 const out=[]
 for(const [line,w,...info] of roads){
  let run=[]
  const flush=()=>{if(run.length>1)out.push([run,w,...info]);run=[]}
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z
   if(!run.length)run.push([x,z])
   const angle=Math.atan2(dz,dx)
   if(Math.abs(Math.sin(angle))<.5){run.push(line[i]);continue}
   const n=Math.ceil(Math.hypot(dx,dz)/2)
   let cut=false
   for(let j=0;j<n;j++){
    const t=(j+.5)/n
    if(deckCrossing(course,q.x+x+dx*t,q.z+z+dz*t,angle,w/2+.5)){
     if(!cut)run.push([x+dx*j/n,z+dz*j/n])
     flush();cut=true
    }else if(cut){
     run.push([x+dx*j/n,z+dz*j/n]);cut=false
    }
   }
   if(!cut)run.push(line[i])
  }
  flush()
 }
 return out
}

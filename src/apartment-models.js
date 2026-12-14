import {daelimApartment,daelimNumbers} from './daelim.js'
import {inside as contains} from './geography.js'
// Render metadata is kept separate from the source survey. Atlas uses the
// original clips. Only the continuous map joins neighbouring tile fragments.
export function prepareApartments(d,continuous=false){
 for(const [i,a] of Object.entries(d.apartments||{})){
  const b=d.buildings[i]
  if(b[6])throw Error('Campus overlap '+a.id)
  const p=continuous&&a.outline?a.outline:b[0]
  d.buildings[i]=[p,a.f,b[2],a.h,'공동주택',a.label,null,a]
 }
}
const paints={
 slab:[0xeee4d4,0x9c7058,0xb2b8b9],tower:[0xe7e6df,0x547987,0xabb7b8],crown:[0xc4d4d9,0x3a6177,0x748e99]
}
export function apartmentModel(p,a,wall,cap,detail){
 if(daelimNumbers[a.id])return daelimApartment(p,a,wall,cap,detail)
 const {profile,x,z,y,base,h,f,radius,angle}=a
 const [clad,accent,roof]=paints[profile],slab=profile==='slab',crown=profile==='crown'
 const top=y+h,deck=top-(crown?5:slab?2.6:3.4)
 const pitch=(deck-y)/f
 const c=Math.cos(angle),s=Math.sin(angle)
 function prism(q,b,t,color,lid){
  for(let i=0;i<q.length;i++)wall(q[i],q[(i+1)%q.length],b,t,color)
  cap(q,t,lid)
 }
 // Fit the lift enclosure into the largest interior circle of the outline.
 // Only the atlas clip containing its centre gets the crown.
 const core=(w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c])
 const r=Math.min(crown?13:slab?5:7,radius*.83)
 if(!(a.fragment||a.outline)||contains([x,z],p)){
  if(crown){
   prism(core(r,r*.58),deck,top-2,accent,roof)
   prism(core(r*.66,r*.41),top-2,top,clad,roof)
  }else prism(core(r,r*.57),deck,top,clad,roof)
 }
 cap(p,deck,roof)
 const sign=Math.sign(p.reduce((sum,[u,v],i)=>{const [b,d]=p[(i+1)%p.length];return sum+u*d-v*b},0))
 const facets=[]
 for(let i=0;i<p.length;i++){
  const A=p[i],B=p[(i+1)%p.length],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)
  if(!l)continue
  wall(A,B,base,y+pitch*.82,accent)
  wall(A,B,y+pitch*.82,deck,clad,detail?f-1:0)
  if(!detail||l<3.2)continue
  const point=(u,r)=>[A[0]+(dx*u+sign*dz*r)/l,A[1]+(dz*u-sign*dx*r)/l]
  const end=slab&&Math.abs(dx*c+dz*s)<l*.52
  facets.push({point,l,end})
 }
 if(!detail)return
 // Keep a fixed detail budget even on a crenellated slab block. The shader
 // fills individual panes and handles occupancy at night.
 for(const [i,{point,l,end}] of facets.sort((a,b)=>b.l-a.l).slice(0,14).entries()){
  const w=Math.min(l*.3,crown?.48:end?2.3:1.1)
  function pier(u,v,d,color){
   const q=[point(u,.01),point(u,d),point(v,d),point(v,.01)]
   prism(q,y+.4,deck+.12,color,clad)
  }
  pier(.15,w+.15,.32,end||i%3===0?accent:clad)
  if(l>10)pier(l-w-.15,l-.15,.34,clad)
  if(end||i>=6)continue
  const a=point(.22,.02),b=point(l-.22,.02),u=point(.22,.56),v=point(l-.22,.56)
  for(let j=1;j<=f;j++){
   const t=y+j*pitch
   wall(u,v,t-.24,t,slab||j%5?clad:accent)
   cap([a,u,v,b],t,clad)
   wall(a,u,t-.24,t,clad);wall(v,b,t-.24,t,clad)
  }
  if(crown&&l>7)for(let k=3;k<l-1.3;k+=3.6)pier(k,k+.23,.65,accent)
 }
}

import {fits} from './geography.js'

// Plinth, classroom walls, lintels and roof deck. Shared wings use a
// separate finish when multiple schools have the same registered location.
const palettes=[
 [0xc18058,0xffe3b7,0xe9a43e,0x92b6a3],
 [0x837667,0xe0dbcb,0x358886,0x94a6a4],
 [0x804c40,0xb86c51,0xe6ceaa,0x899494],
 [0x926955,0xe4d4bc,0x51768b,0x8aa39a]
]
export function schoolWing(zone,args,slab,sides,rect){
 const {p,y}=zone
 const {school,height,f,detail=true,top,wings,a,box}=args
 const [foot,wall,accent,roof]=palettes[school]
 const h=y+height,base=y+Math.min(height*.09,.78)
 sides(p,y,base,foot)
 sides(p,base,h-.38,wall,f)
 slab(p,h-.38,h,accent,0xe4dfd1)
 if(!wings&&top){
  slab(top,h,h+.12,0x818582,roof)
  if(detail){
   const center=top.reduce(([u,v],[x,z])=>[u+x/top.length,v+z/top.length],[0,0])
   for(const [x,z] of [center,...top.map(([u,v])=>[(u+center[0])/2,(v+center[1])/2])]){
    if(!fits(top,x,z,7,4,a))continue
    slab(rect(x,z,7,4),h+.12,h+1.47,0xc0bcb0,0xe7e5d9)
    slab(rect(x,z,5.6,2.8),h+1.47,h+1.65,0x737e7c,0x687879)
    break
   }
  }
 }
 if(!detail||height<4)return
 // Tile cuts and internal grade seams are never classroom fronts. Work
 // in the wall's own frame so that L and U wings retain their real aspect.
 const faces=[]
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
  if((x===u&&Math.abs(x)===1000)||(z===v&&Math.abs(z)===1000))continue
  const length=Math.hypot(u-x,v-z)
  if(length<9||wings)continue
  const angle=Math.atan2(v-z,u-x),c=(u-x)/length,s=(v-z)/length
  const at=(t,offset,Y,w,b,d,tint)=>box(x+c*t-s*offset,Y,z+s*t+c*offset,w,b,d,tint,angle)
  const step=(h-.38-base)/f
  for(let k=1;k<f;k++)at(length/2,.12,base+k*step,length-.14,.18,.32,school===2?accent:0xf4edde)
  if(length<15)continue
  const bays=Math.max(2,Math.round(length/[7.5,8.8,10,9][school]))
  for(let k=1;k<bays;k++){
   const color=school===0?[0xd56b48,0xe7aa37,0x4d9d99][k%3]:accent
   if(school===0)at(length*k/bays,.14,base+step*.55,.75,step*.92,.36,color)
   else if(school===1)at(length*k/bays,.2,(h+base)/2,.33,h-base,.54,color)
   else at(length*k/bays,.12,(h+base)/2,.5,h-base,.3,foot)
  }
  faces.push({length,at})
 }
 const front=faces.sort((a,b)=>b.length-a.length)[0]
 if(!front||front.length<20)return
 const {length,at}=front,t=length/2,door=Math.min(3.5,(h-base)/f)
 at(t,.34,y+door/2,4.4,door,.22,0x405864)
 at(t,.95,y+door+.13,6.7,.26,2.2,accent)
 for(const sign of [-1,1])at(t+sign*2.74,1.62,y+door/2,.26,door,.28,0xe3dcce)
}

import {shell} from './tour-shell.js'

const stone=0xe4dfd3,ash=0xc5c6bf,slate=0x44505c,ink=0x283443
const blue=0x426e8d,teal=0x43858e,white=0xf6f1de
const accents=[0x73bbba,0xe4ba57,white,0xbd7656,white,0x90aacf]

// Saimdang-ro is local -Z, Seoun-ro is -X. Keep the small setback on
// the south elevation, and wrap the two-storey shop glazing around the corner.
export function leadersOne(kit,s){
 const {far,near,fine,solid,quad,box,flush}=shell(kit,s)
 const p=s.outline,roof=24.45
 solid(p,-s.depth,10.1,slate)
 solid(p,10.1,roof,stone,0x9b9e95)
 const core=s.height-roof-(near?.2:0)
 box(7,roof+core/2,6,10,core,6,ash)
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z)
  if(length<1)continue
  const dx=(u-x)/length,dz=(v-z)/length
  // Clockwise ring, distance along the wall and offset out from the face.
  const at=(a,y,r)=>[x+dx*a-dz*r,y,z+dz*a+dx*r]
  function panel(a,b,y,t,r,color,lit=false){
   quad(at(a,y,r),at(a,t,r),at(b,t,r),at(b,y,r),color,lit)
  }
  function ledge(y,h,d,c){
   box(...at(length/2,y,d/2-.04),length,h,d,c,false,Math.atan2(dz,dx))
  }
  ledge(24.99,1.2,.19,ash)
  if(far)continue
  const street=dx<-.99||dz>.99
  const n=Math.round(length/2.5)
  const step=(length-.8)/n
  ledge(5.02,.84,.39,ink)
  ledge(10.18,.76,.53,ink)
  ledge(25.7,.26,.45,ink)
  for(let j=0;j<n;j++){
   const a=.4+j*step,b=a+step,c=(a+b)/2
   const lit=(j+2*i)%4===1
   panel(a,b-.1,-.48,4.49,.06,j%3?teal:blue,lit)
   panel(a,b-.1,5.5,9.7,.06,blue,j%5===1)
   if(near){
    for(const y of [3.52,8.78])panel(a,b,y,y+.11,.1,ink)
    panel(c-.05,c+.05,.06,4.45,.12,slate)
   }
   // Tall single windows separated by limestone piers on levels 3 to 5.
   for(let k=0;k<3;k++){
    const y=10.91+4.38*k
    if(near)panel(c-.68,c+.68,y,y+3.35,.05,ink)
    panel(c-.55,c+.55,y+.13,y+3.23,.1,(j+k)%3?blue:0x56849b,(j+3*k+i)%5===0)
    if(fine){
     panel(c-.57,c+.57,y+.82,y+.92,.14,ink)
     panel(b-.03,b+.03,y-.2,y+3.99,.04,ash)
     box(...at(c,y,.13),1.48,.1,.29,ash,false,Math.atan2(dz,dx))
    }
   }
   // Alternating pale panels and screened vents above the roofline.
   panel(a,b-.03,23.83,25.49,.18,j%2?slate:stone)
   if(fine&&j%2)for(let k=0;k<4;k++)panel(a,b-.03,24+k*.32,24.08+k*.32,.21,0x808890)
   if(!street||!near||j%3!==1)continue
   for(const [k,y] of [5,10.17,14.63,19].entries()){
    const r=k<2?.56:.26
    panel(c-2.15,c+2.15,y-.23,y+.23,r,k<2?slate:0x64686a)
    const color=accents[(j+k)%accents.length]
    panel(c-1.98,c-1.48,y-.18,y+.18,r+.06,color,true)
    if(fine)for(let m=0;m<6;m++){
     const t=c-1.27+m*.52
     panel(t,t+.39,y-.12,y+.12,r+.06,white,true)
    }
   }
  }
  for(const y of [14.6,18.98,23.45])ledge(y,.24,.19,ash)
  if(near&&street){
   ledge(4.51,.16,1.04,ash)
   const mid=length/2,angle=Math.atan2(dz,dx)
   for(const a of [.22,length-.22])
    box(...at(a,2,.15),.37,6,.46,slate,false,angle)
   // Double doors, projecting transom and light strip on each street.
   panel(mid-2.4,mid+2.4,-.65,4.1,.22,ink)
   for(const side of [-1,1]){
    const c=mid+side*1.1
    panel(c-.98,c+.98,-.45,3.46,.28,blue,true)
    if(fine)panel(c-side*.74-.04,c-side*.74+.04,1.52,2.42,.36,stone)
   }
   box(...at(mid,3.93,.88),5.5,.29,1.8,slate,false,angle)
   panel(mid-2.6,mid+2.6,3.84,4.01,1.82,white,true)
  }
 }
 if(near){
  // Two parallel roof runs and a screened service core. Sizes are estimates.
  for(const x of [-8,-2]){
   box(x,24.95,-2,3.45,1,14,ash)
   for(let i=0;i<6;i++)box(x,25.51,-7.75+i*2.3,3.1,.12,2.02,slate)
  }
  for(let i=0;i<5;i++)box(7,25.3+i*.61,2.94,7,.28,.2,slate)
  box(7,s.height-.12,6,10.38,.24,6.38,slate)
 }
 flush()
}

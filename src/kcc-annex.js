import {shell,rect} from './tour-shell.js'

const wall=0x41444c,frame=0x252c34,silver=0x797f86,glass=0x507681
const lime=0xccce48,red=0x97334a,pale=0xe4dfca,stone=0xb5afa3

// Local -Z faces the yard. The office is north (-X) of the lime-coloured return.
export function kccAnnex(kit,s){
 const {solid,box,beam,quad,far,near,fine,flush}=shell(kit,s)
 const p=s.outline,h=s.height,r=s.rise
 const between=(i,j,t)=>p[i].map((v,k)=>v+(p[j][k]-v)*t)
 // Pull the office doorway and the north loggia back from the surveyed line.
 const a=between(5,6,.33),b=between(5,6,.52),u=between(6,7,.16),v=between(6,7,.81)
 const lower=[...p.slice(0,6),a,[a[0],-4.5],[b[0],-4.5],b,...p.slice(6)]
 const upper=[...p.slice(0,7),u,[-15.84,u[1]],[-15.84,v[1]],v,p[7]]
 solid(p,-s.depth,0,0x777776,stone)
 solid(lower,0,3.16,wall,wall)
 solid(p,3.16,4.76,wall,red)
 solid(upper,4.76,7.65,wall,wall)
 solid(p,7.65,h-.32,wall,0xaeb4b5)
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[j,k]=p[(i+1)%p.length]
  box((x+j)/2,h-.16,(z+k)/2,Math.hypot(j-x,k-z)+.26,.32,.32,frame,false,Math.atan2(k-z,j-x))
 }
 solid(rect(0,-3.54,4.19,6.85),-s.depth,.016,stone,stone)
 solid(rect(-8,-10.3,19.9,6.8),-s.depth,.025,stone,0xc5c0b4)
 solid(rect(9.92,-10.3,15.8,6.8),-s.depth,r,stone,0x81a852)
 // Use the outward normal of each surveyed edge for cladding and reveals.
 function side(i){
  const [x,z]=p[i],[j,k]=p[(i+1)%p.length]
  const len=Math.hypot(j-x,k-z),dx=(j-x)/len,dz=(k-z)/len
  const at=(t,y,d)=>[x+t*dx-dz*d,y,z+t*dz+dx*d]
  const panel=(l,w,y,t,d,c,lit=false)=>quad(at(l,y,d),at(l,t,d),at(l+w,t,d),at(l+w,y,d),c,lit)
  function strip(l,w,y,t,d,depth,c){
   box(...at(l+w/2,(y+t)/2,d),w,t-y,depth,c,false,Math.atan2(dz,dx))
  }
  function window(l,w,y,t,n,lit){
   panel(l,w,y,t,.065,frame)
   const step=(w-.09)/n
   for(let m=0;m<n;m++)panel(l+.09+m*step,step-.08,y+.09,t-.09,.1,glass,lit)
   if(!near)return
   strip(l-.06,w+.12,y-.07,y+.04,.15,.36,frame)
   for(const q of [l,l+w])strip(q-.045,.09,y,t,.14,.32,frame)
   if(fine)panel(l,w,y+(t-y)*.36,y+(t-y)*.36+.058,.15,frame)
  }
  return {len,panel,strip,window}
 }
 for(const i of [2,3,4]){
  const {len,panel,window}=side(i)
  panel(0,len,.01,h-.35,.035,lime)
  if(far)continue
  window(.18,len-.36,.15,3.12,Math.ceil(len/1.25),true)
  if(i===3)window(.08,len-.16,4.15,6.8,3,false)
  if(near)for(let t=.55;t<len;t+=.58)panel(t,.025,3.14,h-.36,.05,0x979a37)
 }
 if(far){flush();return}

 const office=side(5),yard=side(1),north=side(6)
 office.panel(4.2,11.6,3.19,8.99,.032,0x666e77)
 office.window(9.3,2.84,4.7,7.52,2,true)
 office.strip(4.94,3.7,3.08,3.2,.33,.76,frame)
 // A magenta accent above the portal follows the colour centre's sign.
 office.panel(5.17,3.21,3.45,3.55,.11,pale,true)
 quad([-9,3.61,-7.23],[-9.25,4.02,-7.23],[-8.75,4.02,-7.23],[-8.5,3.61,-7.23],0xe73577)
 for(const x of [a[0]-.02,b[0]+.02])
  quad([x,.02,-7.05],[x,3.16,-7.05],[x,3.16,-4.5],[x,.02,-4.5],red)
 box((a[0]+b[0])/2,1.51,-4.54,a[0]-b[0]-.18,2.94,.06,glass,true)
 north.window(1.64,8.58,.22,2.81,6,false)
 box(-15.9,6.2,(v[1]+u[1])/2,.08,2.87,v[1]-u[1],red)
 box(-15.98,6.12,-.45,.09,2.52,4.1,glass,true)
 if(near)for(let j=0;j<=9;j++)box(-17.71,5.22,u[1]+j,.05,.94,.05,frame)
 beam([-17.71,5.69,u[1]],[-17.71,5.69,v[1]],.065,frame)

 for(const [j,t] of [1.22,3.76,5.65,8.54,10.81,13.13].entries())
  yard.window(t,1.04,4.94,8.01,1,j%3!==1)
 for(const l of [1.16,4.68])yard.window(l,1.97,r+1,r+2.52,2,true)
 yard.strip(.48,7.68,r+2.75,r+2.87,.53,1.14,pale)
 yard.window(9.85,3.21,r+.02,r+2.78,3,true)
 yard.panel(11.91,1.06,r+.03,r+2.74,.18,lime)
 yard.strip(9.55,3.8,r+2.78,r+2.88,.65,1.39,frame)

 const rear=side(7),end=side(0)
 for(let j=0;j<8;j++)rear.window(2.3+j*4.13,1.93,6.21,7.61,2,j%3===1)
 for(let j=0;j<3;j++)end.window(1.52+j*4.11,2.2,5.02,7.52,2,j===2)
 if(near){
  // Paving, entry strip and a low open block wall along the raised lawn.
  box(-8.77,.052,-10.44,1.6,.042,6.49,0xc58769)
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)
   box(-11.11-j*1.66,.06,-8.05-k*1.96,.37,.028,.38,0x858687)
  box(13.2,r+.13,-8.5,4.36,.26,2.16,0xa27350)
  for(const [x,z,n,dx,dz] of [[2.15,-13.52,15,1,0],[11.4,-13.52,12,1,0],[2.15,-13.52,13,0,1]]){
   const len=n*.49
   for(let j=0;j<=3;j++)box(x+len*dx/2,r+.06+j*.326,z+len*dz/2,len*dx+.18,.12,len*dz+.18,pale)
   for(let j=0;j<=n;j++)box(x+j*.49*dx,r+.54,z+j*.49*dz,.145,1.04,.145,pale)
  }
  for(const i of [1,5,7]){
   const {len,panel}=side(i)
   for(let j=1;j<len;j+=.89)panel(j,.026,i===5?3.23:.04,h-.34,.052,0x343941)
  }
  for(const x of [-11,10]){
   box(x,9.14,2.5,4.2,.2,1.71,silver)
   if(fine)for(let j=0;j<3;j++){
    kit.oval(x-1.33+j*1.33,9.27,2.5,1.05,.08,1.05,frame,1,false,10)
   }
  }
 }
 flush()
}

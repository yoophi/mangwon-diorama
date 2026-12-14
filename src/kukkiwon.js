import {shell} from './tour-shell.js'

// The short end faces the forecourt (+X), the long entrance faces +Z.
// The 1970s hall has a raised blue central roof inside flared grey eaves.
const stone=0xe8deca,cream=0xfff4d9,granite=0x898e8c,frame=0x495358,
 glass=0x305962,red=0x914b39,blue=0x2478a5,ridge=0x57a8cd,tile=0x91a39d
const center=-2.2

function roof(k){
 const {far,near,fine,skin,beam,box,quad}=k
 // A common set of vertices along each hip closes the adjacent faces.
 const n=far?4:fine?32:near?20:12,m=far?2:fine?6:near?4:3
 function point(side,u,t){
  const a=33.8-t*5.5,b=23.5-t*5.5
  const y=12.65+2.62*t*t+Math.abs(u)**5*(1.67-.95*t)
  return [[a,y,center+b*u],[a*u,y,center+b],[-a,y,center+b*u],[a*u,y,center-b]][side]
 }
 for(let side=0;side<4;side++){
  const row=t=>Array.from({length:n+1},(_,i)=>point(side,2*i/n-1,t))
  skin(Array.from({length:m+1},(_,j)=>row(j/m)),tile,false)
  const lip=row(0),under=lip.map(([x,y,z])=>[x,y-.52,z])
  skin([lip,under],cream,false)
  skin([under,under.map(([x,y,z])=>[x*.84,12,center+(z-center)*.78])],stone,false)
  if(!far)skin([row(1),row(1).map(([x,,z])=>[x,14,z])],stone,false)
  if(!near)continue
  const count=(side%2?21:15)*(fine?4:1)
  for(let i=1;i<count;i++){
   const u=2*i/count-1
   const edge=v=>Array.from({length:m+1},(_,j)=>{
    const [x,y,z]=point(side,v,j/m)
    return [x,y+.055,z]
   })
   skin([edge(u-.002),edge(u+.002)],0x677f7c,false)
  }
  for(let i=0;i<m;i++)beam(point(side,1,i/m),point(side,1,(i+1)/m),.36,cream)
 }
 // Low gable, central roof monitor, and blue folded standing seams.
 function gable(w,d,h,peak,c){
  const profile=x=>[[x,h,center-d],[x,peak,center],[x,h,center+d]]
  skin([profile(-w),profile(w)],c,false)
  for(const x of [-w,w]){
   const [a,b,r]=profile(x)
   quad(a,b,r,[x,h-.95,center],c)
  }
  if(far)return
  box(0,peak-.095,center,w*2+.2,.19,.36,ridge)
  if(fine)for(let x=1-w;x<w;x+=1.45){
   const rib=x=>profile(x).map(([u,y,z])=>[u,Math.min(y+.035,17.5),z])
   skin([rib(x),rib(x+.075)],ridge,false)
  }
 }
 box(0,13.5,center,56.4,3.5,36,frame)
 gable(28.45,18.15,15.29,16.56,blue)
 box(0,16.14,center,28,1.34,10.6,glass,true)
 gable(14.5,5.75,16.82,17.5,0x2d87ba)
}

function facade(k,x,z,dx,dz,bays){
 const {box,near,fine,far}=k
 const width=Math.hypot(dx,dz),a=Math.atan2(dz,dx),pitch=width/bays
 // Inside is to the left of each outward normal (dz,-dx).
 function band(u,y,r,w,h,d,c,lit=false){
  box(x+(u*dx+r*dz)/width,y,z+(u*dz-r*dx)/width,w,h,d,c,lit,a)
 }
 if(far)return
 for(let i=0;i<=bays;i++)band(i*pitch,8.31,.17,.97,8.57,.76,stone)
 for(const y of [4.61,8.48,12.12])band(width/2,y,.08,width+.26,1.13,.49,stone)
 if(!near)return
 for(let i=0;i<bays;i++){
  const mid=(i+.5)*pitch
  for(const y of [6.54,10.36]){
   band(mid,y,.22,pitch-.95,.13,.17,frame)
   for(const sign of [-1,1])band(mid+sign*(pitch*.5-1),y,.19,.92,2.87,.29,red)
   for(let j=-2;j<=2;j+=fine?1:2)band(mid+j*(pitch-2.65)/5,y,.27,.092,2.82,.14,granite)
   if(fine){
    band(mid,y-1.37,.41,pitch-.69,.18,.38,cream)
    band(mid,y+1.28,.37,pitch-1,.09,.26,frame)
   }
  }
 }
}

// Raised characters on the forecourt canopy. Keep strokes in the batch
// instead of adding a texture or loading a Korean font.
function plaque({quad}){
 const navy=0x233748
 function line(a,b,c,d,color=navy,weight=.055){
  const r=weight/Math.hypot(c-a,d-b),du=(d-b)*r,dv=(a-c)*r
  const at=(u,v)=>[35.38,4.24+v,center-u]
  quad(at(a-du,b-dv),at(c-du,d-dv),at(c+du,d+dv),at(a+du,b+dv),color)
 }
 function circle(x,y,r,c,w){
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,b=a+Math.PI/8
   line(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,c,w)
  }
 }
 line(-7,.48,-6.2,.48);line(-6.24,.48,-6.24,.14)
 line(-7.14,.07,-6.04,.07);line(-6.59,.07,-6.59,-.17)
 line(-7,-.19,-6.17,-.19);line(-6.2,-.19,-6.2,-.52)
 line(-5,.37,-4.4,.37);line(-4.44,.37,-4.5,-.31);line(-4.1,.5,-4.1,-.5)
 circle(-2.6,.3,.21,navy,.046)
 line(-3,-.03,-2.26,-.03);line(-2.6,-.03,-2.6,-.25)
 line(-2.1,.5,-2.1,-.29);line(-2.36,-.18,-2.1,-.18)
 line(-2.85,-.23,-2.85,-.48);line(-2.85,-.46,-2,-.46)
 circle(0,0,.5,0x30699c,.11);circle(0,0,.2,0xab4833,.12)
 const glyphs={
  K:[[0,0,0,1],[0,.41,.7,1],[.23,.6,.7,0]],
  U:[[0,1,0,0],[0,0,.65,0],[.65,0,.65,1]],I:[[.3,0,.3,1]],
  W:[[0,1,.17,0],[.17,0,.4,.55],[.4,.55,.6,0],[.6,0,.77,1]],
  O:[[0,0,0,1],[0,1,.65,1],[.65,1,.65,0],[.65,0,0,0]],
  N:[[0,0,0,1],[0,1,.65,0],[.65,0,.65,1]]
 }
 ;[...'KUKKIWON'].forEach((letter,i)=>{
  const x=1.6+i*.76
  for(const [a,b,c,d] of glyphs[letter])line(x+a*.7,(b-.5)*.67,x+c*.7,(d-.5)*.67,navy,.05)
 })
}

function entry(k){
 const {box,near,fine,beam,quad}=k
 // Both entrances are inset from the surrounding streets.
 box(31.5,2.04,center,1,4.06,19,glass,true)
 box(33.05,4.13,center,4.4,.84,36,granite)
 box(35.26,4.25,center,.19,1.39,18,stone)
 box(0,2.24,21.14,16,4.19,.68,glass,true)
 box(0,4.4,21.75,18,.5,2.24,granite)
 if(!near)return
 for(let i=-4;i<=4;i++){
  box(32.04,2.05,center+i*2,.18,3.64,.17,frame)
  box(i*1.85,2.39,21.55,.14,3.54,.2,frame)
 }
 for(let i=0;i<5;i++)box(35.2+.48*i,-.46-i*.155,center,.53,2.7,12,0xbdb5a4)
 plaque(k)
 // The long entrance has a second shallow glazed lobby.
 for(let i=-4;i<=4;i++)box(i*1.83,2.43,21.65,.09,3.44,.1,cream)
 for(let j=0;j<3;j++)box(0,-.59-.16*j,21.85+.36*j,16,2.27,.4,granite)
 for(let i=-5;i<=5;i++){
  box(i*5,2.65,-22.52,3.45,1.66,.25,glass,true)
  box(i*5,3.57,-22.72,3.76,.19,.66,stone)
 }
 for(let i=-3;i<=3;i++)box(-31.27,2.8,center+i*5,.25,1.73,3.48,glass,true)
 for(const sign of [-1,1]){
  box(33.65,1,center+sign*13.05,2,5.9,.8,stone)
  box(36.09,-.26,center+sign*12,1.46,2.16,10.85,0x7a8858)
  for(let j=0;j<10;j++){
   const z=center+sign*(7.6+j)
   const x=36.1,y=6.5
   box(x,3.36,z,.081,6.48,.081,cream)
   const c=[blue,cream,red,0xf0c65d,0x2a8271][j%5]
   quad([x,y,z],[x,y-1.36,z],[x+.52,y-1.49,z+.35],[x+.52,y-.11,z+.35],c)
   quad([x+.52,y-.11,z+.35],[x+.52,y-1.49,z+.35],[x+1.18,y-1.6,z+.26],[x+1.18,y-.25,z+.26],j%3?cream:c)
  }
  for(let i=0;i<=8;i++)box(32+i*.69,1,center+sign*5.8,.12,2.1,.11,frame)
  beam([32,2.26,center+sign*5.8],[37.6,1.56,center+sign*5.8],.12,granite)
  for(let i=0;i<5;i++)box(sign*(10.5+3.9*i),2.15,21.54,1.88,2.3,1.18,glass,true)
  if(fine){
   for(let j=0;j<9;j++)box(33.8,3.64,center+sign*(.9+j*1.7),.36,.15,.54,0xffd38c,true)
   for(let i=0;i<8;i++)box(sign*(9+i*2.45),4.92,21.17,.1,1.45,.1,frame)
   box(sign*17.7,5.61,21.17,17.7,.16,.12,granite)
  }
 }
}

export function kukkiwonModel(kit,s){
 const k=shell(kit,s)
 k.solid(k.outline,-s.depth,4.16,0xaba599,stone)
 k.box(0,8.26,center,60.4,8.35,38.2,glass,true)
 facade(k,30.2,center-19.1,0,38.2,4)
 facade(k,30.2,center+19.1,-60.4,0,7)
 facade(k,-30.2,center+19.1,0,-38.2,4)
 facade(k,-30.2,center-19.1,60.4,0,7)
 roof(k)
 if(!k.far)entry(k)
 k.flush()
}

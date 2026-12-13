// Both the distance mesh and the city mesh call these builders. Only the
// latter needs windows, small details and planting. Coordinates in metres.
import {clipWing} from './campus-sites.js'
export const gateSupports=p=>[clipWing(p,([x,z])=>z-x-443),clipWing(p,([x,z])=>x-z+408)]
export const eccGarden=([x,z])=>56+(x+282)*.04-(z+570)*.062

function ecc({p,base,cap,sides,detail,box}){
 sides(p,base,eccGarden,0x527786,3)
 cap(p,eccGarden,0x91ae62)
 for(const [i,step] of [[1,-1],[3,1]]){
  const [x,z]=p[i],[u,v]=p[i+1],length=Math.hypot(u-x,v-z)
  const point=(t,d)=>[x+(u-x)*t+Math.abs(v-z)/length*d*step,z+(v-z)*t+Math.abs(u-x)/length*d*step]
  for(const [lo,hi,color] of [[1,2.5,0xdad2ae],[3,6,0x719453],[6.3,7,0xe9dfca],[8,11,0xaac76e]]){
   const strip=[point(.09,lo),point(.09,hi),point(.96,hi),point(.96,lo)]
   cap(strip,q=>eccGarden(q)+.12,color)
  }
  if(!detail)continue
  for(let j=0;j<=56;j++){
   const q=point(j/56,0),h=eccGarden(q)-base
   box(q[0],base+h/2,q[1],.48,h+.4,.48,0xe9dfca)
   if(j%3===0&&j>5&&j<53){
    const bed=point(j/56,4.5)
    box(bed[0],eccGarden(bed)+.4,bed[1],1.7,.68,1.9,0x618549)
   }
  }
 }
}
function gate({p,base,y,b,sides,cap,slab,detail}){
 const bridge=y+16
 for(const wing of gateSupports(p))sides(wing,base,bridge,0x466372,5)
 cap(p,bridge,0xe2dacb)
 sides(p,bridge,b-.7,0xb1c5c9,11)
 sides(p,b-.7,b,0xe1d8c4)
 cap(p,b,0x536571)
 if(detail)for(const wing of gateSupports(p)){
  // The sliced faces mark the two actual passage edges.
  for(let j=0;j<wing.length;j++){
   const a=wing[j],c=wing[(j+1)%wing.length]
   if(Math.abs(a[0]-a[1]-c[0]+c[1])>.001)continue
   slab([a,c,[c[0]+.28,c[1]-.28],[a[0]+.28,a[1]-.28]],bridge-.65,bridge,0xcbab79,0xebd8b7)
  }
 }
}
function underwood({rect,slab,gable,y,b,detail}){
 // A1009: two wings, three storeys and a 30/164-width central bay.
 const a=.25,cx=-887,cz=757
 const at=(u,v,w,d)=>rect(cx+u*Math.cos(a)-v*Math.sin(a),cz+v*Math.cos(a)+u*Math.sin(a),w,d,a)
 for(const i of [-1,1]){
  gable(at(i*15.3,0,21.5,14.8),b,4.2,0xae5744)
  if(detail){
   slab(at(i*21,7.5,3.7,1.5),y,b-.4,0xb9ad9d,0x797979,3)
   slab(at(i*21,7.5,4.1,1.9),b-.4,b,0xe6d9c3,0x756e64)
  }
 }
 slab(at(0,0,9.5,16.2),y,b+9.5,0xb4a89e,0x786e67,5)
 slab(at(4.8,-6,3.7,5),b,b+10.5,0x958b83,0x615c5a)
 if(detail){
  slab(at(0,0,10,16.6),b+9.5,b+9.95,0xe7d8bf,0x786e67)
  slab(at(0,8.3,3.5,.7),y,y+3.4,0x594639,0xd5c9ae)
  for(const i of [-1,1])slab(at(4.3*i,8.15,.65,.7),y,b+9.8,0xcfbfaa,0xe8d7bc)
 }
}
function korea({rect,slab,gable,y,b,detail}){
 // A-108: two transverse gables framing a through-height central tower.
 const a=-.833,x=-617.5,z=190.5
 const at=(u,v,w,d,ang=a)=>rect(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),w,d,ang)
 gable(at(0,0,52,13),b,5.6,0x52616a)
 for(const i of [-1,1]){
  gable(at(i*31,0,20.8,11.6,a+Math.PI/2),b,5.45,0x52616a)
  if(detail)for(const u of [-4.8,4.8])slab(at(i*31+u,10,.75,1.3),y,b+.6,0xbcb6a8,0xe5dcc7)
 }
 slab(at(0,0,11,16.8),y,b+9.6,0xb1a999,0x62696a,6)
 slab(at(0,0,11.7,17.4),b+9.6,b+10.1,0xd2cabc,0x6e736e)
 if(detail){
  for(const i of [-1,1])for(const j of [-1,1])slab(at(i*5.1,j*8,1.3,1.4),y,b+11,0xc2baac,0xe8d9bb)
  for(const u of [-3,0,3])slab(at(u,8.65,2.4,.8),y,y+3.9,0x554940,0xe1d5be)
  slab(at(0,9,10.8,2.5),y+3.9,y+4.4,0xe6dcca,0x827969)
 }
}
function portico({rect,slab,gable,base,y,b,detail}){
 const angle=-.347
 const at=(u,v,w,d)=>rect(-901+u*Math.cos(angle)-v*Math.sin(angle),-650+u*Math.sin(angle)+v*Math.cos(angle),w,d,angle)
 for(let i=-4;i<=4;i++){
  slab(at(i*3.5,0,1.2,1.2),base,b-.9,0xf2ead6,0xf6eddd)
  if(detail)slab(at(i*3.5,0,1.85,1.85),b-1.8,b-.9,0xfff8df,0xf6eddd)
 }
 slab(at(0,-1,32,7),b-.9,b,0xe0d6c0,0xe6dbc6)
 gable(rect(-901,-650,7,32,angle+Math.PI/2),b,3.7,0x797a70,0xe8dfcc)
 if(detail)for(let i=0;i<5;i++)slab(at(0,i*.6,32+i,3),base,y+.8-i*.18,0xc3b7a3,0xe0d7c6)
}
function hall({rect,slab,base,b,y}){
 slab(rect(-786,462,7.5,11,.15),base,b+3,0xa55540,0xbebcb1,4)
 slab(rect(-789,462,2.5,5,.15),y,y+3.3,0x654c3f,0xb9927c)
 slab(rect(-789,462,5.5,7,.15),y+3.3,y+3.7,0xe6d9c0,0x978e83)
}
const models={ecc,gate,underwood,korea,portico,hall}
export function campusModel(args){
 const {p,kind,top,wings,y,height,f,c,roof,a,wall,cap,detail=true}=args
 const b=y+height
 function sides(ring,low,high,color,n=0){
  for(let j=0;j<ring.length;j++)wall(ring[j],ring[(j+1)%ring.length],low,high,color,n)
 }
 function slab(ring,low,high,color,lid,n=0){
  sides(ring,low,high,color,n)
  cap(ring,high,lid,a)
 }
 function rect(x,z,w,d,angle=a){
  const u=Math.cos(angle),v=Math.sin(angle)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*u-j*d*v)/2,z+(i*w*v+j*d*u)/2])
 }
 function gable([A,B,C,D],low,rise,tint,end=c){
  const mid=(p,q)=>p.map((x,i)=>(x+q[i])/2)
  const L=mid(A,D),R=mid(B,C)
  const ridge=([x,z])=>((x===L[0]&&z===L[1])||(x===R[0]&&z===R[1]))?low+rise:low
  for(const half of [[A,B,R,L],[L,R,C,D]])cap(half,ridge,tint,a)
  for(const [u,v,w] of [[B,R,C],[D,L,A]]){
   wall(u,v,low,ridge,end);wall(v,w,low,ridge,end)
  }
 }
 if(kind!=='ecc'&&kind!=='gate'){
  for(const zone of wings||[args]){
   const h=zone.y+height
   sides(zone.p,zone.base,zone.y,0xb4a995)
   sides(zone.p,zone.y,h-.4,c,f)
   slab(zone.p,h-.4,h,0xe0d8c6,roof)
  }
 }
 if(kind)models[kind]({...args,b,slab,rect,gable,sides,detail})
 else if(top&&!wings&&detail){
  const high=args.facade===9
  slab(top,b,b+(high?2.2:1.2),high?0x608492:0x727e7d,high?0xd2d7cf:0x9daaa6)
 }
}

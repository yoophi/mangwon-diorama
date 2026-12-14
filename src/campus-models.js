// Both the distance mesh and the city mesh call these builders. Only the
// latter needs windows, small details and planting. Coordinates in metres.
import {schoolWing} from './school-models.js'
import {fits,inside} from './geography.js'
import {clipWing} from './campus-sites.js'
export const gateSupports=p=>[clipWing(p,([x,z])=>z-x-443),clipWing(p,([x,z])=>x-z+408)]
export const eccGarden=([x,z])=>56+(x+282)*.04-(z+570)*.062

// Rotate both the footprint and the offsets of the pieces on it.
function localFrame(rect,x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 return (u,v,w,d,angle=a)=>rect(x+u*c-v*s,z+u*s+v*c,w,d,angle)
}

// A low kerb and a recessed field within an already checked roof.
function deck(slab,at,x,z,w,d,y,color){
 slab(at(x,z,w,d),y,y+.36,0x948f82,0xe3ddcf)
 slab(at(x,z,w-.88,d-.88),y+.36,y+.41,0xa6a095,color)
}
function plantRoom(slab,at,x,z,w,d,y){
 slab(at(x,z,w,d),y,y+1.05,0x87908f,0xdeddd4)
 for(const i of [-1,1])slab(at(x+i*w*.23,z,w*.35,d*.7),y+1.05,y+1.18,0x87908a,0x536165)
}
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
  // Transverse paths split alternating bands of lawn and planting beds.
  for(let j=0;j<11;j++){
   const t=.12+j*.073
   for(const [start,end,color] of [[1,15,0xded5bf],[15,19,0x577b45]]){
    const dt=start===1 ? .005 : .052
    const bed=[point(t,start),point(t,end),point(t+dt,end),point(t+dt,start)]
    if(bed.every(v=>inside(v,p)))cap(bed,q=>eccGarden(q)+.21,color)
   }
  }
  for(let j=0;j<=56;j++){
   const q=point(j/56,0),h=eccGarden(q)-base
   box(q[0],base+h/2,q[1],.48,h+.4,.48,0xe9dfca)
   if(j%3===0&&j>5&&j<53){
    const bed=point(j/56,4.5)
    if(fits(p,...bed,1.7,1.9,0))box(bed[0],eccGarden(bed)+.4,bed[1],1.7,.68,1.9,0x618549)
   }
  }
 }
}
function gate({p,base,y,b,sides,cap,slab,detail,rect}){
 const bridge=y+16
 for(const wing of gateSupports(p))sides(wing,base,bridge,0x466372,5)
 cap(p,bridge,0xe2dacb)
 sides(p,bridge,b-.7,0xb1c5c9,11)
 sides(p,b-.7,b,0xe1d8c4)
 cap(p,b,0x626963)
 const a=-.84
 const at=localFrame(rect,-107,296,a)
 // The long garden is interrupted by a crossing over the entrance.
 deck(slab,at,-5,-5,87,17,b,0x49563e)
 for(const z of [-9,-1])slab(at(-18,z,57,5.7),b+.41,b+.57,0x575b4e,0x63834e)
 slab(at(-17,-5,60,2.1),b+.41,b+.49,0x99978a,0xb6ae97)
 slab(at(-7,-5,2,16),b+.57,b+.61,0x938e80,0xb0ab95)
 deck(slab,at,20,24,41,12,b,0xb9b3a6)
 deck(slab,at,11,36,15,12,b,0x878a80)
 if(detail){
  for(let i=0;i<4;i++)plantRoom(slab,at,16+6.3*i,-4,5.8,8,b+.41)
  for(let j=0;j<3;j++)plantRoom(slab,at,11,31+j*4,10,3.4,b+.41)
  slab(at(-51,-6,7,13),b,b+1.8,0x85837d,0xc5bfb0)
 }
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
 const at=localFrame(rect,cx,cz,a)
 for(const i of [-1,1]){
  gable(at(i*15.3,0,21.5,14.8),b,4.2,0x625c54)
  slab(at(i*15.3,0,21.5,.43),b+4.13,b+4.37,0x48443e,0x999284)
  if(detail){
   for(const j of [10,20])slab(at(i*j,-5.4,.9,1.35),b,b+2.3,0x8b8072,0x514b47)
   slab(at(i*21,7.5,3.7,1.5),y,b-.4,0xb9ad9d,0x797979,3)
   slab(at(i*21,7.5,4.1,1.9),b-.4,b,0xe6d9c3,0x756e64)
  }
 }
 slab(at(0,0,9.5,16.2),y,b+9.5,0xb4a89e,0x786e67,5)
 slab(at(4.8,-6,3.7,5),b,b+10.5,0x958b83,0x615c5a)
 if(detail){
  for(const i of [-1,1])slab(at(i*3,-1,2.4,6),b+9.95,b+10.12,0x545b5d,0x929b97)
  slab(at(0,0,10,16.6),b+9.5,b+9.95,0xe7d8bf,0x786e67)
  slab(at(0,8.3,3.5,.7),y,y+3.4,0x594639,0xd5c9ae)
  for(const i of [-1,1])slab(at(4.3*i,8.15,.65,.7),y,b+9.8,0xcfbfaa,0xe8d7bc)
 }
}
function korea({rect,slab,gable,y,b,detail}){
 // A-108: two transverse gables framing a through-height central tower.
 const a=-.833,x=-617.5,z=190.5
 const at=localFrame(rect,x,z,a)
 gable(at(0,0,51,12.9),b,5.6,0x434956)
 slab(at(0,0,51,.5),b+5.45,b+5.75,0x343942,0x737981)
 for(const i of [-1,1]){
  gable(at(i*29.9,0,21.4,11.9,a+Math.PI/2),b,5.45,0x3f4650)
  slab(at(i*29.9,0,.55,21.4),b+5.3,b+5.65,0x373943,0x818589)
  if(detail)for(const u of [-4.8,4.8])slab(at(i*29.9+u,10,.75,1.3),y,b+.6,0xbcb6a8,0xe5dcc7)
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
 const at=localFrame(rect,-901,-650,angle)
 // Two transverse end pavilions and a recessed service wing.
 for(const side of [-1,1]){
  deck(slab,at,side*37.5,-11.2,13,19,b,0xd5d3ca)
  deck(slab,at,side*22.5,-12,11,14,b,0xbfc2ba)
  if(detail)plantRoom(slab,at,side*22,-17,7,2.4,b+.41)
 }
 deck(slab,at,0,-9.3,28,8,b,0xc5c6be)
 slab(at(-1,-16.5,6.5,5.5),b,b+2.4,0xa6a49d,0xe1e0d6)
 for(let i=-4;i<=4;i++){
  slab(at(i*3.5,0,1.2,1.2),base,b-.9,0xf2ead6,0xf6eddd)
  if(detail)slab(at(i*3.5,0,1.85,1.85),b-1.8,b-.9,0xfff8df,0xf6eddd)
 }
 slab(at(0,-1,32,7),b-.9,b,0xe0d6c0,0xe6dbc6)
 gable(rect(-901,-650,7,32,angle+Math.PI/2),b,3.7,0x797a70,0xe8dfcc)
 if(detail)for(let i=0;i<5;i++)slab(at(0,i*.6,32+i,3),base,y+.8-i*.18,0xc3b7a3,0xe0d7c6)
}
function hall({rect,slab,base,b,y,detail}){
 const a=.15
 const at=localFrame(rect,-778,458,a)
 deck(slab,at,3,-5,14,59,b,0x918d80)
 deck(slab,at,-6,26,14,20,b,0x768783)
 if(detail){
  for(const z of [-24,12])plantRoom(slab,at,5,z,4.8,3.3,b+.41)
  for(let j=0;j<5;j++)slab(at(3,-17+6*j,12,.22),b+.41,b+.48,0x857f72,0xaaa799)
 }

 slab(rect(-786,462,7.5,11,.15),base,b+3,0xa55540,0xbebcb1,4)
 slab(rect(-789,462,2.5,5,.15),y,y+3.3,0x654c3f,0xb9927c)
 slab(rect(-789,462,5.5,7,.15),y+3.3,y+3.7,0xe6d9c0,0x978e83)
}
const colors={brick:0xb87558,blue:0x6595b2,jade:0x78a897,sand:0xc9ac8a,
 slate:0x707d86,zinc:0x9da7a6,silver:0xc5c9c7,chalk:0xe1e1d8}

function aerialRoof(zone,args,slab,sides,rect){
 const {lid,height,c,f,detail=true,cap}=args
 const {p,y}=zone,h=y+height,tint=colors[lid[0]]
 if(lid[2]==='ridge'&&!args.wings){
  const angle=lid[3],across=([x,z])=>z*Math.cos(angle)-x*Math.sin(angle)
  const v=p.map(across),max=Math.max(...v),min=Math.min(...v)
  const cut=q=>across(q)-(min+max)/2
  const rise=Math.min(2.4,(max-min)*.11,height*.25)
  const slope=q=>h-rise*Math.abs(cut(q))*2/(max-min)
  sides(p,y,h-rise,c,f)
  for(const sign of [-1,1]){
   const face=clipWing(p,q=>sign*cut(q))
   cap(face,slope,tint)
   for(let i=0;i<face.length;i++){
    const a=face[i],b=face[(i+1)%face.length]
    if(Math.abs(cut(a))+Math.abs(cut(b))>1e-6)args.wall(a,b,h-rise,slope,c)
   }
  }
  return
 }
 sides(p,y,h-.16,c,f)
 slab(p,h-.16,h,0xd6d5ca,tint)
 if(!detail||!lid[3]||lid[2]==='ridge')return
 const angle=lid[2]
 for(const [kind,x,z,w,d] of lid[3]){
  if(!fits(p,x,z,w,d,angle))continue
  const at=localFrame(rect,x,z,angle)
  if(kind==='room')slab(at(0,0,w,d),h,h+1.05,0xabaeaa,0xe3e1d7)
  else{
   const light=kind==='light'
   slab(at(0,0,w,d),h,h+.18,0x95a1a2,light?0xacced1:0x475e71)
   for(let i=-w/2+2.7;i<w/2-.1;i+=2.7)slab(at(i,0,.09,d),h+.18,h+.24,0xadb5b6,0xc8ceca)
  }
 }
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
   if(args.school!=null){
    schoolWing(zone,args,slab,sides,rect)
    continue
   }
   if(args.lid){
    aerialRoof(zone,args,slab,sides,rect)
    continue
   }
   sides(zone.p,zone.y,h-.4,c,f)
   slab(zone.p,h-.4,h,0xe0d8c6,roof)
  }
 }
 if(args.school!=null)return
 if(kind)models[kind]({...args,b,slab,rect,gable,sides,detail})
 else if(top&&!wings&&detail){
  const high=args.facade===9
  // Do not turn the entire 4 m inset into another storey. Place a small
  // roof service group only where the whole rectangle fits, even in L wings.
  const level=b+(high?1.35:.32)
  slab(top,b,level,high?0x608492:0x62696a,high?0xc1cece:0x9c9c92)
  const center=top.reduce(([x,z],[u,v])=>[x+u/top.length,z+v/top.length],[0,0])
  for(const [x,z] of [center,...top.map(([u,v])=>[(u+center[0])/2,(v+center[1])/2])]){
   if(!fits(top,x,z,6,3.8,a))continue
   slab(rect(x,z,6,3.8),level,level+.11,0x434c53,0x545f61)
   const at=localFrame(rect,x,z,a)
   plantRoom(slab,at,0,0,5.4,3.2,level+.11)
   break
  }
 }
}

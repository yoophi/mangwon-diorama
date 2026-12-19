import {shell,reduce} from './tour-shell.js'

// Facades follow the actual edges. Fins, horizontal spandrels and inset
// windows have separate depths so that oblique light picks out the bays.
function facade(k,p,b,t,floors,style){
 const {near,fine,glass,wall,trim,solid,quad,roof}=k
 const masonry=['hotel','stone','loft'].includes(style)
 const vertical=style==='fins'||style==='glazed'
 const podium=style==='shops'
 const n=Math.max(1,Math.min(fine?64:near?32:5,floors))
 const dy=(t-b)/n
 const sill=dy*(masonry?.35:vertical?.086:podium?.16:.23)
 const tint=style==='stone'?wall:style==='ribbon'?trim:vertical?0x577282:wall
 solid(p,b,t,glass,roof,true)
 const sign=Math.sign(p.reduce((sum,[x,z],i)=>{
  const [u,v]=p[(i+1)%p.length]
  return sum+x*v-u*z
 },0))
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z)
  if(len<.4)continue
  function at(f,y,d){
   return [x+(u-x)*f+sign*d*(v-z)/len,y,z+(v-z)*f-sign*d*(u-x)/len]
  }
  function panel(a,e,y,h,d,c){
   quad(at(a,y,d),at(a,h,d),at(e,h,d),at(e,y,d),c)
  }
  for(let j=0;j<n;j++){
   const y=b+j*dy
   panel(0,1,y,y+sill,.09,tint)
  }
  if(!near)continue
  const bays=Math.max(1,Math.min(fine?36:18,Math.round(len/(fine?(vertical?2.05:3.4):5.2))))
  const pier=Math.min(.35,(masonry?.8:vertical?.35:.24)*bays/len)
  const depth=vertical?.54:masonry?.33:.15
  let seed=Math.round(len*8191+x*433+z*127)
  for(let j=0;j<bays;j++){
   const a=j/bays,e=(j+pier)/bays
   panel(a,e,b,t,depth,j%4===0?trim:wall)
   if(fine&&depth>.2){
    for(const f of [a,e])quad(at(f,b,.05),at(f,t,.05),at(f,t,depth),at(f,b,depth),wall)
   }
   // A few opaque blinds break up the luminous glass at night.
   if(!podium)for(let row=0;row<n;row++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    if(seed>0x4fffffff)continue
    const y=b+dy*row
    panel(e,(j+1)/bays,y+sill,y+dy-.1,.045,seed&16?0x456072:0x637887)
   }
  }
  if(fine&&style==='loft')for(let j=4;j<n;j+=4){
   const y=b+j*dy
   panel(0,1,y,y+.42,.47,trim)
   quad(at(0,y,0),at(0,y,.47),at(1,y,.47),at(1,y,0),wall)
  }
 }
}

function entrance(k,p,h){
 const edges=p.map(([x,z],i)=>{
  const [u,v]=p[(i+1)%p.length]
  return {x:(x+u)/2,z:(z+v)/2,a:Math.atan2(v-z,u-x),span:Math.hypot(u-x,v-z)}
 })
 const {x,z,a,span}=edges.sort((a,b)=>b.span-a.span)[0]
 if(span<5)return
 const w=Math.min(16,span*.62),y=Math.min(4.8,h-.85)
 k.box(x,y,z,w,.38,3.4,k.trim,false,a)
 k.box(x,y/2,z,w*.67,y,.95,0x2d4b57,true,a)
 for(const side of [-1,1]){
  k.box(x+side*w*.41*Math.cos(a),y/2,z+side*w*.41*Math.sin(a),.52,y,1.6,k.wall,false,a)
 }
}

function podiumHeight(s){
 return s.base??Math.max(5.4,Math.min(10,s.height*.105))
}
function towerTop(h,base,style){
 return h-Math.min((h-base)*.12,style==='fins'?6.4:style==='hotel'?4.5:3.3)
}
function towerFloors(floors,base){
 return Math.max(1,floors-Math.round(base/4))
}
// Use the same dimensions for the glass lighting grid and the horizontal trim.
// Multi-tower models share the primary tower's pitch.
export function commercialGrid(s){
 const base=podiumHeight(s)
 return [base,(towerTop(s.height,base,s.profile)-base)/towerFloors(s.floors,base)]
}
function tower(k,t,base,multi){
 const {far,near,fine,wall,trim,roof,glass,solid,join,box,s}=k
 const h=t.height,style=s.profile
 const top=towerTop(h,base,style)
 const p=reduce(t.outline,far?(multi?8:12):near?(multi?26:fine?72:42):multi?12:22)
 if(far){
  solid(p,base,top,['loft','stone','hotel'].includes(style)?wall:glass,roof)
  solid(p,top,h,trim,roof)
  return
 }
 const facadeStyle=s.id==='biz-34026510'&&h<s.height?'hotel':style
 facade(k,p,base,top,towerFloors(t.floors,base),facadeStyle)
 const ledge=top+Math.min(.75,(h-top)*.3)
 solid(p,top,ledge,trim,roof)
 const [x,z,r]=t.plant
 const half=Math.min(9,r*.59)
 // Plant rooms stay inside the largest inscribed circle of their own roof.
 const ht=h-ledge
 const room=ht-(fine?Math.min(.21,ht*.2):0)
 box(x,ledge+room/2,z,half*2,room,half*1.5,style==='fins'?glass:wall,false)
 if(!near)return
 join(p,p,ledge,ledge+Math.min(.56,ht*.48),wall)
 if(fine){
  for(const j of [-1,0,1])box(x+j*half*.57,h-.38,z,half*.4,.76,half*1.55,trim)
  for(let j=1;j<=3;j++)box(x,ledge+ht*j/5,z,half*2.05,.14,half*1.54,roof)
 }
}

export function commercialModel(kit,s){
 const k=shell(kit,s)
 const {near,fine,far,trim,solid,wall,roof}=k
 const p=reduce(s.outline,far?12:near?(fine?68:35):21)
 const base=podiumHeight(s)
 if(far)solid(p,-s.depth,base,wall,roof)
 else{
  solid(p,-s.depth,.54,wall)
  facade(k,p,.54,base-.62,Math.round(base/4.3),'shops')
  solid(p,base-.62,base,trim,roof)
  if(near){
   entrance(k,p,base)
   if(s.towers)k.join(p,p,base,base+.68,wall)
   for(const [x,z,r] of s.plazas||[]){
    k.box(x,base+.14,z,r*1.64,.28,r*.95,0x849883)
    k.box(x,base+.64,z,r*.88,1.15,r*.57,trim)
    if(fine)for(let i=-2;i<=2;i++)k.box(x+i*r*.15,base+1.22,z,r*.095,.12,r*.48,0x4e636b)
   }
  }
 }
 for(const t of s.towers||[s])tower(k,t,base,s.towers?.length>1)
 k.flush()
}

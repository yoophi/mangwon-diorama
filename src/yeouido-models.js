import {shell,scale,rect,reduce} from './tour-shell.js'

// Inset around the centre of this wing, not the centre of the shared podium.
function bounds(p){
 const x=p.map(a=>a[0]),z=p.map(a=>a[1])
 const w=Math.max(...x)-Math.min(...x),d=Math.max(...z)-Math.min(...z)
 return {w,d,x:Math.min(...x)+w/2,z:Math.min(...z)+d/2}
}
function inset(p,k){
 const {x,z}=bounds(p)
 return scale(p,k,k,x*(1-k),z*(1-k))
}
function entrance(k,p,h){
 const {box,trim,glass,s}=k
 let span=0,edge
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z)
  if(len>span){span=len;edge=[(x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)]}
 }
 if(span<7)return
 const [x,z,a]=edge,w=Math.min(17,span*.6),y=Math.min(5,h*.8)
 box(x,y,z,w,.43,5.2,s.profile==='post'?0xb83f35:trim,false,a)
 box(x,y/2,z,w*.72,y,1.3,glass,true,a)
 for(const side of [-1,1])box(x+side*w*.43*Math.cos(a),y/2,z+side*w*.43*Math.sin(a),.5,y,2,trim,false,a)
}

// The stepped volumes use separate bays so the silhouette survives at city scale.
function special(k,p,b,h,n){
 const {s,solid,curtain,wall,trim,glass,roof,far,near,box}=k
 const {w,d,x,z}=bounds(p)
 function wing(dx,dz,u,v,top,style,c){
  const r=rect(x+dx*w,z+dz*d,u*w,v*d),t=top-3
  curtain(r,b,t,Math.round(n*top/h),style,c)
  solid(r,t,top,c,roof)
 }
 switch(s.profile){
  case 'bundle':
   wing(-.327,.03,.34,.9,h*.9,'panes',trim)
   wing(.01,-.065,.34,.87,h,'fins',wall)
   wing(.34,.07,.32,.85,h*.78,'grid',trim)
   if(near)for(const f of [.29,.56,.72])box(x,b+(h-b)*f,z,w*.91,2.6,d*.98,0x647781)
   break
  case 'acro':
   wing(-.26,-.13,.46,.65,h,'grid',wall)
   wing(.26,.01,.46,.93,h*.94,'fins',trim)
   break
  case 'tp':{
   const t=h-13
   curtain(p,b,t,n,'fins',wall)
   const rim=inset(p,.965)
   solid(rim,t,h-1.4,0x85b5c2,roof,true)
   solid(p,h-1.4,h-.14,trim)
   for(const [u,v] of p)box(u,(h+b)/2,v,2.1,h-b,2.1,trim)
   for(const side of [-1,1]){
    if(!far)box(x,(h+b)/2,z+side*d/2,w*.18,h-b,1.8,0x344f64)
   }
   if(near){
    for(let i=-4;i<=4;i++)box(x+i*w*.1,h-7,z,.55,12,d,trim)
    for(const side of [-1,1]){
     box(x+side*w/2,(h+b)/2,z,1.7,h-b,d*.1,trim)
     for(const f of [.32,.67])box(x+side*w/2,b+(t-b)*f,z,2,1.8,d,wall)
    }
   }
   break
  }
  case 'angsana':{
   const t=h-16
   curtain(p,b,t,n,'hotel',wall)
   // Stepped lantern, with projecting bronze sides.
   solid(inset(p,.91),t,h-7,glass,roof,true)
   solid(inset(p,.74),h-7,h,wall)
   if(!far)for(const [u,v] of p)box(u,(t+b-.12)/2,v,1.7,t-b-.12,1.7,trim)
   break
  }
  default:return false
 }
 return true
}

function tower(k,t,b){
 const {s,near,fine,far,wall,trim,roof,glass,solid,curtain,join,cap}=k
 const style=s.profile,h=t.height,n=Math.max(1,t.floors-Math.round(b/4))
 const p=reduce(t.outline,far?10:near?60:18)
 if(special(k,p,b,h,n))return
 const slab=style==='slab',housing=slab||['xi','trump','castle','loft'].includes(style)
 const bright=style==='bright',lantern=['crown','castle','trump','anchor'].includes(style)
 const vertical=bright||['fins','post','anchor'].includes(style)
 const grid=housing||['grid','hospital','stone','hotel'].includes(style)
 const top=h-Math.min((h-b)*.14,slab?2:lantern?7:bright?5:3.6)
 // Glazing, balcony rails and vertical piers follow all returns of the survey.
 if(far)solid(p,b,top,housing||style==='stone'?wall:glass,roof,!housing)
 else curtain(p,b,top,n,vertical?'fins':grid?'grid':'panes',wall)
 const scaleTop=lantern?(style==='castle'?.63:.8):slab?.74:.9
 const roofY=near?h-Math.min(1.5,(h-top)*.48):h
 const c=inset(p,scaleTop)
 if(lantern){
  const r=inset(p,.87)
  solid(r,top,roofY-1.5,style==='anchor'?trim:glass,roof,true)
  join(r,c,roofY-1.5,roofY,wall)
  cap(c,roofY,roof)
 }else{
  solid(p,top,top+.68,trim)
  solid(c,top+.68,roofY,wall,roof)
 }
 if(!near)return
 const [u,v,radius]=t.plant,centre=bounds(p)
 const x=u*scaleTop+centre.x*(1-scaleTop),z=v*scaleTop+centre.z*(1-scaleTop)
 const r=Math.min(10,radius*scaleTop)
 const deck=fine?h-.18:h
 k.box(x,(roofY+deck)/2,z,1.5*r,deck-roofY,.92*r,trim)
 if(fine){
  for(const side of [-1,1])k.box(x+side*.39*r,h-.32,z,.48*r,.64,.94*r,wall)
  join(c,c,roofY,roofY+.4,trim)
 }
 if(housing||bright){
  const step=(top-b)/n
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],l=Math.hypot(u-x,v-z)
   if(l<6)continue
   const a=Math.atan2(v-z,u-x),bays=Math.ceil(l/(slab?13:10))
   for(let j=0;j<bays;j++){
    const f=(j+.5)/bays
    k.box(x+(u-x)*f,(top+b-.14)/2,z+(v-z)*f,slab?1.9:1,top-b-.14,slab?1.7:1.1,
     style==='xi'?0x587580:bright?0xb59263:trim,false,a)
   }
   if(fine&&l>9)for(let j=1;j<n;j+=bright?4:1){
    k.box((x+u)/2,b+j*step+.28,(z+v)/2,l,.34,1.45,trim,false,a)
   }
  }
 }else if(style==='post'||style==='bands'||style==='hospital'||style==='stone'){
  const band=style==='post'?0x538698:style==='hospital'?0x477c85:style==='stone'?wall:trim
  for(let i=1;i<=2;i++){
   const y=b+(top-b)*i/3,q=inset(p,1.012)
   join(q,q,y,y+(style==='bands'?1.1:2),band)
  }
 }
}

export function yeouidoModel(kit,s){
 const k=shell(kit,s)
 const {outline:p,near,far,wall,roof,trim,solid,curtain}=k
 if(s.profile==='annex'){
  solid(p,-s.depth,s.height-.6,wall)
  solid(p,s.height-.6,s.height,trim,roof)
 }else{
  const b=s.base??(s.profile==='acro'?11:Math.min(10,s.height*.095))
  if(far)solid(p,-s.depth,b,wall)
  else{
   solid(p,-s.depth,.5,wall)
   curtain(p,.5,b-.55,Math.max(1,Math.round(b/4)),'grid')
   solid(p,b-.55,b,trim,roof)
  }
  if(near)entrance(k,p,b)
  for(const t of s.towers||[s])tower(k,t,b)
 }
 k.flush()
}

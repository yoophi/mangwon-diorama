const {sin,cos,PI}=Math
const pearl=0xe9e6dd,aluminium=0xbac7c9,glass=0x477586,slate=0x384752,bronze=0xb68c61

export function officeGrid(s){
 const base=s.kind==='samsung'?13:s.kind==='hotel'?8:4
 return [base,(s.height-base)/(s.floors?s.floors-2:3),s.kind==='samsung'?s.height*(s.id==='seochoB'?.72:.63):s.height]
}
function office({box,near,fine,level},s){
 const {w,d,height:h}=s
 const tower=s.kind==='samsung',high=s.id==='seochoC',hotel=s.kind==='hotel'
 const depth=high?67:d
 const [base,pitch,split]=officeGrid(s)
 const z=high?16:0
 box(0,base/2-5,0,w,base+10,d,hotel?pearl:slate)
 box(0,base,0,w+.7,.8,d+.7,aluminium)
 function block(x,y,z,b,t,depth,color){
  box(x,(t+y-.5)/2,z,b,t-y-.5,depth,color,true)
  box(x,t-(level===1?.42:.62),z,b+.45,.84,depth+.45,aluminium)
  if(level===1)return
  // The broad aluminium frames return around the corners of each glass volume.
  for(const i of [-1,1]){
   for(const edge of [-1,1])box(x+i*b*.5,(y+t)*.5,z+edge*(depth/2-.45),.8,t-y,1.5,pearl)
   box(x+i*b*.5,t-1,z,.82,2,depth,pearl)
   box(x,t-1,z+i*depth/2,b,2,.8,pearl)
  }
  if(!near)return
  for(let a=y+pitch;a<t-1;a+=pitch)box(x,a,z,b+.32,.32,depth+.32,hotel?pearl:0x7f9ca8)
  for(const side of [-1,1]){
   for(let a=-b/2+2;a<b/2;a+=fine?2.1:5.2)box(x+a,(y+t-.12)/2,z+side*depth/2,.2,t-y-.12,.34,aluminium)
   for(let a=-depth/2+2;a<depth/2;a+=fine?2.2:5.4)box(x+side*b/2,(y+t-.12)/2,z+a,.38,t-y-.12,.24,aluminium)
  }
 }
 if(tower){
  block(0,base,z,w*.96,split,depth*.96,0x578595)
  block(w*.055,split,z-depth*.04,w*.85,h,depth*.87,0x416e80)
  if(high)block(0,base,-35,w*.84,h*.38,34,0x698c98)
  if(near){
   box(w*.055,h-.18,z-depth*.04,w*.71,.12,depth*.73,0x899a9f)
   for(let i=-1;i<=1;i++)box(w*.055+i*w*.19,h-.07,z-depth*.08,w*.14,.14,depth*.25,aluminium)
  }
  if(level>1){
   for(const side of [-1,1]){
    box(w*side*.49,base*.5,0,1.1,base,d*.9,glass,true)
    box(w*.25,split/2+base/2,z+side*depth*.486,2,split-base,.9,pearl)
    box(w*.31,(h+split)/2,z-depth*.04+side*depth*.44,1.3,h-split,.9,pearl)
   }
   box(0,base+1,d/2,w*.66,.8,7,pearl)
  }
 }else{
  block(0,base,0,w*.94,h,hotel?d*.62:d*.9,hotel?0x947563:glass)
  if(hotel)for(const k of [-1,1])box(k*w*.39,h*.48,0,9,h*.94,d*.8,0xc2a285)
 }
}

function studio({box,beam,near,fine,level,skin},s){
 const {w,d,height:h}=s
 box(0,-4,0,w,10,d,slate)
 if(s.kind==='yg'){
  // Rounded aluminium shell and recessed glass bands around the glazed atrium.
  function profile(y,r,shift=0){
   const row=[],n=near?6:level===1?1:3
   for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
    const a=(i+j/n)*PI/2
    row.push([(i===0||i===3?1:-1)*(w/2-6)+r*cos(a)+shift,y,(i<2?1:-1)*(d/2-6)+r*sin(a)])
   }
   return row
  }
  skin([profile(1,4),profile(h-1,4)],0x314953,true,true)
  skin([profile(h-1,5),profile(h,4),profile(h,.1).map(([,y])=>[0,y,0])],aluminium)
  const levels=level===1?[0,3,6,9]:[0,1,2,3,4,5,6,7,8,9]
  for(const i of levels){
   const y=2+i*(h-3)/9
   const a=profile(y,5.5,i%2?.6:0)
   const b=a.map(([x,v,z])=>[x,v-(i===0?1:1.95+.95*sin(x*.12+i*.59)),z])
   skin([a,b],pearl)
   if(near)skin([a,profile(y+.18,3.9)],aluminium)
  }
  if(near)for(let j=-2;j<=2;j++)box(j*3,6,d/2-.35,2.85,10,2,glass,true)
  return
 }
 const isJyp=s.kind==='jyp'
 box(0,(h-.8)/2,0,w-1,h-.8,d-1,isJyp?0x476773:0x303c48,true)
 box(0,h-.65,0,w,1.3,d,pearl)
 if(level===1)return
 for(let i=1;i<s.floors;i++)box(0,i*h/s.floors,0,w,.85,d,isJyp?pearl:aluminium)
 for(const sign of [-1,1]){
  box(sign*(w/2-.85),h*.50,0,1.6,h*.97,d,slate)
  if(near)for(let i=0;i<5;i++){
   const z=(i-2)*d*.166
   if(isJyp)box(sign*w/2,h*.48,z,.8,h*.9,1.3,pearl)
   else beam([sign*w/2,1,z-2],[sign*w/2,h-2,z+2],.9,aluminium)
  }
 }
 if(!near)return
 if(isJyp){
  box(0,h-4,d/2,w*.92,6,.45,0x203545)
  const strokes=[[-6,0,-5,-1],[-5,-1,-3,-1],[-3,-1,-3,2],[-1.8,2,0,.1],[0,.1,1.8,2],[0,.1,0,-1.5],[3,-1.5,3,2],[3,2,5.7,2],[5.7,2,5.7,.3],[5.7,.3,3,.3]]
  for(const [x,y,u,v] of strokes)beam([x,h-4+y,d/2+.4],[u,h-4+v,d/2+.4],.47,0x50d1f0,true)
 }else for(const i of [-1,1])beam([i*w*.44,1,d/2],[-i*w*.44,h-1,d/2],1.35,aluminium)
 if(fine)for(let i=-3;i<=3;i++)box(i*2.1,h*.44,d/2,.14,h*.85,.25,aluminium)
}

function arena({box,oval,dome,skin,ring,beam,level,near,fine},s){
 const {w,d,height:h}=s,open=['tennis','velo'].includes(s.kind)
 const tennis=s.kind==='tennis',pool=s.kind==='swim'
 const ellipse=(r,y)=>ring(a=>[w*r*.5*cos(a),y,d*r*.5*sin(a)])
 if(open){
  // Open stands have a real aperture through which the playing surface is visible.
  oval(0,-4,0,w,10,d,0x827664)
  const r=tennis?.57:.72
  skin([ellipse(.96,1),ellipse(1,h),ellipse(r,2)],tennis?0x507c94:0xc08068)
  if(level>1){
   const n=near?10:4
   for(let i=0;i<n;i++){
    const a=r+(1-r)*i/n,b=2+(h-2)*i/n
    skin([ellipse(a,b),ellipse(a,b+(h-2)/n),ellipse(a+(1-r)/n,b+(h-2)/n)],i%3?0x829498:pearl)
   }
  }
  const l=tennis?23.77:78,b=tennis?10.97:40
  box(0,2.08,0,b+4,.14,l+4,tennis?0x4284ae:0x609967)
  if(near){
   for(const i of [-1,1]){
    box(0,2.19,i*l/2,b,.04,.16,pearl)
    box(i*b/2,2.19,0,.16,.04,l,pearl)
   }
   box(0,2.2,0,b,.08,.2,pearl)
   if(tennis)box(0,2.73,0,b+2,1,.13,slate)
   else skin([ellipse(.705,2.18),ellipse(.6,2.18)],0xd8b391)
  }
  return
 }
 const y=h*.59
 oval(0,y/2-4,0,w*.88,y+8,d*.88,glass,1.1,true)
 oval(0,y,0,w,1.7,d,pearl)
 dome(0,y,0,w,h-y,d,pool?0x8fbbca:s.id==='music'?0x929aa0:0xd4d8d4)
 if(level>1)oval(0,y*.6,0,w*.98,1.3,d*.98,aluminium)
 if(!near)return
 const n=fine?32:20
 for(let i=0;i<n;i++){
  const a=i*2*PI/n
  function p(t){return [w*.502*cos(a)*cos(t),y+.4+(h-y)*sin(t),d*.502*sin(a)*cos(t)]}
  beam([w*.44*cos(a),0,d*.44*sin(a)],p(0),.85,pearl)
  for(let j=0;j<6;j++)beam(p(j*PI/12),p((j+1)*PI/12),.42,pool?pearl:aluminium)
 }
 oval(0,h,0,w*.19,.9,d*.19,pool?glass:slate)
}

function arts({box,oval,skin,beam,near,level},s){
 const {w,d,height:h}=s
 if(s.kind==='olympic'){
  box(0,-3,0,w,17,d,0xb5ae9d)
  oval(0,9,-45,w,14,69,aluminium)
  box(0,34.25,16,57,64.5,33,glass,true)
  box(0,68,16,60,4,36,pearl)
  box(0,10,55,69,13,46,0xdac9b4)
  if(near)for(let x=-27;x<=27;x+=3)box(x,36,33,.9,63,1.2,pearl)
  return
 }
 const hull=s.kind==='hull',court=s.kind==='court',stage=s.kind==='stage'
 box(0,-3,0,w*.94,11,d*.92,0xb5aea0)
 box(0,h*.39,0,w*.91,h*.68,d*.92,glass,true)
 if(hull||court){
  const n=level===1?4:near?26:12
  function rail(i,k){
   const u=i/n-.5
   return [w*u,h*(.52+.48*cos(u*PI))+k*(hull?u*5:0),k*d*.5*(hull?1-u*u*2.4:1)]
  }
  const edge=k=>Array.from({length:n+1},(_,i)=>rail(i,k))
  for(const k of [-1,1])skin([edge(k),edge(k).map(([x,,z])=>[x,1,z])],hull?bronze:aluminium,false)
  skin([edge(-1),edge(1)],hull?0x8caa6d:0xc1d0ce,false)
  if(near)for(let i=1;i<n;i+=2)beam(rail(i,-1),rail(i,1),.55,hull?pearl:slate)
 }else{
  box(0,h*.7,0,w,1.4,d,pearl)
  box(-w*.07,h*.84,-d*.08,w*.72,h*.32,d*.69,stage?0xab725b:0xb5a890)
  if(stage)box(w*.23,h*.9,-d*.24,w*.39,h*.22,d*.44,slate)
  if(near)for(let i=-7;i<=7;i++)box(w*i/16,h*.48,d*.469,.5,h*.45,1.1,stage?bronze:aluminium)
 }
 if(level>1)box(0,4.4,d*.48,w*.6,.62,5.5,pearl)
}
export function cityModel(kit,s){
 if(['samsung','hotel','office'].includes(s.kind))office(kit,s)
 else if(['yg','old','jyp'].includes(s.kind))studio(kit,s)
 else if(['swim','hall','velo','tennis'].includes(s.kind))arena(kit,s)
 else arts(kit,s)
}

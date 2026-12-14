import {shell,rect} from './tour-shell.js'

const ivory=0xe6e0ce,steel=0x697d80,beamColor=0xb2c5be,glass=0x41616c,roof=0x929e9e

function stack({s,far,near,oval,box,skin}){
 const n=far?8:near?32:14,h=s.height
 const ring=(bottom,top,w,d,color,lit=false)=>oval(0,(bottom+top)/2,0,w,top-bottom,w,color,d/w,lit,n)
 ring(-s.depth,far?h:h-.3,8.55,6.15,ivory)
 if(far)return
 for(const [y,c] of [[12,0x4589af],[22,0x519492],[36,0x326292]]){
  const w=8.74-y*2.2/(h+s.depth)
  ring(y,y+3.1,w,w-.1,c)
 }
 ring(h-3,h-1.9,8.85,8.85,steel)
 ring(h-.4,h-.12,6.3,6.3,ivory)
 ring(h-.14,h,5.75,5.75,0x383d3f)
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2
  box(3.86*Math.cos(a),h-1.65,3.86*Math.sin(a),.44,.5,.44,0xf57252,true)
 }
 if(!near)return
 // Blue diagonal bands on the white shaft.
 for(let j=0;j<3;j++){
  const rows=[0,1.5].map(t=>Array.from({length:49},(_,i)=>{
   const a=i*Math.PI*2/48,y=41+j*6+Math.sin(a)*4+t,r=4.4-(y+s.depth)*1.2/(h+s.depth)
   return [r*Math.cos(a),y,r*Math.sin(a)]
  }))
  skin(rows,0x75b3cc,false)
 }
}

// The long, low river-facing halls sit in front of the steel superstructure.
function hall({s,box,solid,outline,far,near,fine,beam}){
 const east=s.profile==='east'
 solid(outline,-s.depth,18,ivory,0xc1bbac)
 const w=east?55:39,back=east?-21:-27
 box(0,24,back+11,w,12,22,0xa4aba6)
 box(0,33,back+11,w-7,6,14,steel)
 box(0,36.5,back+11,w+1,1,23,beamColor)
 const front=east?29:31.6
 box(0,16.75,front,w+2,1.6,1.45,ivory)
 if(far)return
 const count=east?8:6
 for(const side of [-1,1]){
  const z=back+11+side*11.17
  for(const y of [18.4,23.5,29.9,36.3])box(0,y,z,w+.6,.48,.62,beamColor)
  for(let i=0;i<=count;i++){
   const x=w*(i/count-.5)
   box(x,27.25,z,.46,18.45,.6,beamColor)
   if(i===count||!near)continue
   for(const y of [18.8,24,30.18]){
    beam([x,y,z],[x+w/count,y+5.74,z],.26,beamColor)
    if(fine)beam([x,y+5.74,z],[x+w/count,y,z],.23,beamColor)
   }
  }
 }
 for(const y of [5,12.4]){
  box(0,y,front-1.42,w,3.44,3.6,glass,true)
  if(near)for(let x=-w/2;x<=w/2;x+=2.7)box(x,y,front+.48,.23,3.7,.35,ivory)
 }
 for(const x of [-w/2,w/2])for(let i=0;i<4;i++){
  const z=back+i*7.3
  box(x,27.25,z,.52,18.42,.52,beamColor)
  if(near&&i<3)for(const y of [18.3,24.3,30.3]){
   box(x,y,z+3.65,.66,.48,7.3,beamColor)
   beam([x,y,z],[x,y+5.8,z+7.3],.38,beamColor)
   beam([x,y+5.8,z],[x,y,z+7.3],.38,beamColor)
  }
 }
 if(!near)return
 box(0,4.3,front+.77,14,.42,3.5,steel)
 box(0,2,front,9,4,1.22,glass,true)
 for(const x of [-6.5,6.5])box(x,1,front+2,.32,6.5,.32,steel)
 for(let i=0;i<8;i++){
  const x=w*(i/8-.44)
  box(x,18.32,13,1.9,.66,14,roof)
  box(x,18.73,13,1.4,.16,13.5,glass)
 }
 if(fine)for(const y of [18.62,19.2])box(0,y,front-1,w,.1,.1,steel)
 if(fine)for(let j=0;j<=16;j++)box(w*(j/16-.5),18.6,front-1,.1,1.2,.1,steel)
}

// Folded silver screen around a recessed glazed office, with paired flues.
function office({s,solid,box,oval,join,cap,far,near,fine,beam}){
 solid(s.outline,-s.depth,11.2,roof,ivory)
 const sections=[[11,68,37],[29,62,29],[51,74,39]]
 const rings=sections.map(([,w,d])=>rect(0,0,w,d))
 for(let i=0;i<2;i++)join(rings[i],rings[i+1],sections[i][0],sections[i+1][0],glass,!far)
 cap(rings[2],51,steel)
 box(0,30,17.1,44,10,5,steel)
 for(const x of [-19,19]){
  oval(x,59.32,0,11,far?17.36:16.84,11,steel,1,false,far?7:near?26:12)
  if(!far){
   oval(x,67.7,0,11.7,.34,11.7,ivory)
   oval(x,67.9,0,10,.2,10,0x384349)
   if(near)for(let i=0;i<16;i++){
    const a=Math.PI*i/8
    box(x+5.52*Math.cos(a),59.42,5.52*Math.sin(a),.28,16.7,.28,beamColor)
   }
  }
 }
 if(far)return
 for(let i=0;i<2;i++){
  const at=(r,t,side)=>{const [y,w,d]=sections[r]
   return side<2?[t*w,y,(side?1:-1)*d/2]:[(side===2?1:-1)*w/2,y,t*d]}
  for(let j=0;j<4;j++){
   const n=(j<2?2:1)*(near?14:5)
   for(let b=0;b<=n;b++){
    const t=b/n-.5
    beam(at(i,t,j),at(i+1,t,j),near?.88:1.35,ivory)
   }
  }
 }
 box(0,24.94,17.45,45,.44,5.5,ivory)
 for(const side of [-1,1]){
  box(0,6,side*18,61,4,2,glass,true)
  if(near)for(let x=-30;x<=30;x+=3)box(x,5,side*19,.65,10,.5,ivory)
 }
 box(0,29.7,19.64,42,7.36,.31,0x314a55,true)
 if(fine)for(let i=-10;i<=10;i++)box(i*2,29.7,19.9,.15,7.56,.4,steel)
}

function tank({s,oval,near,far,skin}){
 const n=far?10:near?36:16
 oval(0,(26.5-s.depth)/2,0,33,26.5+s.depth,33,ivory,1,false,n)
 oval(0,26.72,0,33.5,.56,33.5,0xd9dad5,1,false,n)
 if(!far)for(const [y,c] of [[10,0x7399ba],[12,0x699e92],[14,0xd1a952]]){
  const bands=[0,1.4].map(t=>Array.from({length:n+1},(_,i)=>{
   const a=i*2*Math.PI/n
   return [16.67*Math.cos(a),y+6*Math.sin(a)+t,16.67*Math.sin(a)]
  }))
  skin(bands,c,false,y===10)
 }
}

function annex({s,solid,outline,box,far,near}){
 const high=s.profile==='sports',h=s.height
 solid(outline,-s.depth,h,high?0xc2a88e:0xc8c6b8,high?0xb6b4a7:0x75938b)
 if(far)return
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length],a=Math.atan2(v-z,u-x)
  const w=Math.hypot(u-x,v-z)
  if(w<1.2)continue
  const count=near?Math.max(1,Math.floor(w/3.4)):1
  const floors=s.floors||2
  for(let j=0;j<count;j++){
   const t=(j+.5)/count
   for(let k=0;k<floors;k++)
    box(x+(u-x)*t,h*(k+.53)/floors,z+(v-z)*t,w/count*.83,h/floors*.48,.21,glass,true,a)
   if(high&&near)box(x+(u-x)*t,h/2,z+(v-z)*t,.44,h,.78,ivory,false,a)
  }
 }
}

export function danginModel(kit,s){
 const k=shell(kit,s)
 const draw={west:hall,east:hall,chimney:stack,flue:stack,office,tank}[s.profile]||annex
 draw(k)
 k.flush()
}

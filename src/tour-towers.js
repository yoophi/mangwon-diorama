import {rect,scale} from './tour-shell.js'

// Tower setbacks, rooftop spaces and facade rhythms are deliberately simplified.
// Keep the building register's elevation at the highest point of every profile.
const shaped=new Set(['ripple','undulate','saw','sail','facet'])
const podium=h=>Math.min(14,h*.17)
export function tourGrid({tour,height,floors}){
 const b=podium(height)
 if(shaped.has(tour))return [b,(height-b)/floors]
 if(['fins','grid','ribs','hotel','crown','media'].includes(tour)){
  const shoulder=height*(tour==='crown'?.87:tour==='hotel'?.91:.972)
  return [b,(shoulder-b)/(floors-2),shoulder]
 }
}
export function tower(k){
 const {s,far,near,fine,outline,wall,glass,trim,roof,box,beam,oval,solid,curtain,cap,join,ring}=k
 const {w,d,height:h,floors:n,tour:type}=s
 const key=s.id.slice(5),b=podium(h)
 function top(p,y,finish=wall){
  if(!near)return solid(p,y,h,finish,trim)
  const lip=Math.min(.42,(h-y)*.6)
  solid(p,y,h-lip,finish,trim)
  solid(scale(p,.934),h-lip,h,finish,roof)
 }
 function base(y=b){
  solid(outline,-s.depth,y,wall)
  if(!far)join(scale(outline,1.002),scale(outline,1.002),y*.26,y*.8,glass,true)
 }
 if(type==='cube'){
  // The four wings of Amorepacific wrap a real open atrium. Skip whole bays
  // at alternating heights to form the three elevated garden openings.
  base(h*.09)
  const slab=(p,a,t)=>curtain(p,h*a,h*t,Math.max(1,Math.round(n*(t-a))),'fins')
  for(const sign of [-1,1]){
   for(const j of [-1,1])slab(rect(sign*.35*w,j*.35*d,.29*w,.29*d),.09,1)
   const middle=rect(sign*.35*w,0,.29*w,.41*d)
   const level=sign>0?.63:.27
   slab(middle,.09,level);slab(middle,level+.18,1)
   const face=rect(0,sign*.35*d,.41*w,.29*d)
   if(sign>0){slab(face,.09,.45);slab(face,.63,1)}
   else slab(face,.09,1)
  }
  return
 }
 if(type==='sky'){
  base()
  const trunk=rect(-w*.05,0,w*.67,d*.64)
  curtain(trunk,b,h*.68,15,'panes')
  for(const [x,z] of [[-.35,.24],[.33,.22],[0,-.28]]){
   const profile=ring(a=>[w*(x+.092*Math.cos(a)),d*(z+.13*Math.sin(a))],far?6:near?18:9)
   solid(profile,b,h*.93,wall)
   if(near)for(let j=1;j<10;j++)join(scale(profile,1.001),scale(profile,1.001),h*j*.09,h*j*.09+.5,trim)
  }
  const deck=ring(a=>[w*.48*Math.cos(a),d*(.43*Math.sin(a)-.04*Math.cos(a*2))],far?8:near?24:12)
  curtain(deck,h*.86,h*.98,3)
  top(deck,h*.98)
  if(!far)for(const sign of [-1,1])beam([0,h*.68,0],[sign*w*.4,h*.86,0],1.5,trim)
  return
 }
 if(type==='stairs'){
  base()
  for(let i=0;i<5;i++){
   const x=(i-2)*.185*w,t=h*(1-.067*i)
   const plan=rect(x,0,.184*w,d*(i===4?.42:i===0?.72:.9))
   curtain(plan,b,t-1,Math.round(n*t/h),'panes')
   solid(plan,t-1,t,trim)
  }
  return
 }
 if(shaped.has(type)){
  base()
  const count=far?3:fine?n:near?Math.min(29,n):8
  function section(t){
   if(type==='facet'){
    const handed=key==='ifc2'?-1:1
    return [[-.46,-.27],[-.24+.19*t,-.48],[.46,-.4],[.42,.3-.38*t],[.17,.47],[-.46,.37]]
     .map(([x,z])=>[w*x*handed,d*z])
   }
   if(type==='sail')return rect(-w*.045*t,0,w*(.81+.16*t),d*(.73+.21*t))
   if(type==='saw')return scale(outline,.94-.045*t)
   const m=far?4:near?12:7,p=[]
   for(const f of [-1,1])for(let j=0;j<=m;j++){
    const u=f*(.5-j/m)
    const curve=type==='undulate'?Math.sin(9*u+8*t+f)*.1:Math.cos(u*9+f*.6)*.072
    p.push([u*w*.94,d*(.39*f+curve)])
   }
   return p
  }
  for(let i=0;i<count;i++){
   const a=i/count,u=(i+1)/count,y=b+(h-b)*a,t=b+(h-b)*u
   const p=section(a),q=section(u)
   if(far){join(p,q,y,t,glass,true);continue}
   const r=type==='saw'?scale(q,1.045):q
   join(p,r,y,t-(t-y)*.15,glass,true)
   join(r,q,t-(t-y)*.15,t,wall)
   if(near)for(let j=0;j<p.length;j+=2)beam([p[j][0],y,p[j][1]],[r[j][0],t-.3,r[j][1]],.22,trim)
  }
  cap(section(1),h,roof)
  if(type==='sail'&&!far)for(const f of [-1,1]){
   beam([-.34*w,b,f*.4*d],[-.51*w,h-1,f*.48*d],1.9,trim)
   beam([-.51*w,h-1,f*.48*d],[.43*w,h-1,f*.48*d],1.9,trim)
  }
  return
 }
 if(['twins','split','brickbridge','hotelpair'].includes(type)){
  const bridge=type==='brickbridge',hotel=type==='hotelpair'
  const low=hotel?h*.22:b
  base(low)
  for(const sign of [-1,1]){
   const posco=key==='posco',lg=key==='lg'
   const t=sign<0?h:posco?h*.79:hotel?146.8:type==='split'?h*.87:h
   const x=w*(hotel?(sign<0?-.375:.32):sign*(bridge?.3:lg?.335:.25))
   const z=type==='split'?sign*.095*d:hotel?-.015*d:0
   const a=w*(bridge?.34:lg?.265:hotel?.22:.415),v=d*(lg?.82:hotel?.48:type==='split'?.65:.84)
   const p=rect(x,z,a,v)
   curtain(p,low,t-.72,Math.ceil((t-low)*n/h),bridge||hotel?'grid':lg?'ribs':'panes')
   solid(p,t-.72,t-(near?.31:0),trim)
   if(near)box(x,t-.16,z,a*.64,.32,v*.45,wall)
   if(near)for(const f of [-1,1])box(x+f*(a/2-.58),(t+low)/2,z,1.26,t-low,v+.42,wall)
  }
  if(hotel)return
  if(bridge||key==='lg'){
   const t=bridge?.81:.17
   curtain(rect(0,0,w*(bridge?.28:.47),d*.48),h*t,h*(t+.093),2)
  }else if(!far)curtain(rect(0,0,w*.14,d*.45),low,h*.32,3)
  return
 }
 if(type==='mallTower'){
  const y=h*.39
  base(y)
  const p=rect(0,0,w*.69,d*.68)
  curtain(p,y,h-1,Math.round(n*.6),'hotel')
  solid(p,h-1,h,wall)
  if(!far){
   const panel=scale(outline,1.004)
   join(panel,panel,y*.51,y*.87,trim)
   if(near)for(let j=0;j<4;j++)join(panel,panel,y*(.18+j*.08),y*(.2+j*.08),wall)
  }
  return
 }
 const crown=type==='crown',hotel=type==='hotel',media=type==='media'
 const setback=hotel?.86:crown?.92:.982
 const p=scale(outline,setback)
 base()
 const shoulder=h*(crown?.87:hotel?.91:.972)
 curtain(p,b,shoulder,n-2,type)
 if(hotel||crown){
  const attic=scale(outline,crown?.73:.71)
  curtain(attic,shoulder,h-.55,Math.max(1,Math.round(n*.1)),type)
  if(key==='l7'&&!far){
   solid(attic,h-.55,h-.16,wall)
   box(0,h-.1,0,w*.46,.2,d*.31,0x53b0bf)
  }else top(attic,h-.55)
 }else top(p,shoulder)
 if(far)return
 if(type==='frame'||media||key==='kyobo'){
  // Attach signage and frames to a real edge, including clipped corners.
  let j=0,long=0
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],l=Math.hypot(u-x,v-z)
   if(l>long){long=l;j=i}
  }
  const [x,z]=p[j],[u,v]=p[(j+1)%p.length]
  const pt=(t,y)=>[x+(u-x)*t,y,z+(v-z)*t]
  if(type==='frame'){
   for(const f of [.03,.97])beam(pt(f,b),pt(f,h-1),1.82,trim)
   for(const y of [b,h-1])beam(pt(.03,y),pt(.97,y),1.82,trim)
  }else{
   const low=key==='kyobo'?.12:.32,t=key==='kyobo'?.235:.76
   const center=pt(.5,h*(low+t)/2)
   box(...center,long*(media?.81:.51),h*(t-low),1.45,media?0x4b7986:0xf9edcb,true,Math.atan2(v-z,u-x))
  }
 }
}

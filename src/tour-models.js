import {shell,rect,scale} from './tour-shell.js'
import {tower} from './tour-towers.js'
import {halls} from './tour-halls.js'

function vault(k){
 const {s,far,near,glass,wall,roof,trim,skin,beam,outline,curtain,box}=k
 const {w,d,height:h,tour:type}=s
 const park=type==='resort',tube=type==='cylinder',mall=type==='mall'
 const base=h*(park?.54:mall?.87:tube?.72:.6)
 curtain(outline,-s.depth,base,s.floors,park||mall?'grid':'panes')
 const n=far?6:near?24:12
 const at=(x,t)=>[w*x,base+(h-base-(near?.19:0))*Math.sin(Math.PI*t),d*(.5-t)*(mall?.38:.63)]
 skin([-.38,.38].map(x=>Array.from({length:n+1},(_,i)=>at(x,i/n))),tube?wall:glass,false,!tube)
 for(const x of [-.38,.38]){
  const arc=Array.from({length:n+1},(_,i)=>at(x,i/n))
  skin([arc,arc.map(([x,,z])=>[x,base-.1,z])],glass,false,true)
 }
 if(tube){
  box(-w*.16,h*(far?.804:.79),-d*.17,w*.44,h*(far?.392:.364),d*.43,wall)
  if(!far)box(-w*.16,h*.93,-d*.17,w*.39,h*.14,d*.38,roof)
 }
 if(park){
  // The hotel adjoins the indoor park on the same municipal footprint.
  curtain(rect(.19*w,-.358*d,.24*w,.14*d),base,s.hotelHeight-.84,27,'hotel')
  box(w*.19,s.hotelHeight-.5,-.358*d,w*.25,1,d*.15,trim)
 }
 if(!near)return
 for(let j=1;j<n;j++){
  const [x,y,z]=at(0,j/n)
  box(x,y-.06,z,w*.77,tube?.28:.5,.54,trim)
 }
 for(let i=0;i<=10;i++)for(let j=0;j<n;j++){
  const v=t=>{const a=at((i-5)*.076,t/n);a[1]-=.047;return a}
  beam(v(j),v(j+1),.46,wall)
 }
 if(type==='station')for(const f of [-1,1])
  box(0,base*.45,f*d*.49,w*.72,.8,d*.1,trim)
}

function retail(k){
 const {s,far,near,fine,outline,wall,glass,trim,box,solid,join,beam,curtain}=k
 const {w,d,height:h,tour:type}=s
 if(type==='crane'){
  const red=0xb94431
  solid(outline,-s.depth,h*.77,wall)
  for(const t of [.11,.43,.69]){
   const p=scale(outline,1.002)
   join(p,p,h*t,h*(t+.054),glass,true)
  }
  box(0,h*.78,0,w*.62,h*.04,d*.52,glass,true)
  for(const f of [-1,1]){
   box(0,h*.974,f*d*.29,w*.84,h*.052,2.1,red)
   for(const g of [-1,1]){
    box(g*w*.36,h*.87,f*d*.29,2.6,h*.26,2.6,red)
    if(!far)beam([g*w*.36,h*.95,f*d*.29],[g*w*.42,h*.77,f*d*.41],1.7,red)
   }
  }
  if(near)for(let i=-6;i<=6;i++)box(w*i*.047,h*.807,0,.56,.5,d*.52,trim)
  return
 }
 curtain(outline,-s.depth,h*.95,s.floors)
 solid(scale(outline,.89),h*.95,h,trim)
 if(far)return
 // Interlaced screen along the long outer walls of the Magok research centre.
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length],length=Math.hypot(x-u,z-v)
  if(length<15)continue
  const count=Math.ceil(length/(fine?6:near?12:24)),rows=fine?4:near?3:1
  const pt=(i,j)=>[(x+(u-x)*i/count)*1.014,h*(.17+.77*j/rows),(z+(v-z)*i/count)*1.014]
  for(let a=0;a<count;a++)for(let b=0;b<rows;b++){
   beam(pt(a,b),pt(a+1,b+1),.9,wall)
   beam(pt(a,b+1),pt(a+1,b),.9,wall)
  }
 }
}

function culture(k){
 const {s,outline,far,near,glass,trim,roof,wall,box,beam,join,solid,cap,curtain}=k
 const {tour:type,height:h,w,d}=s
 if(type==='arcade'||type==='theatre'){
  curtain(outline,-s.depth,h*.84,s.floors,'grid')
  solid(scale(outline,.97),h*.84,h*.9,trim)
  solid(scale(outline,.74),h*.9,h,wall)
  const face=s.id==='tour-sema'?-1:1,z=face*d*.46
  box(0,h*.405,z,w*.46,h*.81,d*.11,wall)
  const count=type==='arcade'?5:3
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*w*.41/count,a=Math.min(h*.17,w*.145/count)
   const front=face*(d*.515+.2)
   box(x,h*.3,front,2*a,h*.6,.41,glass,true)
   if(far)continue
   const point=j=>[x+a*Math.cos(Math.PI*j/8),h*.6+a*Math.sin(Math.PI*j/8),front]
   const arch=Array.from({length:9},(_,j)=>point(j))
   k.skin([arch,arch.map(([u,,v])=>[u,h*.6,v])],glass,false,true)
   for(let j=0;j<8;j++)beam(point(j),point(j+1),.45,trim)
   if(near)box(x,h*.31,front+face*.25,.27,h*.62,.32,trim)
  }
  box(0,h*.78,z,w*.5,h*.075,d*.19,trim)
  return
 }
 const gallery=type==='gallery'||type==='terrace'
 const concert=type==='concert'
 const base=gallery?.61:.52
 solid(outline,-s.depth,h*base,wall)
 if(!far)for(const f of [.18,.4]){
  const p=scale(outline,1.003)
  join(p,p,h*f,h*(f+.08),glass,true)
 }
 if(gallery){
  const p=scale(outline,.78,.78,0,-d*.039)
  curtain(p,h*base,h*.91,Math.max(1,s.floors-1))
  solid(p,h*.91,h,wall)
  if(near)for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
   if(Math.hypot(x-u,z-v)>6)beam([x,h-.35,z],[u,h-.35,v],.48,trim)
  }
  return
 }
 if(type==='river'){
  const p=k.ring(a=>[w*.489*Math.cos(a),d*.36*Math.sin(a)+d*.055*Math.sin(2*a)])
  curtain(p,base*h,h*.92,2)
  solid(p,h*.92,h,trim)
 }else if(concert){
  const p=k.ring(a=>[w*.4*Math.cos(a),d*.38*Math.sin(a)])
  solid(p,h*base,h*.82,wall)
  const q=scale(p,.68)
  join(p,q,h*.82,h,trim);cap(q,h,roof)
  if(near)for(const [x,z] of p)beam([x,h*.54,z],[x,h*.85,z],.75,trim)
 }else{
  const stage=rect(-w*.075,-d*.055,.49*w,.54*d)
  solid(stage,h*base,h,wall,roof)
  curtain(rect(w*.11,d*.27,w*.61,d*.27),h*.12,h*.74,2)
  box(w*.12,h*.27,d*.391,w*.65,.63,d*.16,trim)
 }
}
const builders={...halls,station:vault,resort:vault,mall:vault,cylinder:vault,crane:retail,lattice:retail,
 gallery:culture,terrace:culture,concert:culture,river:culture,play:culture,arcade:culture,theatre:culture}
export function tourModel(kit,s){
 const k=shell(kit,s)
 const build=builders[s.tour]||tower
 build(k)
 k.flush()
}

import {rect,scale} from './tour-shell.js'

const blue=0x38669e,white=0xf0eddf,glass=0x385066,trim=0xbfcad2
function roundHall(k){
 const {s,near,fine,far,skin,cap,ring,beam,solid,outline}=k
 const student=s.id==='large-34058482',r=s.d/2,n=far?12:fine?72:near?48:24
 const at=(a,u,y)=>[r*u*Math.cos(a),y,r*u*Math.sin(a)]
 const loop=(u,y)=>ring(a=>at(a,u,y),n)
 solid(outline,-s.depth,2.1,trim,white)
 skin([loop(.89,2.1),loop(.98,8)],glass,true,true)
 skin([loop(.98,8),loop(1,8.65),loop(.98,9.4)],white)
 if(student){
  // Light folded panels on the student hall, separated by a raised spine.
  const fold=ring((a,i)=>at(a,.62,i%2?10.8:12.1),n)
  skin([loop(.98,9.4),fold,loop(.11,15)],0xe0ddd1)
  cap(loop(.11,15).map(([x,,z])=>[x,z]),15,trim)
  if(near)for(let i=0;i<n;i+=2){
   const a=i*2*Math.PI/n
   beam(at(a,.98,9.42),fold[i],.26,white)
   beam(fold[i],at(a,.13,14.76),.26,white)
  }
 }else{
  skin([loop(.98,9.4),loop(.79,10.6)],white)
  skin([loop(.79,10.6),loop(.77,11.5)],glass)
  skin([loop(.77,11.5),loop(.54,13.8),loop(.18,14.84),loop(.053,15)],blue)
  cap(loop(.053,15).map(([x,,z])=>[x,z]),15,trim)
  if(near)for(let i=0;i<n;i+=2){
   const a=i*2*Math.PI/n
   beam(at(a,.77,11.53),at(a,.54,13.85),.19,0x88a6bf)
   beam(at(a,.54,13.85),at(a,.18,14.84),.19,0x88a6bf)
  }
 }
 if(far)return
 skin([loop(.94,4.65),loop(.954,5.16)],white)
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n
  beam(at(a,.9,2),at(a,.99,8.3),i%3===0?1.15:.53,white)
  if(near&&i%6===0){
   const [x,,z]=at(a,.94,4)
   k.box(x,4,z,r*.116,.36,r*.19,white,false,a)
  }
 }
}

function pool(k){
 const {s,far,near,fine,outline,solid,curtain,beam,join,cap}=k
 const first=s.id==='large-34058481',h=s.height,eave=first?8.1:12
 const plinth=first?2.45:3.5
 solid(outline,-s.depth,plinth,trim,white)
 curtain(outline,plinth,eave,2,'panes',first?white:0x8bbdb9)
 // Side wings remain below the long roof, which narrows towards both hips.
 const e=first?[[-65,-30],[-29,-39],[29,-39],[65,-30],[65,30],[29,39],[-29,39],[-65,30]]:
  [[-43,-6],[-30,-22],[-15,-23],[44,-23],[44,11],[14,11],[-22,11],[-29,8]]
 const ridge=scale(e,.49,.055,first?0:2,first?0:-6)
 join(e,e,eave,eave+.55,white)
 join(e,ridge,eave+.55,h-.42,blue)
 solid(ridge,h-.42,h,glass,trim)
 if(far)return
 for(let i=0;i<e.length;i++){
  const [x,z]=e[i],[u,v]=e[(i+1)%e.length],l=Math.hypot(x-u,z-v)
  const n=near?Math.ceil(l/(fine?3:6)):1
  for(let j=0;j<n;j++){
   function at(p,y){
    const [a,b]=p[i],[c,d]=p[(i+1)%p.length]
    return [a+(c-a)*j/n,y,b+(d-b)*j/n]
   }
   beam(at(e,eave+.58),at(ridge,h-.39),.18,j?0x698aac:trim)
  }
 }
 if(near&&first)for(const x of [-74,74]){
  solid(rect(x,0,10,18),eave,eave+1.3,white,trim)
  for(const z of [-6,-2,2,6])k.box(x,eave+1.42,z,7,.23,1.7,glass)
 }
}

function gym(k){
 const {outline,s,solid,curtain,skin,beam,near,fine}=k
 solid(outline,-s.depth,1.5,trim)
 curtain(outline,1.5,6,1,'ribs',white)
 const n=fine?20:near?12:6
 const arch=x=>Array.from({length:n+1},(_,i)=>[x,6+(near?3.935:4)*Math.sin(Math.PI*i/n),s.d*(i/n-.5)])
 skin([arch(-s.w/2),arch(s.w/2)],blue,false)
 for(const side of [-1,1]){
  const p=arch(side*s.w/2)
  skin([p,p.map(([x,,z])=>[x,6,z])],trim,false)
 }
 if(near)for(let i=-4;i<=4;i++){
  const p=arch(i*4.7)
  for(let j=0;j<n;j++)beam(p[j],p[j+1],.13,trim)
 }
}

function booth({s,outline,solid,near,box}){
 solid(outline,-s.depth,1.05,trim)
 solid(outline,1.05,2.9,glass,blue,true)
 solid(scale(outline,1.09),2.9,s.height,white,blue)
 if(near)for(const [x,z] of outline)box(x,2,z,.16,2,.16,white)
}

export const jamsilHalls={
 'large-34058480':roundHall,'large-34058482':roundHall,'large-34058481':pool,
 'jamsil-34108251':pool,'jamsil-34058484':gym,'jamsil-34058478':booth,'jamsil-34145173':booth
}

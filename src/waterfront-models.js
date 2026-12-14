import {floatingModel,addDiningDetail} from './dining-models.js'
import {path} from './path.js'
const ivory=0xf8f1d9,teal=0x24616c,glass=0x376472,wood=0xba8053,slate=0x405666,steel=0x9aadb5,red=0xce5236
const sides=[-1,1]

// Bow at +X. Join the waterline, flared sides and a closed walking deck.
export function hull({skin},x,y,z,length,beam,height,paint){
 const section=[[-.5,.32],[-.44,.48],[-.23,.5],[.22,.5],[.38,.36],[.48,.12],[.5,.01]]
 const rim=(side,h,k)=>section.map(([u,v])=>[x+length*u*k,y+h,z+beam*v*k*side])
 const ring=(h,k)=>rim(-1,h,k).concat(rim(1,h,k).reverse())
 skin([ring(-1.6,.89),ring(.55,.96)],red)
 skin([ring(.55,.96),ring(height,1)],paint)
 skin([rim(1,height,1),rim(-1,height,1)],wood,false)
}

function pavilion(k,x,y,z,w,d,h,trim){
 const {box,near,fine}=k
 box(x,y+h/2,z,w,h,d,glass,true)
 box(x,y+h,z,w+2,.65,d+2,trim)
 if(!near)return
 for(const sign of sides){
  for(let u=-w/2;u<=w/2;u+=fine?2.6:5)box(x+u,y+h/2,z+sign*d/2,.23,h,.34,ivory)
  for(let v=-d/2;v<=d/2;v+=fine?2.6:5)box(x+sign*w/2,y+h/2,z+v,.34,h,.23,ivory)
 }
}
function pier(k,s){
 const {box,beam,level,near,fine}=k
 const primary=s.id==='yeouidoPier',small=s.id==='jamsilPier'
 const w=primary?56:50,d=primary?32:27,trim=small?teal:primary?red:slate
 box(0,.4,0,w,2.8,d,slate)
 box(0,1.95,0,w+.6,.5,d+.6,wood)
 pavilion(k,0,2.2,1,w-9,d-9,4.5,ivory)
 pavilion(k,-4,7,2,w-22,d-13,small?2.7:4,trim)
 const end=small?67:primary?59:39
 for(const x of [-11,-8,-5])beam([x,1,d/2],[x,small?9:6,end],3,steel)
 if(level===1)return
 for(const x of [-21,21]){
  box(x,5.9,-d/2+1,.65,7.5,.65,trim)
  box(x,9.7,-d/2+1,1.4,.65,1.4,ivory,true)
 }
 for(let i=-3;i<=3;i++)box(i*5,6.9,-d/2+2,4.8,.4,4,i%2?ivory:trim)
 for(const x of [-12.6,-3.4])beam([x,3.6,d/2],[x,small?11.6:8.6,end],.32,teal)
 if(near)for(let i=-4;i<=4;i++){
  box(i*5,1,-d/2-.32,.9,2.7,1.1,0x263a42)
  if(fine)box(i*5,2.8,-d/2+.3,.1,1.2,.1,ivory)
 }
}
function shipPark(k){
 const {box,beam,level,near,fine,oval}=k
 // Static museum silhouette, public entrance pavilion and boardwalk.
 box(0,2,-41,73,8,27,0xb9b1a2)
 pavilion(k,3,6,-43,33,13,7,ivory)
 box(-8,11,-43,11,11,14,red)
 for(const x of [-4,-2,0,2,4])beam([x,5.2,-30],[x,1.6,3],2.05,wood)
 box(0,1,5,86,3.2,9,slate)
 hull(k,0,0,29,102,12,4.2,0x82949d)
 box(-5,6.2,29,55,4,9,0xadb9bb)
 box(12,10,29,14,5,10,steel)
 box(13,12.8,29,13,1.3,10.4,slate)
 box(-12,11,29,7,6,6,slate)
 box(4,17,29,.8,16,.8,steel)
 if(level===1)return
 for(const x of [-5,5])beam([x,7.2,-30],[x,3.6,3],.27,ivory)
 for(const x of [-28,27]){
  beam([x,2.5,6],[x,4.5,24],2,wood)
  for(const side of sides)beam([x+side,3.9,6],[x+side,5.9,24],.18,ivory)
 }
 box(12,13.7,29,15,.6,11,ivory)
 box(-12,14.2,29,7.1,.7,6.2,0x30373d)
 for(const sign of sides){
  beam([4,24,29],[4+sign*5,8,29],.35,ivory)
  beam([4,23,29],[sign*42,5,29],.11,steel)
 }
 box(5.9,23.2,29,3.8,2,.14,ivory)
 box(0,6.3,-32,68,.36,7,wood)
 for(const x of [-27,29])oval(x,6.8,-43,9,1.6,9,0x73a468)
 if(!near)return
 for(let i=-6;i<=6;i++){
  box(i*6,3.1,8.5,.18,1.3,.18,ivory)
  box(i*5,3.2,35,.75,.5,.18,slate)
  if(fine)box(i*2.5,8.3,-35.9,.24,4,.28,teal)
 }
 for(const z of [23.4,34.6]){
  beam([-39,5.2,z],[27,5.2,z],.14,ivory)
  for(let x=-39;x<28;x+=3)box(x,4.7,z,.12,1.1,.12,ivory)
 }
 for(const x of [-20,20])for(let i=0;i<8;i++)box(x,5.6-i*.45,-27+i,7,1,1.1,0xddd5c3)
}
function marina(k){
 const {box,beam,oval,level,near,skin}=k
 oval(0,.6,0,84,3,36,slate)
 for(let i=0;i<3;i++){
  oval(-i*4,5+i*6,0,76-i*9,6,31-i*4,glass,1,true)
  oval(-i*4,8+i*6,0,79-i*9,.8,33-i*4,ivory)
 }
 box(0,2,-30,122,1,3,wood)
 box(0,1.9,-23,4,1,16,wood)
 for(const x of [-58,-29,0,29,58])box(x,2,-49,2,1,39,wood)
 if(level===1)return
 for(let i=0;i<8;i++){
  const x=i*14-49,z=-42-14*(i%2)
  oval(x,1,z,5,2,16,ivory)
  beam([x,2,z],[x,15,z],.22,steel)
  if(i%3===0)skin([[[x,3,z],[x,3,z+6]],[[x,15,z],[x,14.8,z+.1]]],i?ivory:red,false)
 }
 if(near)for(let i=-5;i<=5;i++)beam([i*5,2,14],[i*4-7,20,9],.42,ivory)
}
function stage({oval,ring,skin,level,beam,box}){
 oval(0,1,0,52,2.8,40,slate)
 oval(0,2.6,0,48,.5,36,wood)
 const rib=t=>ring(a=>[22*Math.cos(t)*Math.cos(a/2),3+12*Math.cos(t)*Math.sin(a/2),15*Math.sin(t)],level===1?7:21)
 const n=level===1?4:12
 for(let i=0;i<n;i++){
  const u=i/n*1.75-1.47,v=(i+1)/n*1.75-1.47
  skin([rib(u),rib(v)],i%2?0x80c4c8:0x57a2b6,false,true)
  if(level>=2)rib(u).slice(1).forEach((p,j)=>beam(rib(u)[j],p,.25,ivory))
 }
 box(0,5,-9,21,6,1,slate)
}
function nodeul(k){
 const {box,level,near}=k
 box(0,-3,0,103,10,115,0xb29d88)
 box(1,2.1,-3,102,.4,102,0xa5b772)
 for(const [x,z,w,d,h] of [[-12,-28,48,33,14],[-11,38,59,21,11],[29,0,21,49,7]]){
  box(x,2+h/2,z,w,h,d,0xb36e4e)
  box(x,2+h,z,w+1,.7,d+1,ivory)
  box(x,5,z+d/2,w-4,5,.6,glass,true)
  if(near)for(let j=-w/2;j<w/2;j+=3)box(x+j,2+h/2,z+d/2,.53,h,1,wood)
 }
 if(level===1)return
 for(let i=0;i<9;i++)box(-40+i*2,2.5+i*.6,0,2.1,1.2+i*1.2,28,0xe1c49b)
 box(18,9,-32,31,.9,5,steel)
 for(const x of [14,30])box(x,5,-32,1,8,1,steel)
}
function wave(k){
 const {box,beam,level}=k
 box(0,1,0,54,3,26,slate)
 pavilion(k,0,2.5,0,47,21,6.5,ivory)
 pavilion(k,3,9,2,34,14,4.4,ivory)
 const n=level===1?9:k.near?48:22
 const y=x=>10.1+1.72*Math.sin(x/7)
 const edge=(z,h)=>Array.from({length:n+1},(_,i)=>{
  const x=49*(i/n-.5)
  return [x,y(x)+h,z]
 })
 k.skin([edge(-10,.86),edge(-13,.86),edge(-13,-.86),edge(-10,-.86)],ivory,false)
 if(level>1){
  k.skin([edge(-13.04,-.46),edge(-13.04,-.65)],0xffdea7,false,true)
  for(let i=-11;i<=11;i++)beam([i*2,2.6,-11],[i*2+1,y(i*2+1),-12],.25,ivory)
 }
}
function worm({level,near,fine,skin,ring,beam}){
 const line=path([[53,-84],[44,-32],[24,13],[6,49],[-12,67],[-32,72],[-49,61],[-56,30]])
 const n=level===1?11:fine?52:near?34:23,r=level===1?6:fine?16:near?12:10
 function profile(t){
  const [x,z,a]=line.at(t)
  return ring(b=>[x-8*Math.sin(a)*Math.sin(b),10+6*Math.cos(b)-t/40,z+8*Math.cos(a)*Math.sin(b)],r)
 }
 for(let i=0;i<n;i++){
  const a=profile(line.length*i/n),b=profile(line.length*(i+1)/n)
  skin([a,b],i%6<2?glass:0xc8d1bd,true,i%6<2)
  if(i%3===0)beam([a[0][0],-8,a[0][2]],a[0],2.3,steel)
  if(near)for(let j=0;j<r;j++)beam(a[j],a[(j+1)%r],.26,ivory)
 }
}
const builders={shipPark,marina,waterStage:stage,yeouidoPier:pier,yeouidoSouth:pier,jamsilPier:pier,nodeulHall:nodeul,waveArt:wave,worm}
export function waterfrontModel(k,s){
 if(s.floating)return floatingModel(k,s)
 builders[s.id](k,s)
 addDiningDetail(k,s)
}

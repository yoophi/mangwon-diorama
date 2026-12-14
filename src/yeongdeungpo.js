import {rect} from './tour-shell.js'

// Yeongdeungpo station. Local -Z faces the plaza on Gyeongin-ro.
// The low passenger deck is shared by the terminal and the department store.
export function stationHall(k){
 const {solid,box,skin,near,fine,far,outline,s}=k
 const ivory=0xe5ddca,glass=0x749daa,frame=0xaab7b7,ink=0x335485
 const front=[[-66.9,-74.3],[-1.8,-71.25],[-1.05,-74],[3.2,-77.1],[42.3,-76.37],
  [46.22,-73.23],[46.87,-70.75],[71.34,-71.06],[71.34,-28],[-66.9,-28]]
 const shop=rect(-7,-9,139,80)
 solid(outline,-s.depth,5.4,0x756e66)
 if(far)solid(outline,5.4,24,0xbababa,0x92999c)
 else{
  k.join(outline,outline,5.4,16.8,0xbbb9b1)
  k.join(outline,outline,16.8,20.2,glass,true)
  solid(outline,20.2,24,0xcacac2,0x92999c)
 }
 solid(shop,24,45.5,ivory,0xa5a7a0)
 solid(front,3.8,42.6,ivory,0xbcb5a9)
 solid(rect(-9,-5,113,53),45.5,52.4,0xcac6bb)
 solid(rect(-24,-5,54,33),52.4,s.height,0xe1ded5)
 if(far)return
 // Northern atrium and a second glazed vertical bay between the two entrances.
 for(const [x,z,w] of [[57,-71.5,25],[.9,-76.6,10]]){
  box(x,22.6,z,w,38,2.1,glass,true)
  if(near){
   for(let i=-w/2;i<=w/2;i+=2)box(x+i,22.6,z-1.1,.12,38,.23,frame)
   for(let i=0;i<13;i++)box(x,4+i*3.08,z-1.13,w,.12,.25,frame)
  }
 }
 // The projecting bands are interrupted by the square poster frame.
 for(let row=0;row<4;row++){
  const y=13.3+7.64*row
  for(const [x,z,w] of [[-36,-74.25,48],[30,-76.91,21]]){
   box(x,y,z,w,4.12,2.4,glass,true)
   box(x,y-2.15,z,w+.27,.27,2.72,frame)
   if(near)for(let i=-w/2;i<w/2;i+=3)box(x+i,y,z-1.24,.14,4.24,.18,frame)
  }
 }
 box(-34,24.5,-76,16.2,17.2,2.3,0x91897e)
 box(-34,24.5,-77.24,13,14,.23,0xf4ebd6)
 box(-34,24.5,-77.4,9,9,.14,0x477f98,false)
 for(let j=0;j<4;j++)box(-40+j*4,39.7,-73.85,2.7,1.43,.82,ink)
 for(const x of [-37,36]){
  const door=x<0?-75.9:-77.3
  box(x,4,door+2.75,21,8,5.5,0x284857,true)
  box(x,8.18,-78.3,22,.54,8.96,0x7298a6)
  if(!near)continue
  for(let j=-10;j<=10;j+=2.5){
   box(x+j,4.31,door-.1,.21,7.62,.33,frame)
   box(x+j,8.56,-78.3,.18,.29,9,ivory)
  }
  for(let j=0;j<8;j++)box(x,.93-j*.18,door-.55-j*.5,21,.28,.56,0xd8d2c2)
 }
 for(const sign of [-1,1])for(let j=0;j<5;j++)box(-7+sign*69.6,26.4+j*3.85,-10,.44,1.88,70,glass,true)
 for(let j=0;j<4;j++)box(-6,27.7+j*4.44,31.13,127,2,.48,glass,true)
 if(!near)return
 // Narrow reveals in the stone wall, and seams along the passenger deck.
 for(let j=0;j<5;j++){
  for(const x of [-9,-3,10,17]){
   const z=x>0?-76.9:-71.74
   box(x,8.7+j*6.8,z,.71,3.65,1.21,glass)
  }
 }
 for(const x of [-61,-51,-23,-14,23,48,63])box(x,5.7,x<0?-74.3:x>46?-71.3:-76.85,.69,4.7,1,glass)
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length]
  const n=Math.round(Math.hypot(x-a,z-b)/5)
  for(let j=0;j<n;j++)box(x+(a-x)*j/n,18.5,z+(b-z)*j/n,.5,3.6,.5,frame)
 }
 for(let j=0;j<7;j++){
  const x=-89+22*j
  const curve=u=>Array.from({length:9},(_,i)=>[x-9+2.25*i,24+2.75*Math.sin(i*Math.PI/8),u])
  skin([curve(41),curve(66)],0x7d98a2,false)
  for(const z of [41,66])skin([curve(z),curve(z).map(([x,,z])=>[x,24,z])],frame,false)
  if(fine)for(let z=42;z<=65;z+=4)skin([curve(z),curve(z+.28).map(([x,y,z])=>[x,y+.15,z])],ivory,false)
 }
 for(let i=0;i<9;i++)box(-48+i*6,56.8,-21.66,3,3.2,.4,frame)
 for(let i=0;i<5;i++)box(13+i*6,54.1,-12,3.8,3.4,18,frame)
 if(fine)for(let i=0;i<30;i++)box(-63+i*4.5,48.86,-31.65,1.12,4.8,.52,0x8d9491)
}

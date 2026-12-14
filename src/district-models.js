import {parkModel} from './district-parks.js'
import {palaceModel} from './palace-models.js'

// Metres in each site's rotated frame. Repeated strips and mullions share
// the existing daylight / lit landmark batches, including walk collisions.
const stone=0xddd5c4,white=0xe7e6df,steel=0x8696a0,glass=0x426477,sky=0x75a0ac,
 dark=0x364657,brick=0xa76146,wood=0x935641,copper=0x538780,gold=0xd1a45b
export function districtModel(kit,s){
 const {box,oval,beam,skin,near,fine,level}=kit,far=level===1
 // A skirt follows site relief. Upper volumes sit on a podium, so do not
 // extend them through lower glazed storeys.
 function base(x,z,w,d,h,c=stone,angle=0){
  box(x,h/2-10,z,w,h+20,d,c,false,angle)
  if(!far)box(x,h,z,w+.5,.75,d+.5,white,false,angle)
 }
 function block(x,z,w,d,from,to,c,angle=0,floors=0){
  const height=to-from
  box(x,(from+to)/2,z,w,height,d,far?c:glass,!far,angle)
  if(far)return
  const n=near?floors:Math.min(floors,3)
  for(let i=0;i<=n;i++)box(x,to-height*i/(n||1),z,w+1,i===0?1.3:Math.min(1.5,height/(n||1)*.33),d+1,c,false,angle)
  if(!near)return
  const cs=Math.cos(angle),sn=Math.sin(angle)
  for(const side of [-1,1])for(const end of [true,false]){
   const count=Math.ceil((end?d:w)/(fine?4:8))
   for(let j=0;j<count;j++){
    const a=j/count-.5,u=end?side*w/2:a*w*side,v=end?-a*d*side:side*d/2
    box(x+u*cs-v*sn,(from+to)/2,z+u*sn+v*cs,.78,height,.78,c,false,angle)
   }
  }
  box(x,to+.7,z,w*.55,1.25,d*.55,steel,false,angle)
 }
 function vault(x,y,z,w,d,r,c){
  const n=far?4:near?16:8
  const arch=u=>Array.from({length:n+1},(_,j)=>[u,y+r*Math.sin(j*Math.PI/n),z+d/2*Math.cos(j*Math.PI/n)])
  const a=arch(x-w/2),b=arch(x+w/2)
  skin([a,b],c,false)
  for(const edge of [a,b])skin([edge,edge.map(([u,,v])=>[u,y,v])],sky,false,true)
  if(near)for(let i=0;i<=w;i+=w/Math.ceil(w/(fine?7:14))){
   const rib=arch(x-w/2+i).map(([u,v,t])=>[u,v+.13,t])
   skin([rib,rib.map(([u,v,t])=>[u+.44,v,t])],white,false)
  }
 }
 function canopy(x,z,w,h,c){
  box(x,h,z,w,.72,6,c)
  if(near)for(let j=0;j<=w-2;j+=8)box(x-w/2+1+j,h/2-6,z+1,.5,h+12,.5,steel)
 }
 switch(s.id){
  case 'sinchang':
  case 'urim':{
   const urim=s.id==='urim',w=urim?91:113,c=urim?copper:brick
   vault(0,6,0,w,6,1.36,urim?0x8bbcab:0xe0bf95)
   for(const side of [-1,1]){
    box(0,5.9,side*3,w,.54,.45,c)
    box(side*w/2,6.4,0,.76,2.44,6.7,c)
    if(!far){
     box(side*(w/2+.41),6.5,0,.2,1.64,5.7,white,true)
     for(let j=-w/2;j<=w/2;j+=6){
      box(j,-1,side*2.87,.25,14,.25,steel)
      if(near){
       box(j+2.5,3.5,side*2.63,4.8,.45,1.4,Math.round(j)%4?c:gold)
       box(j,5.7,0,.4,.41,.4,white,true)
      }
     }
    }
   }
   break
  }
  case 'gilsang':palaceModel(kit,s);break
  case 'opera':{
   // Broad brim and a tapered crown, with radial battens.
   base(30,6,87,107,19,0xb68a76)
   oval(-10,-2,-5,104,38,104,brick)
   oval(-10,19,-5,109,6,109,glass,1,true)
   oval(-10,24,-5,122,4,122,0x5a554e,.84)
   oval(-10,37,-5,79,24,79,0x877568,.83)
   oval(-10,50,-5,67,2,67,0x544e4c)
   if(!far)for(let i=0;i<(near?36:12);i++){
    const t=i*2*Math.PI/(near?36:12),p=(r,y)=>[-10+r*Math.cos(t),y,-5+r*Math.sin(t)]
    beam(p(53,0),p(53,22),1.15,stone)
    if(near){beam(p(39.6,26),p(32.8,49),.75,stone);beam(p(60,22.4),p(51,26.1),.55,gold)}
   }
   if(near)for(let i=0;i<9;i++)box(-10,5-i*.55,-57-i,34,10,1.3,stone)
   break
  }
  case 'coex':
   base(20,18,301,168,20,steel);base(-135,-9,74,102,20,steel)
   block(19,16,296,163,20,32,white,0,2)
   block(13,99,294,13,2,29,sky,0,4)
   for(const x of [-100,0,100])vault(x,32,9,91,113,9,stone)
   if(!far){
    canopy(13,109,290,10,white)
    oval(104,19,-78,73,36,53,glass,1,true)
    for(const y of [8,22,36])oval(104,y,-78,75,1.8,55,steel)
    if(near)for(let j=-120;j<=147;j+=9)box(j,17,106,1.4,31,1.7,white)
   }
   break
  case 'rink':
   base(0,0,85,62,12,0x667e91)
   for(const x of [-42,42])oval(x,2,0,30,20,59,sky)
   vault(0,12,0,105,65,10,0xb8ccce)
   if(!far){
    block(0,30,69,7,2,10,steel,0,2);canopy(0,36,47,6,0x446b86)
    for(const t of [-1,1])box(0,11,t*32,108,1,1,white)
   }
   break
  case 'gimpo':
   base(8,8,570,16,12,steel);base(-51,21,89,31,14,stone)
   block(5,8,565,16,12,18,white,0,1)
   if(!far){
    canopy(8,-3,553,7,white)
    for(let i=-5;i<=5;i++){
     const x=i*48
     box(x,8,26,6,4,24,steel)
     box(x+5,8.12,41,17,4,5,sky,false,.32)
     if(near){box(x,8.2,29,6.2,1.8,16,glass,true);box(x,3.5,37,2.4,7,2.4,steel)}
    }
    if(near)for(let x=-240;x<=240;x+=32)box(x,19,7,22,1.2,8,sky)
   }
   break
  case 'shilla':
   base(4,8,108,70,16,0xc5a38b);base(-8,-43,16,44,9,brick)
   block(8,3,88,28,16,83,0xcc9575,0,18)
   for(const sign of [-1,1])box(8+sign*43,50,3,7,69,30,brick)
   box(8,85,3,75,5,24,0x9f674d)
   if(!far){
    canopy(14,-30,53,7,gold);box(10,11,44,67,7,4,glass,true)
    if(near)for(let j=-4;j<=4;j++)box(10+j*8,9,46,1.5,14,1.5,stone)
   }
   break
  case 'hyatt':
   base(-9,4,112,81,14,0xb4997c)
   block(-31,0,76,25,14,60,0x95725c,.49,13)
   block(31,12,94,29,14,60,0x95725c,-.19,13)
   box(-2,58,7,27,12,31,0x785039)
   if(!far){
    base(58,26,39,27,7,wood)
    oval(-31,14.6,31,35,.65,16,0x65b7c1)
    canopy(-12,-39,44,6,0x765443)
   }
   break
  case 'swiss':
   base(21,3,73,45,13,stone)
   base(-29,-2,62,17,13,stone,.77)
   block(-29,-2,62,17,13,54,0xe1cbb6,.77,11)
   block(24,1,63,21,13,54,stone,-.73,11)
   box(0,36,15,19,44,19,0xbe9980)
   if(!far){block(24,25,49,3,0,12,stone,0,2);canopy(24,29,32,7,copper)}
   break
  case 'garak':
   base(0,0,434,192,21,steel)
   for(let j=-2;j<=2;j++)vault(0,21,j*38,433,37,7,j%2?0xc8cec8:0x9eb7be)
   if(!far)for(const sign of [-1,1]){
    canopy(0,96*sign,431,9,0x517f86)
    box(0,16,96*sign,431,3,1,glass,true)
    if(near)for(let j=-204;j<=204;j+=12)box(j,5,96*sign,9,7,1,0x586c79)
   }
   break
  case 'herb':
   for(const sign of [-1,1]){
    base(0,sign*9,95,13,13,sign>0?brick:0xa98061)
    vault(0,13,sign*9,94,13,3,sign>0?0x9e6654:0x739a98)
    if(!far)for(const y of [6,10])box(0,y,sign*15.6,93,2,.45,glass,true)
    if(near)for(let x=-44;x<=44;x+=4)box(x,4,sign*16,3.9,.55,3,x%8?0xbf4b36:gold)
   }
   vault(0,8,0,96,6,1.6,0xc7b08a)
   break
  case 'fish':
   base(0,0,202,71,18,steel)
   block(0,1,204,71,18,29,white,0,3)
   vault(-5,29,0,193,73,7,0xc0ced1)
   if(!far){
    canopy(0,38,202,8,0x306486)
    for(const y of [5,13])box(0,y,35.6,198,3,.8,glass,true)
    if(near)for(let i=-96;i<=96;i+=6)beam([i,9,38],[i+5,28,37],.76,0x437492)
   }
   break
  case 'fabric':
   for(const sign of [-1,1]){
    base(1,30*sign,70,44,6,stone)
    block(1,30*sign,69,43,6,sign>0?27:31,sign>0?0xc4b99c:0xd1bc98,0,6)
    if(!far)canopy(0,sign*53,68,5,sign>0?0x855346:copper)
   }
   block(2,0,61,16,6,22,white,0,3)
   break
  case 'times':
   base(-79,19,112,120,36,0xbd9070);base(48,-16,169,61,30,0x998c79,-.46)
   block(-99,40,60,29,36,87,stone,0,14)
   block(-55,-10,38,33,36,69,steel,0,8)
   oval(101,8.83,-54,65,42,58,glass,1,true)
   if(!far){
    vault(-43,36,40,40,49,8,sky)
    for(const y of [10,21,30])oval(101,y,-54,66,1.7,59,stone)
    if(near){
     for(let i=0;i<16;i++)box(-125+i*6,21,79,3,30,2,i%3?stone:wood)
     for(let i=-6;i<7;i++)box(48+i*10+14,16,-16-i*5+28,7,19,2,i%2?copper:steel,false,-.46)
    }
   }
   break
  case 'eunpyeong':
   base(0,0,247,65,34,0xc5b696)
   block(-22,32,175,11,4,35,stone,0,4)
   box(61,38,0,91,13,55,0x949d9c)
   if(!far){
    oval(-88,18,23,52,36,41,glass,1,true)
    canopy(0,41,171,8,white)
    if(near)for(let j=0;j<26;j++)box(j*8-76,20,38,3,31,1.5,[stone,0xb39477,white,0xc79561][j%4])
   }
   break
  case 'stream':
   base(0,-2,41,32,48,0x878280)
   oval(-4,22.84,4,39,50,32,glass,1,true)
   box(3,52,-5,26,12,24,steel)
   if(!far){
    for(let y=6;y<=48;y+=6)oval(-4,y,4,40,1.3,33,white)
    if(near)for(let j=-7;j<=7;j++){
     const t=j*.21
     box(-4+19.6*Math.sin(t),25,4+16.2*Math.cos(t),.57,48,.54,j%3?stone:gold)
    }
   }
   break
  case 'outlet':
   base(2,-1,99,58,37,0xb39079)
   block(12,-6,60,41,37,88,steel,0,13)
   box(-14,64,-7,8,54,43,stone)
   if(!far){
    block(-13,27,65,8,4,37,white,0,6)
    if(near)for(let j=0;j<12;j++)box(j*8-42,22,-30.4,5,26,1,j%2?stone:copper)
    canopy(0,33,82,8,wood)
    for(const side of [-1,1])for(let j=-2;j<=2;j++)box(2+side*50,20,j*10,1.4,30,6,j%2?stone:0x986748)
   }
   break
  default:parkModel(kit,s.id)
 }
}

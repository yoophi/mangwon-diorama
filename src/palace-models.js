// Local +z faces the courtyard. All parts share the landmark's two materials.
const tile=0x35434e,ridge=0x858983,red=0x9c402c,green=0x387368,door=0x265449
const stone=0xc7bfb1,white=0xe0daca,ochre=0xd5a855

export function palaceModel(kit,s){
 const {box,beam,skin,oval,near,fine,level}=kit
 const far=level===1
 // Sweep the eave up at both corners and ease the slope under the ridge.
 function roof(x,y,z,w,d,h,color,major){
  const rows=(near?[0,.32,.68,1]:[0,1]).map(t=>{
   const a=(w-d*.84*t)/2,b=d*(1-t*.988)/2
   return [[-a,b],[0,b],[a,b],[a,0],[a,-b],[0,-b],[-a,-b],[-a,0]].map(([u,v])=>
    [x+u,y+h*(.59*t+.41*t*t+(u&&v?.23:0)*(1-t)),z+v])
  })
  skin(rows,color)
  if(far)return
  const edge=rows[0],top=rows.at(-1)
  skin([edge.map(([x,y,z])=>[x,y-.38,z]),edge],green)
  box(x,y+h,z,w-d*.81,.38,.46,ridge)
  if(!near)return
  box(x,y-.26,z,w-1.6,.48,d-1.5,red)
  for(const i of [0,2,4,6])for(let j=1;j<rows.length;j++)beam(rows[j-1][i],rows[j][i],.28,ridge)
  if(!fine||!major)return
  for(const i of [0,2])beam(top[i],[top[i][0]+(i?.48:-.48),y+h+.7,z],.44,ridge)
  for(const i of [0,1,4,5])for(let k=1;k<16;k++){
   const point=r=>r[i].map((v,j)=>v+(r[i+1][j]-v)*k/16)
   for(let j=1;j<rows.length;j++)beam(point(rows[j-1]),point(rows[j]),.1,0x54616a)
  }
 }
 // A recessed wall leaves room for freestanding columns. Gates remain open.
 function house(x,z,w,d,h=5,{base=1,double=false,open=false,blue=false,major=false}={}){
  if(!open)box(x,base-4,z,w+2,8,d+2,stone)
  for(let i=0;i<=(double?1:0);i++){
   const a=w*(i?.76:1),b=d*(i?.76:1),y=base+i*(h+.9),gate=open&&!i
   if(!gate)box(x,y+h/2,z,a-.9,h,b-1,door,true)
   else if(!near)for(const sign of [-1,1])box(x+sign*a*.42,y+h/2,z,a*.16,h,b,red)
   if(near){
    const n=major?5:3
    for(const sign of [-1,1]){
     for(let j=0;j<=n;j++){
      const u=x+a*(j/n-.5),v=z+sign*b/2
      box(u,y+h/2,v,.52,h+.3,.52,red)
      if(fine||major){
       box(u,y+.22,v,.82,.46,.82,white)
       box(u,y+h-.44,v,1.16,.52,1.16,green)
       if(!gate&&j<n){
        box(u+a/(2*n),y+h*.52,v-sign*.43,a/n-.94,h*.51,.18,0x74958a,true)
        if(fine)for(const k of [.32,.5,.68])box(u+k*a/n,y+h*.52,v-sign*.26,.11,h*.56,.14,door)
       }
      }
     }
    }
    box(x,y+h-.52,z,a+1,.48,b+1,red)
    box(x,y+h-.14,z,a+1.5,.21,b+1.5,ochre)
    if(major){
     box(x,y+h-.87,z+b/2+.49,3.4,1.16,.16,0x202829)
     for(let t=-1;t<=1;t++)box(x+t*.85,y+h-.87,z+b/2+.6,.39,.62,.08,ochre)
    }
   }
   roof(x,y+h+.28,z,a+4,b+4,(double&&!i?.17:.31)*(b+4),blue?0x286492:tile,major&&(!double||i===1))
  }
 }
 // A long gallery has a narrow ridge and open bays on the court side.
 function wing(x,z,len,vertical=false){
  const rect=(y,w,h,d,c)=>box(x,y,z,vertical?d:w,h,vertical?w:d,c)
  rect(.4,len,6.8,3.7,0xa67758)
  if(!near){rect(4.2,len+1,1.7,6,tile);return}
  const line=(a,y,b)=>vertical?[x+b,y,z+a]:[x+a,y,z+b]
  skin([[-3.4,0,3.4].map(b=>line(-len/2,5.8-Math.abs(b)*.51,b)),
         [-3.4,0,3.4].map(b=>line(len/2,5.8-Math.abs(b)*.51,b))],tile,false)
  for(const sign of [-1,1]){
   for(let j=0;j<=Math.ceil(len/4);j++){
    const [u,,v]=line(len*(j/Math.ceil(len/4)-.5),0,sign*2.16)
    box(u,2,v,.37,4.2,.37,red)
   }
   const [u,,v]=line(0,4,sign*2.6)
   box(u,3.88,v,vertical?.42:len,.56,vertical?len:.42,green)
  }
  rect(5.8,len+.5,.32,.46,ridge)
  rect(3.84,len,.54,5.7,tile)
  rect(.28,len,.64,5.2,stone)
 }
 function court(w,back,front,gate,tiers){
  const grand=tiers===2
  for(let i=0;i<tiers;i++){
   const a=(s.id==='hall'?60:grand?48:36)-i*6,b=(s.id==='hall'?44:grand?35:26)-i*5,y=(i+1)*1.55
   box(0,y-4,0,a,8,b,stone)
   if(!near)continue
   box(0,y,0,a+.6,.32,b+.6,white)
   for(let j=0;j<6;j++)box(0,y-1.84-j*.26,b/2+j*.48,9,4,.54,white)
   for(const sign of [-1,1]){
    box(sign*(a/4+2.5),y+1.15,b/2,a/2-5,.21,.24,white)
    box(sign*a/2,y+1.15,0,.21,.21,b,white)
    for(let j=0;j<=9;j++){
     box(sign*(5+(a/2-5)*j/9),y+.59,b/2,.29,1.32,.29,white)
     box(sign*a/2,y+.59,b*(j/9-.5),.29,1.32,.29,white)
    }
    if(!i)for(let j=b/2+6;j<front-6;j+=3.3)box(sign*7,.61,j,.64,1.45,.34,white)
   }
  }
  house(0,0,grand?29:23,grand?19:14,grand?6.35:6,{major:true,double:grand,base:tiers*1.55})
  if(!w)return
  for(const sign of [-1,1]){
   wing(sign*w/2,(front-back)/2,front+back,true)
   if(!far)wing(sign*(w+gate)/4,front,(w-gate)/2)
  }
  if(!far)wing(0,-back,w)
  house(0,front,gate,9,4.6,{open:true,base:0,double:s.id==='hall'})
 }
 switch(s.id){
  case 'gilsang':
   house(0,0,20,14,5.5,{major:true,base:1.5})
   house(-10,-16,10,6,3.5,{base:3})
   if(!far){
    for(let j=0;j<7;j++)box(0,.1-j*.27,8+j*.5,7,3,.6,stone)
    if(near)for(const sign of [-1,1]){
     box(8*sign,.8,10,1.1,3,1.1,stone)
     box(8*sign,2.5,10,.98,.86,.98,ochre,true)
     oval(8*sign,3.3,10,2,.85,2,tile,.12,false,4)
    }
   }
   break
  case 'hall':court(104,36,92,21,2);break
  case 'heungnye':
   house(0,0,22,10,5,{double:true,open:true,base:0,major:true})
   for(const side of [-1,1]){
    wing(55*side,-40,80,true);wing(33*side,0,44)
    if(near)box(side*5,.94,-40,.46,1.75,17,white)
   }
   box(0,.13,-40,10,.65,17,stone)
   break
  case 'gangnyeong':
   house(0,0,39,15,5,{major:true})
   house(0,-54,36,13);house(0,68,21,12)
   for(const sign of [-1,1]){
    house(sign*37,1,19,11);house(sign*32,67,20,10)
    if(!far){wing(sign*53,6,114,true);wing(sign*31,36,39);wing(sign*31,-28,39)}
   }
   if(!far){house(0,36,13,6,4,{open:true,base:0});house(91,-11,34,13);house(112,12,18,9)}
   break
  case 'injeong':
   court(77,25,70,18,2)
   if(!far){wing(-55,34,92,true);house(-55,85,16,10);wing(0,101,106)}
   break
  case 'seonjeong':
   house(0,0,17,12,5,{blue:true,major:true})
   house(49,-4,34,12);house(36,-52,36,14)
   for(const t of [15,77])wing(t,-28,94,true)
   if(!far){
    wing(47,-74,66);wing(47,-26,60);wing(48,20,65)
    house(76,-72,24,10);house(83,-21,16,9);house(86,27,16,8)
   }
   break
  case 'donhwa':
   house(0,0,24,10,5,{open:true,double:true,major:true,base:0})
   house(69,-14,24,9,4)
   if(!far){
    wing(11,-32,53,true);wing(28,-59,33)
    wing(70,13,33);wing(83,0,31,true)
   }
   break
  case 'nakseon':
   for(const x of [-30,0,30]){
    house(x,-5,21,9,4)
    if(!far){wing(x-13,5,32,true);wing(x,19,23)}
   }
   if(!far){wing(43,8,27,true);house(-40,-43,10,7,3)}

   break
  case 'myeongjeong':
   court(79,19,74,14,1)
   house(0,131,18,8,4.8,{open:true,double:true,major:true,base:0})
   if(!far){
    for(const sign of [-1,1]){
     wing(sign*40,104,60,true)
     box(sign*4,.73,103,.41,1.57,13,white)
    }
    box(0,.18,103,8,.54,13,stone)
    house(-24,-6,16,9)
   }
   break
  case 'tongmyeong':
   house(0,0,24,13,5,{major:true});house(30,0,17,10);house(82,5,28,12)
   house(18,61,19,12);house(47,54,20,11);house(49,93,13,8)
   break
  case 'junghwa':
   court(0,0,67,0,1)
   house(0,68,17,8,4.8,{open:true,base:0})
   house(-12,-54,37,10);house(17,-39,23,8);house(89,-36,26,13)
   house(162,53,16,8,5,{open:true,base:-6,major:true})
   if(!far){
    house(53,-27,15,10);house(70,-88,20,11);house(44,-7,15,9)
    wing(86,-6,59);wing(115,-42,70,true);wing(42,-80,25,true)
    wing(34,66,32)
    house(-51,92,13,7,4,{base:-1});house(-80,75,11,7,4)
    house(159,6,11,7,4,{base:-5})
   }
   break
  case 'sungjeong':
   court(69,20,49,15,1)
   house(0,-40,16,9);house(-40,-22,15,8)
   if(!far){house(-40,1,17,8);wing(0,-56,49)}
   break
  case 'gyeonghoe':
   box(0,-.31,1.5,39,1.14,46,stone)
   box(0,.41,0,39,.81,29,white)
   box(0,5.4,0,38,1,27,0x864732)
   if(far)box(0,3,0,34,5,23,stone)
   else for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const x=(i-3.5)*5,z=(j-2.5)*4.7
    if(!near||!i||!j||i===7||j===5)box(x,2.8,z,1,4.6,1,white)
    else oval(x,2.8,z,1,4.6,1,white,1,false,8)
    if(near)box(x,8.9,z,.7,6.2,.7,red)
   }
   if(!far){
    box(0,7.8,0,23,4,14,door,true)
    box(0,11.3,0,37,.8,25,green)
    if(near)for(const side of [-1,1])box(0,10.5,12*side,36,.47,.53,ochre)
    for(const z of [-12,12]){
     box(0,7,z,36,.37,.33,red)
     if(near)for(let i=-17;i<=17;i++)box(i,6.4,z,.18,1.13,.18,red)
    }
    for(const z of [-17,2,21]){
     box(24.5,.32,z,12,.72,2.7,stone)
     for(const sign of [-1,1])box(24.5,1.1,z+sign*1.29,12,.78,.26,white)
    }
   }
   roof(0,12,0,42,30,6.4,tile,true)
   break
  case 'hyangwon':{
   oval(0,.14,0,11,1,11,stone,1,false,6)
   oval(0,3.9,0,6.3,6.6,6.3,door,1,true,6)
   oval(0,4.1,0,10,.44,10,red,1,false,6)
   const hex=(i,r,y)=>[Math.sin(i*Math.PI/3)*r,y,Math.cos(i*Math.PI/3)*r]
   const rings=[[6.4,7.6],[3.4,8.9],[.12,12]].map(([r,y])=>
    Array.from({length:12},(_,j)=>hex(j/2,j%2?r*.866:r,y+(j%2?0:r*.12))))
   skin(rings,tile)
   oval(0,12.3,0,.75,1.2,.75,ridge,.35,false,6)
   if(!far)for(let i=0;i<6;i++){
    beam(hex(i,4.5,.58),hex(i,4.5,7.8),.38,red)
    for(const y of [1.4,5,7.4])beam(hex(i,4.85,y),hex(i+1,4.85,y),.26,y===7.4?green:red)
    for(let j=0;j<2;j++)beam(rings[j][i*2],rings[j+1][i*2],.23,ridge)
   }
   box(0,.45,-25,2.9,.55,29,0xb58b61)
   for(const sign of [-1,1]){
    box(1.36*sign,1.5,-25,.17,.17,29,0x8b593a)
    if(near)for(let i=0;i<=14;i++)box(1.36*sign,.73,-11-i*2,.21,2,.21,0x9c6649)
   }
   break
  }
  case 'buyong':
   box(0,1.34,-46,49,3.5,23,stone)
   house(0,-47,17,10,4.3,{double:true,base:3.12,major:true})
   house(-22,-44,11,8,4,{base:3.12})
   house(27,-14,12,8,4);house(-22,0,7,6,3.2)
   house(-1,15,8,6,3.1)
   if(!far){
    house(0,-26,6,4,3,{open:true,base:0})
    for(let i=0;i<10;i++)box(0,1.45-i*.32,-35+i*.65,6,3.5,.7,white)
   }
   break
  case 'glass':{
   const pane=0x8bb7bb
   box(0,.22,0,35,.72,14,stone)
   box(0,3,0,33,5,13,pane,true)
   const profile=x=>[-6.6,-5,0,5,6.6].map((z,i)=>[x,[5.5,8.3,11.6,8.3,5.5][i],z])
   skin([profile(-16.5),profile(16.5)],0xafd3cd,false,true)
   for(const x of [-16.5,16.5])skin([profile(x),profile(x).map(([u,,v])=>[u,5.5,v])],pane,false,true)
   box(0,3.6,7,6.4,6.4,3.2,white)
   box(0,2.9,8.7,3.7,5.1,.33,door,true)
   if(far)break
   for(const z of [-23,-45]){
    box(0,2,z,23,4,10,pane,true)
    skin([[[-12,4,z-5],[-12,7,z],[-12,4,z+5]],[[12,4,z-5],[12,7,z],[12,4,z+5]]],0xb5cecf,false)
    if(near)for(let i=-11;i<=11;i+=2)box(i,2,z+5,.21,4,.28,white)
   }
   for(const z of [-6.6,6.6])for(const y of [1,3,5.6])box(0,y,z,33.7,.26,.34,white)
   if(near){
    for(const z of [-23,-45])for(let i=-11;i<=11;i+=2){
     for(const sign of [-1,1])beam([i,4,z+sign*5],[i,7,z],.2,white)
    }
    for(let i=0;i<=20;i++){
     const x=i*1.65-16.5,row=profile(x)
     for(const z of [-6.6,6.6])box(x,3,z,.21,5.6,.22,white)
     for(let j=1;j<row.length;j++)beam(row[j-1],row[j],.21,white)
    }
    for(const [x,y,z] of profile(0))box(x,y,z,33.5,.3,.32,white)
    for(const sign of [-1,1]){
     beam([sign*3.5,6.8,8.6],[0,9,8.6],.47,white)
     box(sign*2.4,3.7,8.6,.42,6.2,.5,stone)
    }
    box(0,12.25,0,33,.44,.46,white)
   }
   break
  }
  case 'seokjo':stoneHall();break
 }
 function stoneHall(){
  for(const west of [false,true]){
   const x=west?-44:0,z=west?54:0,w=west?19:49,d=west?81:24
   box(x,-.6,z,w+2,9,d+2,stone)
   box(x,10,z,w-3,13,d-4,0xd9d0bc)
   box(x,16,z,w+2,1.6,d+2,white)
   box(x,17,z,w,.6,d,0x88847b)
   if(!near)continue
   for(const sign of [-1,1]){
    for(let j=0;j<=(west?14:9);j++){
     const t=j/(west?14:9)-.5,u=x+(west?sign*w/2:t*w),v=z+(west?t*d:sign*d/2)
     box(u,9.8,v,1.02,12,1.02,white)
     box(u,15.1,v,1.45,.87,1.45,stone)
     for(const y of [7,12])box(u+(west?-1.5*sign:2.4),y,v+(west?2.6:-2*sign),west?.28:2,3.4,west?2:.28,0x415461,true)
    }
   }
   box(x,4,z,w+2,.75,d+1,white)
  }
  if(!near)return
  for(let j=0;j<12;j++)box(0,1.8-j*.32,13+j*.55,17,4,.6,stone)
  skin([[[-11,17,13],[0,20.5,13],[11,17,13]],[[-11,17,10],[0,17,13],[11,17,10]]],white,false)
  oval(0,.38,55,16,.85,16,stone)
  oval(0,.84,55,14,.15,14,0x608f89)
  oval(0,1.8,55,1.6,2,1.6,white)
  oval(0,2.8,55,1.9,.7,1.9,white,2)
 }
}

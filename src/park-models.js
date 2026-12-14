// All parts use the landmark batch, including non-building objects. Values
// are in metres above the graded site. Lighting is shared with the skyline.
const stone=0xd7cfbb,trim=0xf1e7cc,slate=0x47555a,bronze=0x44615b,gold=0xcc9035
const timber=0xa53f2e,jade=0x367666,water=0x62bdcc,foam=0xb6f0ed
const sides=[-1,1],tau=2*Math.PI

function paving({box,level,near,fine},s){
 const [w,d]=s.pad
 box(0,-.57,0,w,1.4,d,stone)
 for(const i of sides)box(i*11,.45,0,1.3,.67,4,0x918578)
 if(level===1)return
 for(const i of sides){
  box(i*(w/2-1.2),.15,0,.8,.04,d,0x9e9586)
  if(near)for(let k=-4;k<=4;k++){
   const z=k*11
   if(k)box(i*11,.42,z,1.3,.55,4,0x918578)
   box(i*11,.73,z,1.35,.12,4.1,0xb27847)
   if(fine)for(let j=-1;j<=1;j++)box(i*10.3,.35,z+j,.05,.09,.6,trim,true)
  }
 }
 for(let z=-50;z<=50;z+=5)box(0,.149,z,w-4,.025,.23,0xb7ae9b)
 if(fine)for(let i=-4;i<=4;i++)box(i*2.5,.15,0,.048,.02,d,0xb7ae9b)
}

function pillars({box,level,near,fine}){
 box(0,-.5,0,18,1.28,22,0xb3a99b)
 for(let i=-11;i<=11;i++){
  const z=i*.92
  box(0,3.195,z,1.32,6.11,.54,[0xc7bbaa,0xada89f,0xbdb5a6,0x999892][(i+11)%4])
  if(level===1)continue
  box(0,.42,z,1.75,.56,.69,slate)
  if(near)for(const sign of sides){
   box(sign*.67,3.6,z,.05,4.5,.19,0x726351)
   box(sign*.705,3.6,z,.035,4.32,.05,0xecc785,true)
   if(fine)box(sign*.681,1.03,z,.04,.21,.31,0x957449)
  }
 }
 if(level>1)for(const sign of sides){
  box(sign*7,.36,0,3,.55,21,stone)
  box(sign*7,.66,0,2.8,.12,20.8,0x6f934e)
  if(near)for(let i=-6;i<=6;i++)box(sign*4,.148,i*1.6,4.4,.013,1.52,trim)
 }
}

// A seated figure facing south, and two standing figures. Robe silhouettes,
// headdresses and plinths remain legible without portrait textures.
function statue(k,s){
 const {box,oval,beam,level,near,fine}=k
 const seat=s.park==='king',royal=s.park!=='admiral',metal=seat?gold:bronze
 const base=seat?4.2:royal?3.5:10.5,h=s.height-base,w=seat?11:royal?8:5.4
 box(0,-.45,0,w+2.4,1.6,w+2.4,stone)
 box(0,base/2,0,w,base-.5,w,seat?0xa7957d:0x616159)
 box(0,base-.2,0,w+.35,.4,w+.35,seat?stone:0x827d72)
 if(seat){
  box(0,base+1.2,0,4.3,2.4,3.2,0x9f6728)
  box(0,base+2.2,-1.26,4.1,4.4,.6,gold)
  for(const i of sides)box(i*.87,base+1.17,1.3,1.55,2.34,1.45,metal)
 }else{
  for(const i of sides)box(i*.53,base+.85,0,.73,1.7,.95,metal)
 }
 oval(0,base+h*.4,0,seat?4:3,h*.55,2,metal,.67,false,8)
 oval(0,base+h*.79,0,1.45,h*.18,1.45,metal,1.08,false,8)
 oval(0,base+h*.94,-.08,1.68,h*.12,1.59,royal?0x604d36:bronze,.66,false,8)
 for(const i of sides){
  beam([i*1,base+h*.62,0],[i*1.46,base+h*.42,.64],.94,metal)
  beam([i*1.46,base+h*.42,.64],[i*.9,base+h*(seat&&i===-1?.64:.49),1.43],.69,metal)
 }
 if(level===1)return
 // Warm recessed strips in the plinth. Keep the cap above the main block.
 for(const i of sides)box(i*(w/2+.025),base-.41,0,.09,.055,w-.28,0xffcd86,true)
 if(royal)for(const i of sides){
  box(i*.97,base+h*.93,-.3,.95,.28,.18,0x684728)
  if(!seat||i===1)box(i*.52,base+h*.5,1.69,1.05,.78,.14,seat?0xe6b359:0x849185,false,i*.32)
 }
 box(0,base*.55,w/2+.024,w*.48,base*.58,.07,seat?0x8b7860:slate)
 if(near){
  const band=seat?0xeeb659:0x627d6b
  for(const i of sides){
   box(i*.69,base+h*.8,.09,.21,.5,.29,metal)
   if(seat)box(i*1.96,base+2.56,.16,.33,.36,2.8,band)
  }
  for(let j=-2;j<=2;j++)beam([j*.46,base+h*.19,.86],[j*.27,base+h*.53,.75],.085,band)
  for(let j=0;j<5;j++)box(0,base*(.36+j*.09),w/2+.07,w*.23,.04,.04,0xdfb26b,true)
  if(fine){
   box(0,base+h*.78,.72,.18,.29,.13,metal)
   for(const i of sides)box(i*.31,base+h*.82,.72,.31,.066,.07,0x534531)
  }
 }
 if(!seat&&royal){
  instruments(k,[[11.5,4,0],[-13,-4,1],[-1.9,11.9,2],[1.6,-12.4,3]])
 }
}

function instruments({box,oval,beam,level,near,fine},points=[[0,4,0],[0,0,1],[0,-4,2]]){
 for(const [x,z,index] of points){
  box(x,-.18,z,2.5,1.1,2.4,stone)
  box(x,.64,z,1.5,.54,1.44,0x978877)
  if(index===0){
   if(level===1){oval(x,1.75,z,1.5,1.9,1.5,bronze,.6);continue}
   const n=fine?32:near?16:10
   for(const [i,a] of [0,1.1,2.2].entries()){
    const point=t=>[x+.9*Math.cos(t)*Math.cos(a),1.8+.9*Math.sin(t),z+.9*Math.cos(t)*Math.sin(a)]
    for(let j=0;j<n;j++)beam(point(j*tau/n),point((j+1)*tau/n),.075,i?bronze:gold)
   }
   oval(x,1.8,z,.45,.41,.45,gold)
  }else if(index===1){
   oval(x,1.4,z,.76,1,.76,bronze)
   oval(x,1.91,z,.63,.025,.63,slate)
  }else if(index===2){
   oval(x,1.18,z,.7,.55,.7,bronze,2)
   beam([x,1.45,z],[x,1.83,z-.46],.075,gold)
  }else for(let i=-1;i<=1;i++)oval(x+i*.55,1.45+i*.19,z,.52,1.13+i*.38,.52,bronze)
 }
}

function spiral({level,near,fine,ring,skin,oval}){
 oval(0,-.3,0,12,1.3,12,0x6c8d96)
 const n=fine?72:near?42:level>1?21:10,m=fine?32:near?20:level>1?12:6
 function row(i){
  const t=i/n,a=3.65*tau*t,r=3.5*(1-t),b=2.33*(1-t*.91)
  return ring(v=>{
   const u=v+Math.PI*.31,radius=r+b*Math.cos(u)
   return [radius*Math.cos(a),2.5+17.79*t+b*Math.sin(u),radius*Math.sin(a)]
  },m)
 }
 for(let i=0;i<n;i++){
  const a=row(i),b=row(i+1)
  // Two continuous ribbons follow the winding surface.
  skin([a.slice(0,m/2+1),b.slice(0,m/2+1)],0xd45648,false)
  skin([a.slice(m/2).concat([a[0]]),b.slice(m/2).concat([b[0]])],0x367799,false)
 }
}

// Upturned corners and sagging eaves. Use the same roof profile at every
// level so the summit and ridges stay put on zoom.
function roof({level,near,fine,beam,skin,oval,ring},n,r,y,h){
 const point=(i,f,dy)=>{
  const a=(i+.5)*tau/n,depth=.5-Math.abs(i-Math.floor(i)-.5)
  const b=Math.cos(Math.PI/n)/Math.cos((1-2*depth)*Math.PI/n)
  return [r*f*b*Math.cos(a),y+dy*h+depth*-.14*h*f,r*f*b*Math.sin(a)]
 }
 const count=near?6:level===1?1:2
 const row=(f,dy)=>ring((a,i)=>point(i/count,f,dy),count*n)
 skin([row(1,0),row(.61,.22),row(.066,.87)],slate)
 oval(0,y+.925*h,0,r*.15,.15*h,r*.15,0x637675,.6,false,8)
 if(level===1)return
 skin([row(1,-.06),row(1,0)],0x85918a)
 skin([row(.58,-.22),row(1,-.06)],jade)
 for(let i=0;i<n;i++){
  beam(point(i,1.03,.03),point(i,.6,.25),r*.034,0x899897)
  beam(point(i,.6,.25),point(i,.053,.88),r*.03,0x899897)
  if(fine)for(let j=1;j<10;j++){
   const k=i+j/10
   beam(point(k,1,.008),point(k,.59,.25),r*.011,0x626d73)
   beam(point(k,.61,-.18),point(k,.98,-.06),r*.024,0xa86140)
  }
 }
}

function pavilion(k,s){
 const {box,oval,level,near,fine,beam}=k
 const stele=s.park==='stele',n=stele||s.park==='samo'?4:8
 const r=({yeoui:5.5,namsan:4.16})[s.park]||s.pad[0]*(n===4?.68:.52),y=s.height*.62
 oval(0,-.25,0,2*r,1.52,2*r,stone,1,false,n)
 const point=(i,h,f=.67)=>[r*f*Math.cos((i+.5)*tau/n),h,r*f*Math.sin((i+.5)*tau/n)]
 for(let i=0;i<n;i++){
  const [x,,z]=point(i,0)
  box(x,y/2,z,.4,y,.4,timber)
  if(level===1)continue
  oval(x,.69,z,.63,.39,.63,trim,1,false,8)
  beam(point(i,y-.38),point(i+1,y-.38),.38,jade)
  if(near){
   box(x,y-.52,z,.79,.25,.79,0xbd7350)
   beam(point(i,y-.18),point(i+1,y-.18),.16,0xd6a454)
   if(!stele&&i!==n/4-1&&i!==3*n/4-1){
    beam(point(i,1.39),point(i+1,1.39),.13,timber)
    const [u,,v]=point(i+1,0)
    for(let j=1;j<6;j++)box(x+(u-x)*j/6,.95,z+(v-z)*j/6,.075,.87,.075,0x9b4d32)
   }
  }
 }
 roof(k,n,r,y,s.height-y)
 if(level===1)return
 for(let i=1;i<=3;i++)box(0,.05*i+.05,r*Math.cos(Math.PI/n)+1.13-i*.35,2.6,.135*i,1.2,trim)
 if(stele){
  oval(0,1,0,2.6,1.04,3.7,slate,.74)
  oval(0,1.16,1.95,.83,.64,1,slate)
  box(0,2.68,0,1.67,2.49,.56,0xbdb6a8)
  oval(0,4.13,0,2.12,.55,.97,stone,.8)
  if(fine)for(let i=-4;i<=4;i++)box(i*.15,2.69,.284,.041,2.04,.02,0x8b857e)
 }
}

function pagoda({box,level,near,fine,beam}){
 box(0,.1,0,10.8,1.1,10.8,stone)
 for(let i=0;i<10;i++){
  const y=1.5+i*1.05,w=i<3?5.6-i*.39:3.5-i*.12
  box(0,y+.43,0,w,.89,w,stone)
  box(0,y+.96,0,w+.74,.18,w+.74,trim)
  if(level===1)continue
  if(i<3)for(const j of sides){
   box(0,y+.46,j*w/2,w*.5,.83,1.3,stone)
   box(j*w/2,y+.46,0,1.3,.83,w*.5,stone)
  }
  if(near)for(const j of sides)for(const t of [-.4,0,.4]){
   box(w*t,y+.48,j*w/2,.11,.76,.14,trim)
   box(j*w/2,y+.48,w*t,.14,.76,.11,trim)
  }
 }
 box(0,.97,0,7,1.06,7,0xb1a899)
 box(0,15.3,0,12,.6,12,slate)
 if(level===1){
  for(const x of sides)box(x*5.34,7.65,0,.35,15.3,.35,slate)
  return
 }
 for(const i of sides)for(const j of sides)box(i*5.34,7.65,j*5.34,.29,15.3,.29,slate)
 for(const y of [1,5.6,10.2,14.86])for(const j of sides){
  beam([-5.38,y,j*5.38],[5.38,y,j*5.38],.12,0x74888b)
  beam([j*5.38,y,-5.38],[j*5.38,y,5.38],.12,0x74888b)
 }
 if(fine)for(const j of sides)for(let i=-2;i<=2;i++){
  box(i*1.8,7.65,j*5.38,.065,14.7,.065,0x96aba8)
  box(j*5.38,7.65,i*1.8,.065,14.7,.065,0x96aba8)
 }
}

function arch({box,skin,level,near,fine}){
 const r=2.65,w=11.48,d=6.1
 for(const i of sides){
  box(i*(w/2+r)/2,5,0,w/2-r,11.3,d,stone)
  if(level>1){
   for(const y of [.47,5.83])box(i*4.22,y,0,3.42,.52,d+.52,trim)
   if(near)for(let j=1;j<17;j++)box(i*4.22,j*.61,0,3.02,.036,d+.026,0xbdb5a2)
  }
 }
 // Fill only the spandrel above the curved soffit. Keep the walk-through open.
 const n=level===1?8:near?32:16
 const curve=(z,radius=r)=>Array.from({length:n+1},(_,i)=>[radius*Math.cos(Math.PI*i/n),6+radius*Math.sin(Math.PI*i/n),z])
 skin([curve(-d/2),curve(d/2)],0xb7ae98,false)
 for(const i of sides){
  const edge=curve(i*d/2)
  skin([edge,edge.map(([x,,z])=>[x,10.65,z])],stone,false)
  if(level>1){
   skin([curve(i*3.13),curve(i*3.13,r+.53)],trim,false)
   box(0,11.59,i*3.17,4.7,1.04,.24,slate)
   if(fine)for(let j=-1;j<=1;j++)box(j*1.16,11.6,i*3.3,.62,.61,.05,0xb7ad93)
  }
 }
 box(0,11.58,0,w,1.88,d,stone)
 for(const y of [10.63,12.46,14.08])box(0,y,0,w,.4,d+.47,trim)
 if(level>1)for(const i of sides){
  for(let j=-5;j<=5;j++)box(j,13.26,i*2.93,.34,1.27,.42,stone)
  for(let j=-2;j<=2;j++)box(i*5.47,13.26,j,.42,1.27,.34,stone)
 }
}

function beacon({box,level,oval,near}){
 box(0,.83,0,17,3.84,7,0x918d80)
 for(let i=-2;i<=2;i++){
  oval(i*3,4.05,0,2.48,3.1,2.48,0xb2a695,.76,false,10)
  if(level>1){
   oval(i*3,5.36,0,2.14,.42,2.14,slate,1,false,10)
   for(const j of sides)box(i*3,3.36,j*1.11,.75,1.16,.16,slate)
  }
 }
 if(near)for(let i=0;i<6;i++)for(const j of sides){
  box(0,i*.45+.23,j*3.51,17,.044,.03,slate)
  for(let x=-7;x<8;x+=2)box(x+i%2,i*.45+.46,j*3.51,.036,.45,.03,slate)
 }
}

function hall(k,s){
 const {box,oval,level,near,fine}=k
 // Local x axis follows the southern edge of the octagonal main building.
 box(-10,2.9,8,11,8,27,0xc5a580)
 box(-4,2.9,16.8,11,8,9.3,0xc5a580)
 box(-10,7,8,11.3,.36,27.4,slate)
 box(-4,7,16.8,11.4,.36,9.7,slate)
 oval(0,7.55,0,27,17.1,27,0x865b47,.94,false,8)
 if(level>1)for(let i=0;i<4;i++){
  const y=i*4
  oval(0,y+1.79,0,27.38,2.51,27.38,0x51747b,1,true,8)
  oval(0,y+3.48,0,30.6,.74,30.6,slate,.92,false,8)
  oval(0,y+3.07,0,28,.21,28,0xedc577,1,false,8)
  if(near)for(let j=0;j<8;j++){
   const a=(j+.5)*tau/8
   for(let m=-2;m<=2;m++){
    const t=m*2.08,x=12.69*Math.cos(a)-t*Math.sin(a),z=12.69*Math.sin(a)+t*Math.cos(a)
    box(x,y+1.62,z,.29,2.91,.26,timber,false,a)
    if(fine)box(x,y+2.51,z,.28,.12,2.12,trim,false,a)
   }
  }
 }
 if(near)for(const y of [1.65,5.18]){
  for(let i=-4;i<=5;i++)box(-15.52,y,8+i*2.33,.08,2.3,1.91,0x53727a,true)
  for(let i=-6;i<=0;i++)box(i*2.15,y,21.53,1.93,2.3,.07,0x53727a,true)
 }
 roof(k,8,16,16,s.height-16)
}

function fountain(k,s){
 const {level,near,fine,box,oval,beam}=k
 const [w,d]=s.pad,round=s.park==='round',music=s.park==='music'
 if(round){
  oval(0,-.26,0,w,.85,d,stone)
  oval(0,.17,0,w-1.7,.09,d-1.7,0x81abb0)
 }else if(!music){
  box(0,-.33,0,w,.99,d,stone)
  box(0,.17,0,w-.8,.08,d-.8,0x86a9af)
  if(near)for(let i=-10;i<=10;i+=2)box(0,.218,i,w-.89,.02,.08,stone)
 }else{
  oval(0,-.22,0,w,.69,d,0x508e99)
 }
 function jet(x,z,h,lean=0){
  const n=fine?5:near?3:1
  const point=t=>[x+lean*t,.22+(h-.22)*(1-(1-t)**2),z]
  for(let i=0;i<n;i++)beam(point(i/n),point((i+1)/n),level===1?.44:music?.24:.117,i===0?water:foam,true)
  if(fine){
   oval(x,.25,z,.57,.052,.57,foam,1,true,8)
   for(let i=-1;i<=1;i+=2)box(x+lean+i*.16,h-.24,z+i*.084,.06,.125,.06,foam,true)
  }
 }
 jet(0,0,s.height)
 if(music){
  for(const i of sides)for(let j=1;j<=(near?10:5);j++){
   const u=j/(near?10:5)
   jet(i*u*9,0,10.7-6.5*u,5*i*u)
   if(near)for(const t of sides)jet(i*u*10,2*t,2.6+1.9*Math.cos(6*u),2*i*u)
  }
 }else if(round){
  for(const r of level===1?[5]:[2.5,5.8]){
   const n=near?24:8
   for(let j=0;j<n;j++)jet(r*Math.cos(j*tau/n),r*Math.sin(j*tau/n),3.55-r*.27)
  }
 }else{
  const n=near?6:level>1?3:1
  for(let i=-n;i<=n;i++)for(const j of sides){
   const z=i*10/n
   jet(j*w*.34,z,1.2+2.4*(1-Math.abs(i)/n),-j*.45)
   if(near)jet(j*w*.19,z,1.2+Math.abs(i)*.26)
  }
 }
}

function riders({level,near,fine,oval,box,beam}){
 oval(0,-.24,0,17,1.01,10,0x887b69)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*2.38,z=[-1.5,.67,1.48,-.27,.45,-1.1][i],c=i%2?0x514c43:0x6b5a46
  const line=(a,b,w,tint=c)=>beam([x+a[0],a[1],z+a[2]],[x+b[0],b[1],z+b[2]],w,tint)
  if(level===1){
   box(x,1.58,z,1.08,2.66,2.62,c)
   line([0,2.35,.6],[0,3.74,1.6],.78,c)
   if(i===2)box(x,3.95,z,.7,.7,.8,bronze)
   continue
  }
  oval(x,2.02,z,1.07,1,3.1,c,.82,false,10)
  line([0,2.1,.88],[0,3.18,1.54],.72)
  line([0,3.18,1.52],[0,2.88,2.31],.53)
  line([0,2.24,-1.3],[0,1.23,-2.15],.28)
  for(const j of sides)for(const m of sides){
   const t=(i%2?j:-j)*m
   const knee=[j*.36,1.31,m*1.17+t*.52],hoof=[j*.39,t===1?.31:.76,m*1.73+t*.54]
   line([j*.31,1.85,m*.88],knee,.245)
   line(knee,hoof,.162)
   if(fine)box(x+hoof[0],hoof[1],z+hoof[2],.25,.2,.31,slate)
  }
  line([0,2.57,-.34],[0,3.57,.46],.73,bronze)
  oval(x,3.87,z+.62,.67,.84,.68,bronze,.94,false,8)
  if(near)for(const j of sides){
   line([j*.31,3.42,.54],[j*.44,2.72,1.19],.18,bronze)
   line([j*.3,2.76,-.24],[j*.64,1.88,.32],.26,bronze)
   line([j*.17,3.26,1.59],[j*.24,3.62,1.43],.13)
  }
 }
}

function flag({box,oval,level,near,skin}){
 oval(0,.17,0,9,1.6,9,stone)
 oval(0,25,0,.63,50,.63,0xdddcd5,.45,false,8)
 if(level===1){box(4.59,46.5,0,9,6,.12,trim);return}
 // Sample both the cloth and its emblem on the same billow.
 const point=(x,y,offset=0)=>[4.61+x,46.5+y,Math.sin(x*1.11+y*.16)*(.55+x*.1)+offset]
 const n=near?28:12
 skin([-3,3].map(y=>Array.from({length:n+1},(_,i)=>point(9*i/n-4.5,y))),0xfffdf0,false)
 for(const side of sides){
  const xy=(x,y)=>point(.832*x+.555*y,-.555*x+.832*y,side*.081)
  const wave=Array.from({length:n+1},(_,i)=>{
   const x=3*i/n-1.5
   return xy(x,Math.sign(x)*Math.sqrt(Math.max(0,.75**2-(Math.abs(x)-.75)**2)))
  })
  for(const i of sides){
   skin([wave,Array.from({length:n+1},(_,j)=>xy(3*j/n-1.5,i*Math.sqrt(Math.max(0,2.25-(3*j/n-1.5)**2))))],i>0?0xc6364a:0x214581,false)
  }
  if(near)for(const i of sides)for(const j of sides)for(let l=0;l<3;l++){
   const x=i*(2.27+l*.25),y=j*(1.51+l*.167)
   const divided=i<0?j<0&&l===1:j<0||l!==1
   for(const [a,b] of divided?[[-.71,-.085],[.085,.71]]:[[-.71,.71]]){
    const mark=t=>point(x-.555*i*t,y+.832*j*t,side*.105)
    skin([a,b].map(t=>[mark(t),mark(t).map((v,k)=>v+[i*.16,j*.107,0][k])]),0x242c36,false)
   }
  }
 }
}

// Olympic Park's solitary thuja. Match the asymmetric, low skirt and
// rounded shoulders in the park photographs, keeping the public height
// independent of the number of sprays. See docs/OLYMPIC-TREE.md.
function loneTree({skin,ring,level,near,fine,beam,oval}){
 const bark=0x594332
 const n=level===1?9:near?18:12
 const outline=[
  // y, east radius, south radius, east offset, south offset
  [1.53,.22,.22,-.16,.04],[1.87,2.15,1.92,-.36,.17],
  [2.79,3.24,2.67,-.3,.14],[4.61,3.62,3.06,-.18,.06],
  [6.28,3.13,2.81,.04,0],[7.91,2.61,2.4,.23,-.08],
  [9.08,2.02,1.79,.34,-.1],[9.77,1.15,1.08,.4,-.07],[10,.03,.03,.33,-.03]
 ]
 skin(outline.map(([y,w,d,x,z],i)=>ring(a=>{
  const r=1+.065*Math.cos(3*a+i*.19)+.048*Math.sin(7*a-i*.43)
  const edge=i===0||i===8?0:.12*Math.sin(4*a+i)+.06*Math.cos(7*a)
  return [x+w*r*Math.cos(a),y+edge,z+d*r*Math.sin(a)]
 },n)),0x29492e)
 oval(0,.87,0,.67,2.92,.61,bark,.64,false,8)
 for(const side of sides)beam([0,.94,0],[side*1.05,2.62,side*.46],.26,bark)
 if(level===1)return
 // Upright sprays overlap the central mass. Leave a gap below the drooping
 // outer branches, and keep the brightest foliage at the crown.
 const count=fine?15:near?10:6
 const palette=[0x23472e,0x315537,0x38603a,0x476e3e,0x557a42]
 function spray(x,y,z,w,h,a,c,steps){
  const layers=[[-1,.07],[-.66,.79],[0,1],[.73,.74],[.94,.41],[1,.04]]
  skin(layers.map(([v,r],j)=>ring((b,k)=>{
   const t=r*w*(1+.14*Math.cos(k*3+j+a))
   return [x+Math.cos(b)*t+v*.29*Math.cos(a),y+v*h,z+Math.sin(b)*t+v*.16*Math.sin(a)]
  },steps)),c)
 }
 for(let i=0;i<count;i++){
  const a=i*tau/count,r=.78+.075*Math.sin(5*a+.62)
  if(near)beam([0,1.26,0],[2.42*Math.cos(a),2.78+Math.cos(a)*.38,2.04*Math.sin(a)],.14,bark)
  const tiers=near?[2,3,4,5,6]:[2,4,5]
  for(const tier of tiers){
   const [base,w,d,u,v]=outline[tier]
   const b=a+tier*.56+.11*Math.sin(i*1.78+tier),dx=Math.cos(b),dz=Math.sin(b)
   const x=u+r*w*dx,y=base+.44*Math.sin(i*7.81+tier)+(tier===2?.31:tier===6?-.49:0),z=v+r*d*dz
   const tint=Math.min(4,Math.floor(tier/2)+i%2-1)
   const width=(near?.94:1.2)*(1+.21*Math.cos(i*17+tier))
   spray(x,y,z,width,Math.min(9.98-y,1.32+.35*Math.sin(i*11)),b,palette[tint],near?8:6)
   if(fine){
    const dy=.4*Math.cos(i*31+tier)
    spray(x+width*.73*dx,y+dy,z+width*.73*dz,.44,Math.min(.85,9.97-y-dy),b,palette[tint+1],6)
   }
  }
 }
 if(near)for(let i=0;i<9;i++){
  const a=i*tau/9
  spray(.34+1.23*Math.cos(a),8.91+.18*Math.sin(4*a),1.07*Math.sin(a),.91,.9,a,palette[3+i%2],8)
  beam([0,.34,0],[.58*Math.cos(a),-.12,.58*Math.sin(a)],.12,bark)
 }
}

const models={
 square:paving,thanks:pillars,king:statue,admiral:statue,science:k=>instruments(k),spring:spiral,
 tapgol:pavilion,namsan:pavilion,yeoui:pavilion,samo:pavilion,stele:pavilion,pagoda,arch,beacon,
 yeoKing:statue,hall,flag,tree:loneTree,horses:riders,jets:fountain,forest:fountain,music:fountain,round:fountain
}
export function parkModel(k,s){models[s.park](k,s)}

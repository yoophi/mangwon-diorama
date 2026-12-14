import {rect,shell} from './tour-shell.js'

const stone=0xdad6cb,metal=0x647581,blue=0x37728a
function visitor(k){
 const {solid,box,far,near,fine,wall,glass,s,outline}=k
 // Former filter beds occupy the whole map polygon. Only the T-shaped
 // visitor office rises from the paving. Recess the two entrance courts.
 const p=[[-21.6,-15.3],[-21.6,-4],[-6.2,-4],[-6.2,13.5],[3,13.5],[3,-15.5],[-5.9,-15.5],[-5.9,-9.9],[-11.8,-9.9],[-11.8,-15.3]]
 solid(outline,-s.depth,.36,0x8e877d,0xc6b5a2)
 solid(p,.36,6.89,wall,0x897870)
 if(far)return
 box(-1.6,2.12,13.56,4.8,3.6,.17,glass,true)
 box(-1.6,4,14.36,5.3,.19,1.95,0x554f46)
 box(-16.4,2.29,-3.88,5.5,3.86,.29,glass,true)
 for(let j=0;j<5;j++)box(3.05,2.62,-2.9+j*3.2,.19,3,1.58,glass,true)
 if(!near)return
 for(let x=-20;x<2;x+=4.8)box(x,2.84,-1,.18,5,.19,0x68504a)
 box(-9.1,5.38,-.9,25.2,.21,2.2,metal)
 for(let i=0;i<10;i++)box(8.5,-.98-i*.13,15.3+i*.44,8.5,2.6-i*.26,.5,stone)
 for(let j=0;j<3;j++)box(-3.8+j*2.18,2.19,13.72,.14,3.56,.23,0x51483e)
 for(let x=14;x<22;x+=2.6)box(x,.78,-6.9,1.82,.95,13,0x91877b)
 if(fine)for(let i=0;i<23;i++)box(3.02,.55+i*.27,1.72,.05,.018,23.4,0x754537)
}

function sport(k){
 const {s,outline,solid,box,curtain,near,fine,far}=k
 solid(outline,-s.depth,4,0x888a88,stone)
 const top=rect(0,0,63,37)
 if(far){solid(top,4,s.height,stone);return}
 curtain(outline,4,10.8,1,'grid',metal)
 solid(outline,10.8,15.4,0xbfc3c1)
 curtain(top,15.4,26.45,2,'ribs',metal)
 solid(top,26.45,26.64,0xe7e9e9)
 for(const sign of [-1,1])box(0,26.71,sign*18.46,63,.18,.13,stone)
 for(const sign of [-1,1]){
  box(sign*17,10.7,22.97,25,6.4,1.55,blue,true)
  box(sign*17,7.34,22.98,25.5,.42,2.12,stone)
  box(sign*17,14.07,22.98,25.5,.42,2.12,stone)
  if(!near)continue
  for(let i=-12;i<=12;i+=2)box(sign*17+i,10.7,23.82,.18,6.4,.28,stone)
  for(let i=-30;i<=30;i+=fine?1:2.5)box(i,21.1,sign*19,.21,10.8,1.3,0xb8c2c8,false,-.34)
  for(let i=-16;i<=16;i+=3.6)box(sign*31.92,21.1,i,1,10.8,.22,stone)
 }
 if(!near)return
 box(0,7.16,21.36,9,6,3.5,0x294455,true)
 for(let i=0;i<15;i++)box(0,4.02-i*.23,21.86+i*.38,8,.27,.42,stone)
 for(let i=-28;i<=28;i+=7)box(i,2,23.4,.75,4,.75,0xbcbab2)
 for(let i=-24;i<=24;i+=6)box(i,26.65,0,2.9,.3,21,0x7092a2)
}

function store(k){
 const {s,outline,solid,box,near,far,skin}=k
 solid(outline,-s.depth,8.48,0xddd9cd,metal)
 const roof=x=>[[x,8.46,-6.25],[x,9.9,.12],[x,8.46,7.67]]
 skin([roof(-18.45),roof(21.63)],0x577286,false)
 for(const x of [-18.45,21.63]){
  const [a,b,c]=roof(x)
  k.quad(a,b,c,[x,8,.1],stone)
 }
 if(far)return
 for(let x=-14;x<=18;x+=8){
  box(x,6.6,7.71,6,1.58,.12,blue,true)
  box(x,2.27,7.74,5.8,4.4,.16,0x818c92)
  if(near)for(let j=0;j<8;j++)box(x,.37+j*.53,7.85,5.86,.04,.08,stone)
 }
 box(1.52,4.96,8.65,39,.23,2.4,metal)
 if(near)for(let i=-18;i<21;i+=1.6)
  skin([roof(i),roof(i+.085)].map(p=>p.map(([x,y,z])=>[x,Math.min(9.9,y+.06),z])),0x8fa6b2,false)
}

// Each bay follows a surveyed facade, even on a narrow diagonal alley.
function villa(k){
 const {s,solid,box,near,fine,far,wall,trim,roof,glass,curtain,outline}=k
 const pitched=s.profile==='gable',eaves=s.height-(pitched?1.65:1.35),pitch=(eaves-.48)/s.floors
 solid(outline,-s.depth,.48,0x9b978e)
 curtain(outline,.48,eaves,s.floors,'grid')
 if(pitched){
  const end=x=>[[x,eaves,-7.45],[x,s.height,-.8],[x,eaves,5.9]]
  k.skin([end(-20.7),end(20.7)],0x70423b,false)
  for(const x of [-20.7,20.7]){
   const [a,b,c]=end(x)
   k.quad(a,b,c,[x,eaves-.12,0],wall)
  }
 }else{
  const [x,z,r]=s.plant
  box(x,eaves+.675,z,Math.min(5,r),1.35,Math.min(4,r),wall)
  if(near)box(x,s.height-.085,z,Math.min(5,r)+.3,.17,Math.min(4,r)+.32,roof)
 }
 if(far)return
 const sign=Math.sign(outline.reduce((sum,[x,z],i)=>{const [a,b]=outline[(i+1)%outline.length];return sum+x*b-a*z},0))
 let entrance=true
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length],l=Math.hypot(a-x,b-z)
  if(l<3.6)continue
  const u=(a-x)/l,v=(b-z)/l
  const strip=(t,y,r,w,h,d,c,lit=false)=>box(x+u*t+sign*v*r,y,z+v*t-sign*u*r,w,h,d,c,lit,Math.atan2(v,u))
  if(entrance){
   strip(l*.5,.48+pitch*.4,.21,2.1,pitch*.8,.3,glass,true)
   strip(l*.5,.48+pitch*.84,.6,2.55,.15,1.2,trim)
   entrance=false
  }
  if(!near)continue
  const bays=Math.max(1,Math.floor(l/5)),w=Math.min(4.8,l/bays-.4)
  if(!pitched)strip(l/2,eaves+.23,0,l,.46,.18,trim)
  for(let j=0;j<bays;j++){
   const t=l*(j+.5)/bays
   if(s.profile==='bay')strip(t-w/2,.48+(eaves-.48)/2,.16,.47,eaves-.48,.55,wall)
   for(let n=1;n<s.floors;n++){
    const y=.48+n*pitch
    strip(t,y+.12,.24,w,.24,.72,trim)
    if(s.profile==='balcony'||s.profile==='terrace'){
     strip(t,y+.61,.5,w,.77,.13,s.profile==='balcony'?0x73939b:wall)
     if(fine)strip(t,y+1.07,.5,w,.06,.16,metal)
    }
    if(fine)strip(t,y+pitch*.5,.27,.09,pitch,.18,trim)
   }
  }
 }
}

export function localModel(kit,s){
 const k=shell(kit,s)
 if(s.profile==='visitor')visitor(k)
 else if(s.profile==='sport')sport(k)
 else if(s.profile==='store')store(k)
 else villa(k)
 k.flush()
}

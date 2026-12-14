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

// Draw panels in the local frame of each surveyed edge. Flush glazing is
// batched with the other panes, boxes are reserved for projecting details.
function elevations(k,p,draw){
 const sign=Math.sign(p.reduce((sum,[x,z],i)=>{const [a,b]=p[(i+1)%p.length];return sum+x*b-a*z},0))
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[a,b]=p[(i+1)%p.length],l=Math.hypot(a-x,b-z)
  if(l<2)continue
  const u=(a-x)/l,v=(b-z)/l
  const at=(t,y,d)=>[x+u*t+sign*v*d,y,z+v*t-sign*u*d]
  function panel(t,y,w,h,d,color,lit=false){
   const left=t-w/2,right=t+w/2
   k.quad(at(left,y,d),at(left,y+h,d),at(right,y+h,d),at(right,y,d),color,lit)
  }
  function ledge(t,y,w,h,d,color){
   k.box(...at(t,y,d/2-.02),w,h,d,color,false,Math.atan2(v,u))
  }
  draw({l,panel,ledge,nx:sign*v,nz:-sign*u})
 }
}

function brickHouse(k){
 const {solid,outline,s,far,near,fine,glass,trim,box}=k
 const long=s.profile==='brickRow',top=s.height-.35,brick=long?0xa15d45:0x8a5040
 solid(outline,-s.depth,.55,0x887f77)
 solid(outline,.55,top,brick)
 solid(outline,top,far?s.height:s.height-.25,0x74635a,0x718681)
 if(far)return
 elevations(k,outline,({l,panel,ledge,nx,nz})=>{
  const side=Math.abs(nx)>.9,n=side?2:Math.max(1,Math.round(l/3.75))
  for(let j=0;j<n;j++){
   const t=(j+.5)*l/n
   for(let f=0;f<s.floors;f++){
    const small=side&&j===1,w=small?.84:Math.min(l/n*.69,long?2.42:1.84)
    const y=.55+f*(top-.55)/s.floors+(small?1.31:.82),h=small?.78:1.41
    const door=!f&&nz<-.95&&j===Math.floor(n/2)&&l>6
    if(door){
     panel(t,.1,1.7,2.33,.07,glass,true)
     ledge(t,2.52,2.32,.19,.79,stone)
     continue
    }
    panel(t,y,w,h,.052,trim)
    panel(t,y+.09,w-.17,h-.18,.079,glass,true)
    if(near)panel(t,y,.07,h,.105,trim)
    if(fine&&long&&!small&&(j+f)%3===0)
     for(let a=-4;a<=4;a++)panel(t+a*w*.095,y,.027,h,.12,metal)
   }
  }
  if(near){
   ledge(l/2,s.height-.15,l,.3,.24,stone)
   if(l>6)ledge(.18,top/2,.095,top,.16,metal)
  }
  if(fine)for(let y=.7;y<top;y+=.16)panel(l/2,y,l,.012,.02,0xc58c72)
 })
 for(const x of long?[-7,5]:[0]){
  box(x,s.height-.13,-1.3,1.32,.26,1.15,stone)
  if(near)box(x,s.height-.03,-1.3,1,.06,.86,metal)
 }
}

function dormitory(k){
 const {s,solid,outline,box,far,near,fine,glass,trim}=k
 const stonework=0xe7dfd0,pier=0xbfaa88
 solid(outline,-s.depth,3.9,0x71675b)
 solid(outline,3.9,24.5,stonework,0xa49e90)
 solid(rect(-10.8,3,6,6),24.5,s.height,stonework)
 // Open roof canopies above the Heiujeong-ro elevation and west wing.
 box(0,27.56,10.8,30.9,.28,4.34,0x857660)
 box(-13.28,27.56,-1.8,4.1,.28,22,0x857660)
 for(const x of [-14.6,-7.3,0,7.3,14.6])box(x,15.64,12.46,.86,23.6,.72,pier)
 for(const z of [-11.8,-4.8,2.2,9])box(-14.91,15.64,z,.76,23.6,.87,pier)
 if(far)return
 elevations(k,outline,({l,panel,nx,nz})=>{
  const bays=Math.max(1,Math.round(l/3.75))
  for(let j=0;j<bays;j++){
   const t=l*(j+.5)/bays
   panel(t,.47,l/bays-.33,3.07,.05,glass,true)
   if(nx<-.95&&t>l-7)continue
   for(let f=0;f<6;f++){
    const y=4.73+f*3.38
    panel(t,y,1.41,1.76,.06,metal)
    panel(t,y+.08,1.25,1.6,.09,0x47657a,true)
    if(near)panel(t,y,.08,1.76,.14,trim)
   }
  }
  if(fine)for(let y=4.2;y<24.5;y+=.59)panel(l/2,y,l,.016,.025,0xbdb19d)
 })
 box(-14.69,13.97,11.92,1.56,20.94,1.7,0x40647b,true)
 box(-4.18,13.99,-8.56,5.83,20.98,.31,glass,true)
 box(-3.8,3.49,13.42,6,.26,2.15,metal)
 if(!near)return
 for(let j=0;j<12;j++){
  box(-14.69,4+j*1.81,11.92,1.64,.092,1.78,metal)
  box(-4.18,4+j*1.81,-8.76,5.92,.098,.14,metal)
 }
 for(let i=0;i<6;i++)box(-15.24,21.4,5.55+i*.69,.17,.64,.5,0x973938)
 for(let i=0;i<8;i++)box(2+i*1.4,24.97,4,1.18,.94,2.8,metal)
}

function blenheim(k){
 const {s,solid,outline,near,far,fine,glass,trim,wall}=k
 const base=7.6
 solid(outline,-s.depth,base,0x996d58,0xa09883)
 if(!far)elevations(k,outline,({l,panel,ledge})=>{
  const n=Math.ceil(l/4)
  for(let j=0;j<n;j++){
   const t=(j+.5)*l/n
   panel(t,.36,l/n*.89,3.6,.08,glass,true)
   if(near)panel(t,4.8,l/n*.72,1.91,.08,metal)
  }
  ledge(l/2,4.18,l,.23,.52,0x65493f)
 })
 for(const tower of s.towers){
  const {outline:p,height:h,floors}=tower
  // Keep roof equipment inside the registered height envelope.
  const cx=p.reduce((v,q)=>v+q[0],0)/p.length,cz=p.reduce((v,q)=>v+q[1],0)/p.length
  const eaves=h-1.72
  solid(p,base,eaves,wall)
  solid(p,eaves,eaves+.32,trim,0x889492)
  solid(rect(cx,cz,10,6),eaves+.32,h,wall,0xced3cf)
  if(near){
   for(const side of [-1,1])for(const dx of [-5,-2,1,4]){
    k.box(cx+dx,eaves+.67,cz+side*5.5,2,.7,2.35,trim)
    k.box(cx+dx,eaves+1.05,cz+side*5.5,1.57,.09,1.87,metal)
   }
  }
  if(far)continue
  const n=near?floors-2:4,step=(eaves-base)/n
  elevations(k,p,({l,panel,ledge,nz})=>{
   for(let j=0;j<5;j++){
    const t=l*(j+.5)/5,w=l/5
    panel(t,base,w-.06,eaves-base,.04,j%2?0x778797:0xe0e2de)
    if(near&&j%2)ledge(t-w/2,base+(eaves-base)/2,.38,eaves-base,.45,trim)
    for(let f=0;f<n;f++){
     const y=base+step*f
     const pane=j===2?.45:j%2?.82:.69
     panel(t,y+step*.21,w*pane,step*.64,.093,j%2?0x526476:0x628897,(j*5+f*3+tower.floors)%7!==0)
     if(!near)continue
     panel(t,y+step*.21,.09,step*.64,.12,trim)
     if(Math.abs(nz)>.8&&j===1){
      ledge(t,y+.1,w*.87,.21,.74,metal)
      ledge(t,y+.92,w*.87,.08,.74,trim)
     }
     if(fine&&j!==2)for(let b=0;b<3;b++)panel(t,y+.21+b*.23,w*pane,.045,.16,metal)
    }
   }
   if(near)ledge(l/2,eaves+.13,l+.48,.26,.67,trim)
  })
 }
}

// Donggyo-ro 1-gil. The city polygons mark the ground occupied, not storeys.
// Keep stored material under an open canopy distinct from an enclosed shed.
function panelShed({s,outline,solid,box,skin,quad,far,near,fine}){
 const e=3.17
 solid(outline,-s.depth,.32,0x888983)
 solid(outline,.32,e,0xd1d1c3)
 const roof=(x,y=0)=>[[x,e+y,-2.59],[x,s.height-.06+y,0],[x,e+y,2.59]]
 skin([roof(-5.96),roof(5.96)],0xbfc8c8,false)
 for(const x of [-5.82,5.82]){
  const [a,b,c]=roof(x)
  quad(a,b,c,[x,e,0],0x9aa6a6)
 }
 box(0,s.height-.045,0,11.98,.09,.24,metal)
 if(far)return
 for(const side of [-1,1]){
  box(0,e,side*2.54,11.98,.15,.14,metal)
  for(const x of [-3.8,0,3.8]){
   const front=side<0
   box(x,1.5,side*2.46,3.23,2.92,.09,front?0x77909a:0xc3c4b9)
   box(x,2.52,side*2.52,2.79,.43,.06,0x567784,x===0||front)
   if(!near)continue
   for(const d of [-.49,.49])box(x+d,2.51,side*2.57,.05,.48,.06,stone)
   if(front)for(let j=0;j<12;j++)box(x,.3+j*.16,-2.52,3.12,.032,.042,0x546d79)
  }
  if(near)for(const x of [-5.71,-1.9,1.9,5.71])box(x,1.57,side*2.48,.14,3.14,.17,metal)
 }
 // Blue and white fascia facing the yard, without copying the sign.
 box(0,3.07,-2.64,6.8,.48,.09,0x2a5584)
 box(0,3.07,-2.69,3.4,.46,.035,0xf2f1e6)
 if(near)for(let j=-9;j<=9;j++)skin([roof(j*.61,.05),roof(j*.61+.044,.05)],0x91a0a6,false)
 if(fine)for(const x of [-5.83,5.83])for(let i=-8;i<=8;i++)box(x,1.73,i*.28,.05,2.8,.044,0xb0b5b2)
}

function panelYard({s,outline,solid,box,far,near,fine}){
 solid(outline,-s.depth,.16,0x908678,0xb7a894)
 // A roof on columns over one arm only. Retain the two re-entrant corners.
 box(0,s.height-.08,1.48,11.97,.16,3.21,0xb6c0bd)
 for(const x of [-5.84,-1.97,1.97,5.84])for(const z of [.03,2.94])
  box(x,1.59,z,.125,2.94,.125,metal)
 box(0,1.55,3,11.84,2.8,.1,0x9da4a1)
 const stacks=[[-3.85,1.46,3.35,1.5],[0,1.46,3.39,2.02],[3.87,1.46,3.22,1.17],[0,-1.62,5.5,1.26]]
 for(const [x,z,w,h] of stacks){
  box(x,.26+h/2,z,w,h,2.07,0xe7e6db)
  if(far)continue
  box(x,.21,z,w,.1,2.14,0x8f6e52)
  for(const t of [-1,1])box(x+t*w*.32,.26+h/2,z,.069,h+.025,2.1,0x416477)
  if(fine)for(let y=.4;y<h+.22;y+=.16)box(x,y,z,w+.015,.016,2.085,0x9faaa7)
 }
 if(far)return
 for(const x of [-3.87,0,3.87])box(x,3,-.03,.83,.065,.31,0xffeabb,true)
 if(near)for(let j=-10;j<=10;j++)box(j*.56,3.19,1.48,.047,.02,3.2,0x899c9e)
}

function containerRow({s,solid,outline,box,near,far,fine}){
 solid(outline,-s.depth,.19,0x918c81,0xaaa598)
 for(const side of [-1,1]){
  const x=side*3.39,c=side<0?0x577c92:0xd3d4c9
  box(x,1.52,0,6.63,2.67,2.9,c)
  box(x,s.height-.06,0,6.75,.12,3,side<0?0x728e9d:0xb6b8af)
  if(far)continue
  for(const z of [-1.46,1.46]){
   for(const dx of [-3.24,3.24])box(x+dx,1.53,z,.13,2.66,.08,metal)
   for(const y of [.27,2.73])box(x,y,z,6.62,.13,.08,metal)
   if(fine)for(let i=-12;i<=12;i++)box(x+i*.25,1.49,z,.058,2.34,.038,side<0?0x466679:0xb4b5aa)
  }
  box(x+1.95,1.3,-1.5,1.16,2.2,.09,metal)
  box(x+1.95,1.27,-1.56,.98,2.09,.04,stone)
  box(x-1,1.73,-1.51,2.22,1.02,.105,stone)
  box(x-1,1.73,-1.57,2.08,.88,.04,0x475e68,true)
  if(!near)continue
  box(x-1,1.73,-1.61,.055,.91,.05,stone)
  box(x+2.28,1.22,-1.605,.13,.055,.05,metal)
  for(let i=-10;i<=10;i++)box(x+i*.3,2.89,0,.065,.02,2.83,metal)
  for(const d of [-.72,.72]){
   box(x+side*3.32,1.51,d,.07,2.42,1.34,metal)
   box(x+side*3.37,1.51,d,.055,2.27,1.21,c)
   box(x+side*3.42,1.51,d*.6,.05,2.31,.05,metal)
  }
 }
}

function greenBank(k){
 const {s,outline,solid,oval,dome,beam,skin,ring,far,near,fine}=k
 solid(outline,-s.depth,1.46,0x515557,0x788154)
 solid(outline,1.46,1.59,0xb7b4a8,0x798654)
 oval(-.38,3.12,-.38,.37,3.1,.34,0x614e3d,.61,false,7)
 if(far){dome(-.38,4.35,-.38,4.15,s.height-4.35,4.23,0x557443);return}
 // Closed, irregular crowns also have an underside at walking height.
 function crown(x,y,z,r,h,c){
  const band=(dy,w)=>ring((a,i)=>{
   const t=r*w*(1+.075*Math.sin(3*a+x)+.045*Math.cos(5*a+z))
   return [x+Math.cos(a)*t,y+h*(dy+w*.09*Math.sin(i*2+z)),z+Math.sin(a)*t*.93]
  },fine?11:8)
  skin([band(-1,0),band(-.51,.8),band(.11,1),band(.68,.67),band(1,0)],c)
 }
 crown(-.38,4.97,-.38,1.72,s.height-4.97,0x597e48)
 for(const [x,z,h,c] of [[1.02,.51,4.43,0x78994a],[-1.3,.89,4.66,0x456b43],[.34,-1.45,4.27,0x809651],[-1.77,-.92,4.14,0x5c773e]]){
  beam([-.38,2.68,-.38],[x,h,z],.14,0x695642)
  crown(x,h,z,1.32,1.25,c)
  if(near)crown(x+.38,h+.71,z-.16,.89,.8,0x729343)
 }
 elevations(k,outline,({l,panel,ledge,nx})=>{
  if(nx>.8)panel(l*.5,1.05,.4,.11,.032,0xffd796,true)
  if(!near)return
  for(let i=0;i<8;i++){
   const y=.16+i*.16
   panel(l/2,y,l,.012,.014,0x80827c)
   if(fine)for(let t=i%2?.2:.54;t<l;t+=.62)panel(t,y,.015,.16,.015,0x72756f)
  }
  ledge(l/2,1.48,l,.1,.11,0xbdb9ac)
 })
 for(let j=0;j<9;j++){
  const r=.51+.13*Math.sin(j*5)
  crown(-1.59+j*.52,1.71,1.91+.22*Math.sin(j*3.5),r,r*.83,j%2?0x658044:0x8d9e58)
 }
 for(let j=0;j<6;j++)crown(-2.48+.14*j,1.81,-2.1+j*.56,.55,.46+j%2*.2,j%2?0x80984f:0x48693c)
}

export function localModel(kit,s){
 const k=shell(kit,s)
 if(s.profile==='visitor')visitor(k)
 else if(s.profile==='sport')sport(k)
 else if(s.profile==='store')store(k)
 else if(s.profile==='brickRow'||s.profile==='brickVilla')brickHouse(k)
 else if(s.profile==='dormitory')dormitory(k)
 else if(s.profile==='blenheim')blenheim(k)
 else if(s.profile==='panelShed')panelShed(k)
 else if(s.profile==='panelYard')panelYard(k)
 else if(s.profile==='containerRow')containerRow(k)
 else if(s.profile==='greenBank')greenBank(k)
 else villa(k)
 k.flush()
}

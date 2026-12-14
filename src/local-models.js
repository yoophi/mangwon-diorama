import {daelimEnd,daelimPaint} from './daelim.js'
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
  const rise=near?1.22:1.35
  box(x,eaves+rise/2,z,Math.min(5,r),rise,Math.min(4,r),wall)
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
  draw({i,l,panel,ledge,nx:sign*v,nz:-sign*u})
 }
}

// Mangwon-ro 2-gil 59. The long +Z wall faces Heeujeong-ro 16-gil.
// The barred bottom row lights the basement, below the two storeys.
function brickRow(k){
 const {s,outline,join,solid,far,near,fine,box,beam}=k
 const plaster=0xdad4c9,dark=0x493f3c,brick=0x985340
 const deck=7.04,cap=7.35
 join(outline,outline,-s.depth,.48,0x968b7d)
 solid(outline,.48,deck,brick,0x719185)
 const heads=[-7.73,5.5]
 for(const x of heads){
  solid(rect(x,-1.55,3.06,3.62),deck,s.height-.16,0x946556)
  box(x,s.height-.08,-1.55,3.23,.16,3.78,x<0?0xb9b5a7:0x938e80)
  if(near){
   box(x,7.98,.29,1.01,1.81,.11,metal)
   box(x+.84,8.35,.3,.55,.39,.12,0x48585a)
  }
 }
 if(far)return
 // Split roof membrane and continuous coping, including the short returns.
 box(-6.3,deck+.018,1.41,10.4,.036,4.64,0x87947a)
 box(-.94,deck+.024,1.43,3.42,.048,4.58,0x886f61)
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
  const angle=Math.atan2(v-z,u-x),length=Math.hypot(v-z,u-x)
  box((x+u)/2,(deck+cap)/2,(z+v)/2,length+.12,cap-deck,.19,0x82766c,false,angle)
  if(near)box((x+u)/2,deck-.06,(z+v)/2,length+.08,.14,.28,plaster,false,angle)
 }
 const bays=[-10.07,-7.01,-4.47,-1.51,1.5,4.52,7.04,10.05]
 const widths=[2.16,2.19,2.22,2.19,2.23,2.16,2.21,2.15]
 const levels=[[.55,1.07],[2.84,1.33],[5.36,1.31]]
 const frames=[0xe5e2d8,0x594d48,0xb1a49a]
 const frameRows=[[0,0,0,0,0,1,1,1],[1,0,0,0,1,1,1,2],[0,0,2,1,0,1,0,0]]
 const panes=[0x516973,0x6e858d,0x46575e,0x819490]
 elevations(k,outline,({l,nx,nz,panel,ledge})=>{
  if(nz>.99){
   // Eight windows across, with mixed replacement frames and paired lintels.
   for(let j=0;j<bays.length;j++)for(const [f,[y,h]] of levels.entries()){
    const t=bays[j]+11.73,w=widths[j]
    const frame=frames[frameRows[f][j]]
    panel(t,y,w,h,.042,frame)
    panel(t,y+.082,w-.16,h-.16,.064,panes[(f*3+j)%4],true)
    if(!near)continue
    ledge(t,y-.018,w+.08,.087,.19,plaster)
    if(f===1&&[1,2,5,6].includes(j))ledge(t,y+h+.16,w+.09,.31,.11,0xc4baaa)
    const divisions=f===2&&j%3===0?3:2
    for(let i=1;i<divisions;i++)panel(t-w/2+w*i/divisions,y,.057,h,.092,frame)
    if(fine&&(f===0||f===1&&j===4||f===2&&j===3)){
     const color=f===0&&j<5?frames[0]:dark
     for(let i=-7;i<=7;i++)panel(t+i*w/16,y,.024,h,.121,color)
     panel(t,y+h*.47,w,.033,.135,color)
    }
   }
   if(!fine)return
   // Staggered masonry is baked into the opaque batch. Skip covered bricks.
   const shades=[0x935240,0x894737,0xad6851,0x915440,0x814939,0xa65e47]
   panel(l/2,.48,l,6.48,.009,0xb9907a)
   for(let row=0;row<56;row++){
    const y=.48+row*.116
    const band=levels.find(([b,h])=>y>=b&&y+.104<=b+h)
    for(let col=0;col<89;col++){
     const left=(col-(row%2)/2)*.27,right=Math.min(l,left+.257)
     const width=right-Math.max(0,left)
     if(width<=0)continue
     const t=right-width/2
     if(band&&bays.some((x,j)=>Math.abs(t-11.73-x)+width/2<widths[j]/2))continue
     const seed=(Math.imul(31*row+col*233,2654435761)>>>12)%shades.length
     panel(t,y,width,.104,.017,shades[seed])
    }
   }
  }else if(nz<-.99&&l>=4&&l<6){
   // The two projecting landings align with the rooftop structures.
   ledge(l/2,1.86,1.4,2.21,.16,dark)
   panel(l/2,1.24,1.14,1.49,.18,0x53626a,true)
   panel(l/2,4.1,1.61,1.68,.09,0x587580,true)
   if(near){
    ledge(l/2,3.12,2.18,.15,.74,stone)
    ledge(l/2,-.24,1.87,2.05,.54,stone)
    ledge(l/2,-.38,2,1.96,.91,0x9a9187)
   }
  }else{
   const count=Math.max(1,Math.round(l/3.45))
   for(let i=0;i<count;i++)for(const [y,h] of levels){
    const t=l*(i+.5)/count,w=Math.abs(nx)>.99?1.29:1.89
    panel(t,y,w,h,.036,plaster)
    panel(t,y+.09,w-.18,h-.18,.063,0x60747a,true)
    if(near)panel(t,y,.06,h,.081,dark)
   }
  }
 })
 if(!near)return
 for(const x of [-8.59,.02,8.53]){
  beam([x,-1,4.03],[x,7.17,4.03],.096,plaster)
  if(fine)for(const y of [1.7,4.63,6.8])box(x,y,4.04,.14,.065,.17,metal)
 }
 if(fine){
  box(-4.36,1.99,4.1,.93,.59,.42,0xd5cfc3)
  box(-4.49,2,4.32,.48,.46,.035,metal)
  for(let i=-2;i<=2;i++)box(-4.49,2+i*.08,4.35,.46,.02,.042,stone)
  beam([-3.85,1.96,4.08],[-3.85,7.34,4.08],.041,0x54453e)
  beam([-3.85,7.34,4.08],[-3.85,7.39,3.72],.041,0x54453e)
 }
}

function brickVilla(k){
 const {solid,outline,s,far,near,fine,glass,trim,box}=k
 const top=s.height-.35,brick=0x8a5040
 solid(outline,-s.depth,.55,0x887f77)
 solid(outline,.55,top,brick)
 solid(outline,top,far?s.height:s.height-.25,0x74635a,0x718681)
 if(far)return
 elevations(k,outline,({l,panel,ledge,nx,nz})=>{
  const side=Math.abs(nx)>.9,n=side?2:Math.max(1,Math.round(l/3.75))
  for(let j=0;j<n;j++){
   const t=(j+.5)*l/n
   for(let f=0;f<s.floors;f++){
    const small=side&&j===1,w=small?.84:Math.min(l/n*.69,1.84)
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
   }
  }
  if(near){
   ledge(l/2,s.height-.15,l,.3,.24,stone)
   if(l>6)ledge(.18,top/2,.095,top,.16,metal)
  }
  if(fine)for(let y=.7;y<top;y+=.16)panel(l/2,y,l,.012,.02,0xc58c72)
 })
 box(0,s.height-(near?.155:.13),-1.3,1.32,near?.21:.26,1.15,stone)
 if(near)box(0,s.height-.03,-1.3,1,.06,.86,metal)
}

function dormitory(k){
 const {s,solid,outline,box,far,near,fine,glass,trim}=k
 const stonework=0xe7dfd0,pier=0xbfaa88
 solid(outline,-s.depth,3.9,0x71675b)
 solid(outline,3.9,24.5,stonework,0xa49e90)
 solid(rect(-10.8,3,6,6),24.5,s.height-.16,stonework)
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
 box(0,s.height-(near?.104:.08),1.48,11.97,near?.112:.16,3.21,0xb6c0bd)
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
 if(near)for(let j=-10;j<=10;j++)box(j*.56,3.17,1.48,.047,.06,3.2,0x899c9e)
}

function containerRow({s,solid,outline,box,near,far,fine}){
 solid(outline,-s.depth,.19,0x918c81,0xaaa598)
 for(const side of [-1,1]){
  const x=side*3.39,c=side<0?0x577c92:0xd3d4c9
  box(x,1.52,0,6.63,2.67,2.9,c)
  box(x,s.height-(near?.08:.06),0,6.75,near?.08:.12,3,side<0?0x728e9d:0xb6b8af)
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
  for(let i=-10;i<=10;i++)box(x+i*.3,2.87,0,.065,.06,2.83,metal)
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

// Keep the courtyard cut and the two wings even at neighbourhood scale.
// Heights include the roof. Balconies and mullions only project at close range.
// Donggyo's south entrance. Local +Z faces the street, +X the gate.
function donggyoGate(k){
 const {s,solid,box,far,near,fine,glass}=k
 const brick=0x905744,cap=0xc7c2b3
 solid(s.outline,-s.depth,2.62,brick)
 box(0,2.71,0,9.48,.18,4.32,cap)
 box(1.95,3.05,.45,1.02,.5,.43,0xd4d2c8)
 if(far)return
 for(const x of [5.1,11.2]){
  box(x,.89,1.48,.91,3.58,.92,stone)
  box(x,2.73,1.48,1.02,.12,1.03,metal)
  for(const y of [1.12,1.88])box(x,y,1.48,.94,.12,.95,0x604d44)
 }
 box(4.63,1.35,-.23,.09,1.06,1.36,glass,true)
 for(const x of [-2.85,.68,3.22]){
  box(x,1.46,-2.06,1.76,1.18,.085,glass,true)
  if(near)box(x,1.46,-2.11,.065,1.18,.06,stone)
 }
 if(!near)return
 box(-2.7,1.17,2.07,1.28,2.32,.11,0x6b6158)
 box(-2.7,2.41,2.38,1.69,.09,.78,cap)
 box(2.55,1.94,2.08,1.72,.38,.09,0xb2a797)
 for(const x of [-4.46,-3.61,-1.82,.44,4.48])box(x,1,2.07,.21,3.2,.14,brick)
 if(!fine)return
 for(let i=-3;i<=3;i++)box(4.71,1.46,-.23+i*.19,.055,1.12,.035,stone)
 box(4.72,1.58,-.23,.05,.04,1.39,stone)
 box(1.85,3.05,.68,.49,.42,.05,metal)
 for(let i=0;i<5;i++)box(1.85,2.89+i*.08,.72,.49,.021,.035,cap)
 for(const x of [5.27,11.03]){
  for(const y of [.84,1.84])box(x,y,-.31,.08,.08,2.9,metal)
  for(let j=0;j<15;j++)box(x,1.36,1-j*.19,.045,1.45,.045,metal)
 }
}

function school(k){
 const {s,solid,near,fine,far,glass,wall,box}=k
 const media=s.profile==='mediaSchool',round=s.profile==='donggyo'
 const p=s.outline,h=s.height,top=h-(round?2.6:1.4)
 const brick=media?0xaa7658:round?0xc19571:0xc4876b
 solid(p,-s.depth,top,wall,round?0xd5d7d1:0x73a493)
 if(round){
  const arch=x=>Array.from({length:9},(_,i)=>[x,top+(near?2.47:2.6)*Math.sin(i*Math.PI/8),-9.7+i*2.44])
  k.skin([arch(-12.2),arch(25.9)],0xe5e7dd,false)
  for(const x of [-12.2,25.9]){
   const curve=arch(x)
   k.skin([curve.map(([x,,z])=>[x,top,z]),curve],metal,false)
  }
  if(near){
   for(const x of [-7,3,13,23])k.skin([arch(x),arch(x+.32)].map(row=>row.slice(2,7).map(([x,y,z])=>[x,y+.13,z])),metal,false)
   // Rolled silver cladding and round windows above the yard.
   const edge=x=>[[x,16.1,9.7],[x,16.4,10.84],[x,17,11.25],[x,20.4,11.25],[x,20.97,10.78],[x,21.12,9.21]]
   const a=edge(-12.2),b=edge(25.9)
   k.skin([a,b],0xd7d9d7)
   for(const side of [a,b])k.skin([side,side.map(([x,y])=>[x,y,9.2])],0xb7bdbd)
   for(let i=0;i<7;i++){
    const rim=(r,z)=>k.ring(t=>[-9.5+i*5.45+r*Math.cos(t),18.76+r*Math.sin(t),z],fine?20:12)
    const pane=rim(.55,11.3),center=[-9.5+i*5.45,18.76,11.3]
    k.skin([rim(.72,11.265),pane],metal,true)
    for(let j=0;j<pane.length;j+=2)
     k.quad(center,pane[j],pane[j+1],pane[(j+2)%pane.length],glass,true)
   }
   for(const u of [-5.5,16.5]){
    for(let i=0;i<9;i++)box(u+(i-4)*1.53,3.45,11.02,1.53,.16,2.36,i%2?0xdedbc3:0x557fb1)
    for(const dx of [-6.6,0,6.6])box(u+dx,1.05,11.98,.13,4.7,.13,metal)
   }
  }
 }else if(media){
  box(-16,h-.7,1,9,1.4,13,stone)
  box(15,h-.7,-9,8,1.4,11,stone)
 }else{
  box(2,h-.7,-19,22,1.4,9,0x95beb1)
  if(!far)for(let i=0;i<12;i++)box(-14+i*2.5,top+.21,19,2.27,.42,6,0x43637a)
 }
 if(far)return
 elevations(k,p,({l,panel,ledge})=>{
  if(l<3)return
  const step=top/s.floors,n=near?Math.max(1,Math.round(l/3.6)):1
  panel(.48,0,.88,top,.07,brick)
  for(let j=0;j<s.floors;j++){
   for(let i=0;i<n;i++){
    const x=.87+(i+.5)*(l-1)/n
    panel(x,j*step+.82,(l-1)/n*.85,step*.55,.11,glass,true)
    if(fine)panel(x,j*step+.82,.085,step*.55,.14,stone)
   }
   if(near)ledge(l/2,step*(j+1)-.2,l,.26,.24,brick)
  }
 })
 if(near&&!round){
  const [x,z]=media?[-21,-5]:[-12,28]
  box(x,3.5,z,media?6:9,.26,media?9:5,metal)
 }
}

function pavilion(k){
 const {s,solid,box,beam,skin,near,fine,far}=k
 const post=0x873f2d,tile=0x424958,green=0x34766b
 // Long stone piers face the river (+Z), a shorter rear plinth
 // carries the stair landing on the uphill side.
 solid(rect(0,-3.22,11.85,2.97),-s.depth,1.12,0xa69b89,stone)
 if(near)for(let i=0;i<6;i++){
  const h=1.92-i*.208
  box(3.61,(h-1)/2,-4.72-i*.38,2.13,h+1,.39,stone)
 }
 box(0,1.76,0,11.7,.36,9.25,post)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  if(far&&(!(i===0||i===3)||j===1))continue
  const x=i*3.7-5.55,z=(j-1)*4.24
  const foot=j===0?1.19:1.64
  box(x,(foot-s.depth)/2,z,.46,foot+s.depth,.46,0xc9c4b9)
  box(x,(foot+4.63)/2,z,.35,4.63-foot,.35,post)
  if(near){
   box(x,foot-.11,z,.59,.21,.59,stone)
   box(x,4.36,z,.82,.43,.84,green)
  }
 }
 box(0,4.54,0,12.5,.32,9.87,green)
 const course=(w,d,y,bend)=>[[-w,-d],[0,-d],[w,-d],[w,0],[w,d],[0,d],[-w,d],[-w,0]].map(([x,z])=>[x,y+(x&&z?bend:0),z])
 const rings=[course(7.52,5.8,4.56,.48),course(7.46,5.75,4.8,.49),course(5.48,3.63,5.16,.2),course(4.6,.13,6.69,0)]
 skin(rings,tile)
 box(0,6.77,0,9.54,.26,.36,0x343b46)
 if(far)return
 box(0,2.95,-1.32,3.6,2.06,4.87,0xe3cba2,true)
 for(const x of [-3.7,3.7])for(const sign of [-1,1]){
  box(x,3.8,sign*4.1,.29,.49,.29,0xffcf82,true)
  box(x,4.08,sign*4.1,.43,.09,.43,post)
 }
 for(const sign of [-1,1]){
  box(0,4.42,sign*4.97,12.6,.09,.13,0xbe813b)
  if(near)for(let x=-5.94;x<6.1;x+=.36){
   box(x,4.56+Math.abs(x)*.044,sign*5.28,.13,.12,.93,0x478578)
   box(x,4.56+Math.abs(x)*.044,sign*5.76,.14,.13,.05,stone)
  }
  box(0,4.12,sign*4.38,2.27,.64,.14,0x2c4850)
  for(const y of [2.12,2.73]){
   if(sign>0)box(0,y,4.48,11.75,.12,.12,post)
   else box(-1.69,y,-4.48,8.37,.12,.12,post)
   box(5.75*sign,y,0,.12,.12,8.96,post)
  }
  if(!near)continue
  for(let x=-5.5;x<=5.5;x+=.44)if(sign>0||x<2.55)box(x,2.42,sign*4.48,.074,.6,.074,post)
  for(let z=-4.2;z<=4.2;z+=.44)box(5.75*sign,2.42,z,.074,.6,.074,post)
  for(let x=-1.65;x<=1.65;x+=.31)box(x,2.95,-1.32+sign*2.45,.06,2.06,.07,post)
 }
 if(near)for(let i=0;i<8;i+=2)for(let j=1;j<3;j++)beam(rings[j][i],rings[j+1][i],.16,0x626876)
 if(fine)for(let x=-6;x<=6;x+=.27)for(const sign of [-1,1])
  beam([x,4.82+.49*Math.abs(x)/7.46,sign*5.75],[x*.74,6.7,sign*.13],.063,0x535964)
}

// The surveyed path crosses the long axis of the SE portal. Leave
// the taller middle bay open and step the tiled side roofs down.
function sammun({s,box,quad,beam,solid,far,near,fine}){
 const red=0x98422e,green=0x246c61,tile=0x414552
 solid(rect(0,0,9.34,4.7),-s.depth,.22,0xaaa398,stone)
 for(const x of [-4.42,-1.63,1.63,4.42]){
  for(const z of [-1.42,1.42]){
   box(x,1.58,z,.29,2.74,.29,red)
   if(near)box(x,.42,z,.52,.39,.52,0xb7b0a4)
  }
 }
 for(const x of [-3.15,0,3.15]){
  const w=x?1.68:1.87,h=x?3.82:5.2,d=x?2.74:3.3
  box(x,h-1.32,0,w*1.87,.37,3.58,green)
  box(x,h-.12,0,w*2,.24,.27,0x303540)
  if(x)box(x,1.31,0,2.78,2.19,.18,red)
  for(const side of [-1,1]){
   const edge=(u,z,y)=>[x+u,h-y,side*z]
   quad(edge(-w,0,.15),edge(w,0,.15),edge(w,d,1.31),edge(-w,d,1.31),tile)
   if(far)continue
   box(x,h-1.37,side*d,w*2,.17,.15,tile)
   if(x){
    for(const y of [.66,1.95])box(x,y,side*.13,2.62,.12,.08,0x572f29)
    if(near)for(let i=-5;i<=5;i++)box(x+i*.22,1.3,side*.105,.022,2.07,.03,0x743624)
   }else{
    box(0,3.59,side*1.79,1.48,.42,.08,0x233c44)
    for(const sign of [-1,1]){
     box(sign*1.64,3.31,side*1.42,.31,.88,.31,red)
     box(sign*1.27,3.26,side*1.42,.21,.38,.21,0xffce81,true)
    }
   }
   if(near)for(let i=-8;i<=8;i+=fine?1:2)
    beam(edge(i*w/8,.11,.18),edge(i*w/8,d,1.29),.069,0x656977)
  }
 }
}

function jwHouse(k){
 const {s,outline,solid,join,box,far,near,fine}=k
 const trim=0x433d3b
 solid(outline,-s.depth,.61,0x716968,stone)
 solid(outline,.61,8.84,0x904f3f,0x699686)
 join(outline,outline,8.84,s.height,trim)
 if(far)return
 elevations(k,outline,({l,panel,ledge,nz})=>{
  if(l<2.6)return
  const stair=l>14
  if(stair){
   panel(l/2,.66,2.38,8.14,.045,trim)
   panel(l/2,1,1.24,7.55,.08,0x53646b,true)
   if(near)for(let j=0;j<8;j++)panel(l/2,1+j,1.29,.07,.12,metal)
  }
  if(l<3)return
  for(let i=0;i<3;i++){
   const count=l>14?4:l>6?2:1,y=1.24+2.73*i
   for(let j=0;j<count;j++){
    const t=l*(j+.5)/count+(stair?j<2?-.55:.55:0)
    const w=Math.min(l/count-.85,i===2?2.63:1.97)
    panel(t,y-.08,w+.16,1.62,.05,trim)
    panel(t,y,w,1.46,.09,0x526570,(i+j)%3===1)
    if(near){
     ledge(t,y-.11,w+.26,.09,.19,stone)
     panel(t,y,.065,1.47,.12,metal)
     if(fine)panel(t,y+1.1,w,.05,.13,metal)
    }
   }
  }
  if(near&&nz<-.8)ledge(l/2,8.73,l,.14,.19,trim)
 })
 if(near){
  box(-.32,1.42,-2.84,1.86,2.42,.12,0x3e494e,true)
  box(-.32,2.68,-3.19,2.49,.14,1.16,metal)
 }
}

// The western half of the historic L-shaped trace is open ground today.
function gardenEdge({s,box,solid,far,near,fine}){
 const wall=0x97aaa9,rail=0x45453e
 solid(rect(1.51,-1.35,6.56,3.72),-s.depth,2.61,wall,0x858981)
 for(const sign of [-1,1]){
  box(1.51,2.96,-1.35+sign*1.8,6.58,.68,.12,rail)
  box(1.51+sign*3.22,2.96,-1.35,.11,.68,3.46,rail)
 }
 if(far)return
 for(const x of [-.62,1.5,3.62]){
  box(x,2.13,.52,.86,.43,.06,stone)
  box(x,2.13,.56,.71,.31,.04,0x455859,true)
  if(near)box(x,2.13,.59,.065,.34,.03,stone)
 }
 box(4.81,1.22,-1.5,.08,2.32,1.12,metal)
 if(!near)return
 for(let x=-1.7;x<4.8;x+=1.08)box(x,1.32,.514,.025,2.57,.012,metal)
 for(let x=-1.67;x<4.8;x+=fine?.18:.43)box(x,2.96,.526,.06,.63,.05,0x70604f)
 for(const x of [-4.9,-3.4,-1.9,-.4])box(x,.48,1.11,.07,1.68,.07,0x74925c)
 for(const y of [.38,.86,1.25])box(-2.65,y,1.11,4.55,.04,.04,0x6c8956)
}

function towers(k){
 const {outline:p,s,solid,curtain,far,box,near,wall,trim}=k
 const twin=s.profile==='prugio',office=s.profile==='seah',h=s.height
 const podium=twin?10:office?14:7
 solid(p,-s.depth,.44,metal)
 curtain(p,.44,podium,2,'grid',stone)
 // The twin blocks share one survey row. Preserve the notch on the south.
 if(twin){
  const plan=[[-17,-11],[-10,-15],[-3,-6],[9,-6],[9,3],[-3,3],[-11,18],[-19,14],[-11,-1]]
  for(const side of [-1,1]){
   const top=plan.map(([x,z])=>[side===-1?x-15:25-x,z+(side===-1?0:-21)])
   curtain(top,podium,h-4,35,'hotel',wall)
   solid(top,h-4,h,trim,0xb6b9af)
   if(!far)elevations(k,top,({l,ledge})=>{
    if(l>6)ledge(.36,(h+podium-.1)/2,.72,h-podium-.1,.45,0xe6e4d9)
   })
  }
  return
 }
 const body=office?p:rect(-2,0,50,26)
 const cap=office?rect(-3,1,24,26):rect(-2,0,46,22)
 curtain(body,podium,h-5,s.floors-3,office?'fins':'ribs',office?0x406071:metal)
 solid(cap,h-5,far||(!near&&!office)?h:h-.15,office?0x657b81:metal,office?0x89ab97:0xb4bab7)
 if(far)return
 elevations(k,body,({l,ledge})=>{
  if(l>6)ledge(l-.5,(h+podium-5.1)/2,.94,h-podium-5.1,.53,trim)
 })
 if(office){
  for(let i=0;i<7;i++)box(-11+i*3,h-.075,-6,2.74,.15,8,0x415668)
 }else if(near){
  for(const x of [-6,6])box(x,h-.075,0,.64,.15,9,trim)
  box(0,h-.075,0,11.36,.15,.62,trim)
 }
}

// Janus, Poeun-ro 49. Looking from the street (-Z), +X is on the left.
// Every two floors the north end steps back by one bay.
function cafeComma(k){
 const {s,outline:p,join,cap,quad,box,beam,far,near,fine}=k
 const white=0xf2f7ff,cobalt=0x1167da,ink=0x213343,deck=0xb8bfbe
 const right=p[2][0],start=p[3][0],front=p[2][1],bay=(right-start)/6,dy=s.height/6
 join(p,p,-s.depth,0,0x918e86)
 for(let tier=0;tier<3;tier++){
  const x=start+bay*tier,bottom=2*tier*dy,top=bottom+2*dy
  const ring=p.slice()
  ring[3]=[x,front]
  ring[4]=[x,p[4][1]]
  // Leave the entire street face open for the folded glass and blue reveals.
  for(let i=0;i<ring.length;i++){
   if(i===2)continue
   const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length]
   quad([a,bottom,b],[a,top,b],[c,top,d],[c,bottom,d],white)
  }
  if(tier===2)cap(ring,top,deck)
  else{
   const back=ring[4][1]
   cap([[x,front],[x+bay,front],[x+bay,back],[x,back]],top,deck)
   if(near){
    box(x+.14,top+.48,(back+front)/2,.07,.96,back-front-.26,0x9bbbc9)
    box(x+bay/2,top+.48,front+.14,bay-.24,.96,.07,0x9bbbc9)
   }
  }
  if(!far)elevations(k,ring,({i,l,panel,ledge})=>{
   if(i===1||i===2)return
   const count=i===3?2:Math.max(1,Math.round(l/3.6))
   for(let row=0;row<2;row++){
    const y=bottom+row*dy
    for(let j=0;j<count;j++){
     const t=(j+.5)*l/count,w=l/count-.6
     panel(t,y+.32,w,dy-.64,.04,ink)
     panel(t,y+.41,w-.18,dy-.82,.08,0x647e91,true)
     if(fine)panel(t,y+.41,.08,dy-.82,.12,ink)
    }
    if(near&&i!==3)ledge(l/2,y+dy-.1,l,.18,.24,white)
   }
  })
  for(let row=0;row<2;row++){
   const floor=tier*2+row,y=dy*floor,lo=y+(floor?.29:.08),hi=y+dy-.28
   function strip(a,b,u,v){
    quad([a,u,front],[a,v,front],[b,v,front],[b,u,front],white)
   }
   strip(x,right,y,lo)
   strip(x,right,hi,y+dy)
   for(let j=tier;j<6;j++){
    const a=start+bay*j,b=a+bay,l=a+(j===tier?.54:.31),r=b-(j===5?.54:.31)
    strip(a,l,lo,hi)
    strip(r,b,lo,hi)
    const entry=!floor&&j===3
    const deep=front+(floor?1.65:.67),shallow=front+(floor?.16:.67)
    if(far){
     quad([l,lo,front],[l,hi,front],[r,hi,front],[r,lo,front],0x365f91)
     continue
    }
    const pane=(t,h)=>[l+t*(r-l),h,deep+t*(shallow-deep)]
    for(const t of [0,1]){
     const u=t?r:l
     quad([u,lo,front],[u,hi,front],pane(t,hi),pane(t,lo),cobalt)
    }
    for(const h of [lo,hi])quad([l,h,front],pane(0,h),pane(1,h),[r,h,front],h===lo&&!floor?deck:cobalt)
    // Separate reflected sky from the warm ceiling without layering glass.
    const glass=entry?0xad8864:floor?0x8cb6d4:0x536d7e
    if(near&&floor){
     const a=pane(0,hi-.97),b=pane(1,hi-.17)
     quad(pane(0,lo),a,b,pane(1,lo),glass,true)
     quad(a,pane(0,hi),pane(1,hi),b,(j+floor)%3?0xffce92:0x4f7095,true)
    }else quad(pane(0,lo),pane(0,hi),pane(1,hi),pane(1,lo),glass,true)
    if(!near)continue
    for(const t of [0,entry?.61:.26,1])beam(pane(t,lo),pane(t,hi),.085,ink)
    if(entry)beam(pane(0,lo+2.51),pane(1,lo+2.51),.12,ink)
    if(fine){
     for(const h of [lo+.05,hi-.05])beam(pane(0,h),pane(1,h),.09,ink)
     if(entry)for(const t of [.28,.66])beam(pane(t,.86),pane(t,1.56),.055,0xcfb283)
     if(!entry&&floor<2&&j>0&&j<5){
      // Bookshelves seen through the lower windows.
      const shelf=(t,y)=>{const v=pane(t,y);v[2]-=.035;return v}
      for(let i=0;i<3;i++){
       const h=lo+.21+i*.36
       quad(shelf(.32,h),shelf(.32,h+.29),shelf(.93,h+.29),shelf(.93,h),0xbe956b,true)
      }
     }
    }
   }
  }
 }
 if(!fine)return
 // Small illuminated lettering over the third opening from the south.
 const letters={C:['111','100','100','100','111'],A:['111','101','111','101','101'],
  F:['111','100','111','100','100'],E:['111','100','111','100','111'],
  O:['111','101','101','101','111'],M:['10001','11011','10101','10001','10001']}
 let cursor=bay/2+1.6
 for(const char of 'CAFE COMMA'){
  const rows=letters[char]
  if(rows)rows.forEach((row,i)=>{
   for(const m of row.matchAll(/1+/g)){
    const r=cursor-m.index*.072,l=r-m[0].length*.072,h=dy+.18-i*.072
    quad([l,h-.072,front-.04],[l,h,front-.04],[r,h,front-.04],[r,h-.072,front-.04],0xfff1cb,true)
   }
  })
  cursor-=rows?(rows[0].length+1)*.072:.18
 }
}

function hallsAndShops(k){
 const {s,outline:p,solid,box,near,fine,far,glass,trim,wall}=k
 const {profile:id,height:h}=s
 const gym=id==='gym',check=id==='inspection',car=id==='carPort',hall=id==='assembly'
 const shed=id==='depot',market=id==='arcade',plaza=id==='royal'
 const top=h-(hall?6:gym?.55:check?2.2:plaza?1.7:.35)
 const tint=gym||check||id==='community'?0xd5d8cf:hall?0xc9b9a1:0x75a498
 solid(p,-s.depth,top,wall,tint)
 if(hall){
  const upper=rect(0,-5,21,19)
  solid(upper,top,h,0xc2ad90,0xb39b80)
  if(!far)box(0,h-1,4.62,19,1.4,.36,glass,true)
 }else if(check){
  // Recess the deck, never draw coincident panel and roof faces.
  solid(rect(0,-5,46,34),top,far?h:h-.24,stone,tint)
  if(!far)for(const [x,z,w,d] of [[-9,-11,5,11],[8,-17,4.5,10],[14,0,6,9]]){
   box(x,h-.165,z,w+.34,.15,d+.34,metal)
   box(x,h-.045,z,w,.09,d,0x425865)
  }
 }else if(plaza){
  const [x,z,r]=s.plant
  box(x,h-.85,z,r,1.7,r,stone)
 }else{
  const deck=gym&&!far||near&&id==='community'
  solid(p,top,deck?h-.14:h,trim,tint)
  if(gym&&!far)for(let i=0;i<15;i++)box(-12+i*2,h-.07,4.3,1.86,.14,5,0x3f6274)
 }
 if(far)return
 elevations(k,p,({l,nx,nz,panel,ledge})=>{
  if(l<2.5)return
  const bays=Math.max(1,Math.round(l/(check?6.9:shed?5.1:3.8)))
  const gate=check&&nx<-.9||shed&&nz<-.95
  const count=near||gate?bays:1
  if(gate){
   for(let i=0;i<count;i++){
    const x=(i+.5)*l/count
    panel(x,.12,l/count*.76,4.7,.09,0x344546,true)
    ledge(x,5.11,l/count*.87,.48,.39,check?blue:metal)
   }
   return
  }
  const floors=gym?2:shed?1:hall?3:s.floors||1,dy=top/floors
  for(let j=0;j<floors;j++){
   const tall=gym&&j===1||shed||check
   const y=tall?(j+1)*dy-2.34:j*dy+.68
   for(let i=0;i<count;i++){
    const x=(i+.5)*l/count
    panel(x,y,l/count*.81,tall?1.5:dy*.62,.11,glass,true)
    if(fine)panel(x,y,.091,tall?1.5:dy*.62,.15,metal)
   }
   if(near)ledge(l/2,(j+1)*dy-.19,l,.25,market?.77:.24,plaza?0x407677:trim)
  }
  if(near&&l>8&&(car||gym||market||plaza||hall)&&nz<-.5){
   ledge(l/2,2.94,5,.21,1.12,metal)
   panel(l/2,.04,3,2.76,.15,blue,true)
  }
 })
 if(near&&id==='community')for(let i=-16;i<=16;i++)box(i,h-.07,0,.18,.14,27,metal)
}

function riverHome(k){
 const {s,solid,far,near,glass,wall,trim}=k
 const p=far?k.outline:s.outline
 solid(p,-s.depth,s.height,wall,0x97887e)
 if(far)return
 elevations(k,p,({l,panel,ledge})=>{
  if(l<3)return
  const n=near?Math.round(l/3.7):1
  for(let j=0;j<14;j++){
   const y=j*s.height/14
   for(let i=0;i<n;i++)panel((i+.5)*l/n,y+.7,l/n*.79,1.63,.08,glass,true)
   if(near&&l>6)ledge(l/2,y+.44,l,.17,.4,trim)
  }
  if(l>6)ledge(.33,(s.height-.1)/2,.55,s.height-.1,.22,0xcda988)
 })
}

// The parcel feed assigns the parking structure's floor area to all six
// blocks. Use the individual register heights and the full surveyed returns.
function courtyardHomes(k){
 const {s,far,near,fine,solid,box,glass,trim}=k
 const ipark=s.profile==='ipark',p=far?k.outline:s.outline,h=s.height
 const top=h-(ipark?2.35:1.38)
 const [x,z,r]=s.plant
 const podium=ipark?3.2:2.8
 const roof=ipark?0xc9c8bb:0x76a592
 solid(p,-s.depth,top,ipark?0xe0dbcc:0xe3d6bc,roof)
 box(x,(h+top)/2,z,r*1.26,h-top,r,0xe2ddd2)
 if(far)return
 const bronze=ipark?0x8e7865:0x9f765f
 const step=(top-podium)/(s.floors-1)
 elevations(k,p,({l,panel,ledge,nx,nz})=>{
  const bays=Math.max(1,Math.round(l/(ipark?3.5:3.1)))
  panel(l/2,0,l,podium,.055,0x8b837a)
  if(l<3.25){
   panel(l/2,podium,l,top-podium,.076,bronze)
   if(fine)for(let j=0;j<s.floors-1;j++)panel(l/2,podium+j*step+.8,.57,1.13,.12,glass,true)
   return
  }
  const front=nz>.18||nx>.65
  if(near&&l>6){
   for(const end of [.27,l-.27])ledge(end,(top+podium-.1)/2,.51,top-podium-.1,.28,trim)
   if(front){
    panel(l/2,.1,2.34,2.42,.12,glass,true)
    ledge(l/2,2.68,3.2,.17,.86,bronze)
   }
  }
  for(let j=0;j<(near?s.floors-1:3);j++){
   const dh=near?step:(top-podium)/3,y=podium+j*dh
   for(let i=0;i<(near?bays:1);i++){
    const w=l/(near?bays:1),u=w*(i+.5)
    panel(u,y+dh*.19,w*(front?.79:.62),dh*.66,.095,glass,true)
    if(fine)panel(u,y+dh*.19,.09,dh*.66,.14,trim)
   }
   if(near&&front){
    panel(l/2,y+.08,l-.29,.32,.138,bronze)
    if(fine)ledge(l/2,y+.44,l-.22,.085,.3,trim)
   }
  }
  if(near)ledge(l/2,top-.23,l,.32,.23,trim)
 })
 if(near){
  box(x,h-.44,z,r*1.3,.15,r*1.03,bronze)
  for(const side of [-1,1])box(x+side*r*.24,top+.61,z+r*.512,r*.36,.62,.18,metal)
 }
}

// c:2680 is a tiny stepped roof in the alley, not the 13-storey
// Blenheim address associated with the source attributes (c:5401).
function alleyHouse({s,outline,join,box,quad,beam,wall,glass,far,near,fine}){
 const sheet=0x508faa,edge=0x396579
 const eaves=[[3.77,1.94],[3.77,-1.94],[-.98,-1.94],[-.98,-.62],[-3.77,-.62],[-3.77,1.94]]
 const top=(x,z,offset=0)=>[x,s.height-(z+1.94)*.14+offset,z]
 join(outline,outline,-s.depth,.36,0x998e81)
 for(let i=0;i<outline.length;i++){
  const j=(i+1)%outline.length,a=outline[i],b=outline[j],u=eaves[i],v=eaves[j]
  quad([a[0],.36,a[1]],top(...a,-.1),top(...b,-.1),[b[0],.36,b[1]],wall)
  quad(top(...a,-.1),top(...u,-.1),top(...v,-.1),top(...b,-.1),edge)
  quad(top(...u,-.1),top(...u),top(...v),top(...v,-.1),edge)
 }
 for(const [l,r,z] of [[-3.77,-.98,-.62],[-.98,3.77,-1.94]]){
  quad(top(l,z),top(r,z),top(r,1.94),top(l,1.94),sheet)
  if(fine)for(let x=l+.2;x<r;x+=.39)beam(top(x,z+.2,.006),top(x,1.91,.006),.034,0x70a7b9)
 }
 if(far)return
 // The lane-facing openings are inferred. The front row hides the facade.
 box(-.6,1.32,1.85,1.02,2.16,.12,0x755546)
 for(const x of [-2.37,1.85]){
  box(x,1.65,1.86,1.68,1.14,.12,glass,true)
  if(!near)continue
  for(const u of [-.84,0,.84])box(x+u,1.65,1.94,.065,1.17,.06,edge)
  for(const y of [1.04,2.26])box(x,y,1.94,1.8,.08,.16,stone)
 }
 if(!near)return
 box(-.6,1.91,1.93,.72,.57,.05,glass,true)
 box(-.6,2.54,2.05,1.44,.09,.58,edge)
 box(-.6,.04,2.02,1.25,.46,.52,stone)
 if(fine){
  box(0,2.96,1.95,7.55,.12,.12,metal)
  box(3.46,1.58,1.93,.095,2.78,.095,metal)
  box(-.23,1.16,1.96,.05,.21,.07,stone)
 }
}

// The retail frontage runs at an angle to the back of the parcel.
function daelimShops({s,outline,cap,join,quad,box,wall,trim,far,near,fine}){
 const [[x1,z1],,,[x0,z0]]=outline
 const angle=Math.atan2(z1-z0,x1-x0),c=Math.cos(angle),r=Math.sin(angle)
 const span=Math.hypot(x1-x0,z1-z0)
 const point=(u,y,v)=>[x0+u*c-v*r,y,z0+u*r+v*c]
 const unit=(u,y,v,w,h,d,color,lit=false)=>box(...point(u,y,v),w,h,d,color,lit,angle)
 const tile=0x886659
 join(outline,outline,-s.depth,.24,0x857c70)
 join(outline,outline,.24,3.46,wall)
 const inset=outline.map(([x,z])=>[x*.964,z*.79-.51])
 cap(inset,s.height,0xaaa592)
 join(outline,inset,3.46,s.height,tile)
 if(far)return
 const breaks=[.25,9.4,17.7,22.4,27.7,33.5,39.2,43.8,span-.28]
 const panels=[0x665091,trim,0xcac2af,0xeadfc7,0x5d826e,0xe4dfd3,0xb38a69,0xc9b996]
 for(let i=0;i<panels.length;i++){
  const a=breaks[i],b=breaks[i+1],w=b-a-.15,x=(a+b)/2
  unit(x,1.44,.04,w-.16,2.36,.12,i%2?0x536267:0x485854,true)
  unit(x,3.03,.13,w,.82,.3,panels[i])
  if(!near)continue
  unit(a,1.42,.1,.22,2.4,.32,trim)
  unit(x,-.18,.23,w,1.01,.51,stone)
  unit(x,2.33,.13,w-.22,.075,.11,metal)
  const n=Math.ceil(w/1.6)
  for(let j=1;j<n;j++)unit(a+.075+w*j/n,1.33,.15,.07,2.06,.09,metal)
  if(!i){
   unit(x+.8,3.04,.32,w*.55,.21,.1,0xa7c64b)
   unit(x,2.54,.55,w-.25,.095,1.12,metal)
  }else if(fine){
   unit(x,3,.31,w*.41,.13,.075,i===4?trim:0x655746)
   unit(a+.76,1.2,.22,.054,.42,.07,trim)
  }
 }
 if(fine)for(let i=1;i<6;i++){
  const t=i/6
  const at=(j,f)=>{
   const [x,z]=outline[j],[u,v]=inset[j]
   return [x+f*(u-x),3.48+1.04*f,z+f*(v-z)]
  }
  quad(at(3,t),at(0,t),at(0,t+.027),at(3,t+.027),0x735649)
 }
}

// West corner of parcel 496, two-storey brick ancillary building.
function daelimOffice(k){
 const {outline,s,solid,near,far,fine,box}=k
 solid(outline,-s.depth,.34,0x958b80,stone)
 solid(outline,.34,6.68,0x9c5946,0xa37863)
 solid(outline,6.68,s.height,0x566675,0x728a85)
 if(far)return
 elevations(k,outline,({i,l,panel,ledge})=>{
  if(l<4)return
  const n=i===3?3:2
  for(let j=0;j<n;j++){
   const t=(j+.5)*l/n,w=l/n-.94
   for(const y of [1.1,4.22]){
    const door=i===4&&j===1&&y<2
    panel(t,door?.32:y,w,door?2.42:1.5,.05,0x364951,true)
    if(near){
     panel(t,y,.08,1.5,.11,metal)
     ledge(t,y+1.55,w+.25,.1,.23,metal)
    }
   }
  }
  if(near)ledge(l/2,6.69,l,.2,.33,0x4a5c66)
  if(fine&&i===3)for(let j=0;j<26;j++)panel(l/2,.49+j*.23,l,.015,.025,0xb4735d)
 })
 if(near)box(1,2.95,5.59,3.6,.17,1.14,metal)
}

// 103 has a stepped skyline. The 21 flats suggest 9 + 12 floors.
// Keep the recess in the north elevation and use one continuous plinth.
function daelim103(k){
 const {s,outline,solid,box,quad,trim,far,near,fine}=k
 const [a,b,c,d,e,f,g,h]=outline
 const pitch=(s.height-1.5)/s.floors
 solid(outline,-s.depth,.31,0x959493)
 for(const [p,l,r,n,side] of [
  [[c,d,e,f,[-.1,6.33],[-.1,-4.95]],-13.25,-.1,9,-1],
  [[a,b,[-.1,-4.95],[-.1,6.33],g,h],-.1,13.2,12,1]
 ]){
  const top=pitch*n,x=(l+r)/2
  solid(p,.31,top,daelimPaint.wall,0xb7ac9a)
  for(const sign of [-1,1]){
   const z=sign*6.32,y=top+1.5
   quad([l,top,z],[r,top,z],[r,y,0],[l,y,0],daelimPaint.roof)
   const end=sign<0?l:r
   if(sign===side||side===1)quad([end,top,-6.32],[end,top,6.32],[end,y,.02],[end,y,-.02],0xc5b9aa)
  }
  if(far)continue
  box(x,top-.25,6.42,r-l,.34,.42,trim)
  for(const [offset,w] of [[-4.9,2.36],[0,5.31],[4.53,2.95]]){
   const u=x+side*offset
   if(!near){
    box(u,top/2,6.4,w,top-.9,.26,daelimPaint.glass,true)
    continue
   }
   for(let i=0;i<n;i++){
    const y=pitch*i
    box(u,y+1.48,6.42,w,1.96,.39,(i+side)%4?daelimPaint.glass:0x71949c,(i*3+side+Math.round(offset))%5!==0)
    box(u,y+.44,6.5,w+.11,.18,.71,0xc3c7c4)
    box(u,y+1.29,6.82,w,.065,.075,metal)
    for(let j=1;j<(w>4?4:2);j++)box(u-w/2+j*w/(w>4?4:2),y+1.5,6.65,.065,1.95,.08,trim)
    if(!fine)continue
    for(let v=-w/2;v<=w/2;v+=.32)box(u+v,y+.89,6.82,.032,.76,.038,metal)
    if(offset===0&&i%3!==1)box(u+1.96,y+.81,6.96,.86,.57,.49,stone)
   }
  }
  if(!near)continue
  for(let i=0;i<n;i++){
   const y=pitch*i+1.54
   for(const u of [x-3.4,x+.32,x+3.52])box(u,y,-6.22,2.06,1.28,.34,0x607c89,(i+Math.round(u))%3!==0)
  }
 }
 if(!far){
  // The numbered blank ends are distinct from the glazed balcony walls.
  elevations(k,outline,({i,l,panel})=>{
   if(i===4||i===6)daelimEnd(103,l,.31,pitch*(i===4?9:12),panel,near)
  })
 }
 if(near){
  // The entrance sits inside the 2.78 m recess, behind both wings.
  box(-.09,1.47,-5,2.12,2.4,.25,0x43616b,true)
  box(-.09,1.47,-5.16,.08,2.4,.12,metal)
  box(-.09,2.74,-5.7,2.6,.18,1.66,stone)
  box(-.09,-.26,-5.81,2.52,1.1,1.86,stone)
 }
}

// Alley along Donggyo-ro 8an-gil. Facade numbers refer to the oriented
// local rings in local-buildings.json, starting at the first vertex.
function donggyoLane(k){
 const {s,box,cap,solid,join,outline:p,far,near,fine}=k
 const {profile,height:h,floors}=s
 const office=profile==='donggyoOffice',mido=profile==='mido'
 const block=profile==='blockEight',dongin=profile==='dongin',gy=profile==='gyeongsu'
 const finish=office?0xc9c5bc:mido?0x96594c:gy?0xdedbd2:dongin?0xd1c7bf:0xb0a79c
 const trim=gy||block?0x393b3c:0xe2ddd3,frame=0x454746
 const roof=dongin?0x81a48c:office?0x568679:gy?0x8f9993:mido?0x887560:0x615956
 const top=h-(office?1.24:dongin?.87:gy?.64:.32),step=top/floors
 const [cx,cz,r]=s.plant
 if(far){
  solid(p,-s.depth,h,finish,roof)
  return
 }
 if(gy||office||dongin){
  // Recess the lobby, carrying the surveyed upper outline on piers.
  solid(rect(cx,cz,r*1.38,r*1.15),-s.depth,step,0x585756,frame)
  solid(rect(cx,cz,r*1.39,r*1.16),.36,step-.21,0x495c62,metal,true)
  for(const [x,z] of p){
   const u=x*.92+cx*.08,v=z*.92+cz*.08
   box(u,(step-s.depth)/2,v,.42,step+s.depth,.42,finish)
  }
  cap(p,step,0x8c8881)
  solid(p,step,top,finish,roof)
 }else{
  solid(p,-s.depth,.57,0x69635c,frame)
  solid(p,.57,top,finish,roof)
 }
 join(p,p,top,top+.24,trim)
 if(near){
  for(const [i,[x,z]] of p.entries()){
   const [a,b]=p[(i+1)%p.length]
   box((x+a)/2,top+.17,(z+b)/2,Math.hypot(a-x,b-z)+.04,.14,.16,trim,false,Math.atan2(b-z,a-x))
  }
 }
 // Keep the green roof decks open. Set the stair head and vents to
 // different sides according to the aerial silhouette of each roof.
 if(office){
  solid(rect(4.2,-2.86,4.14,4.44),top,h,0xd5d0c4,0xe2ded2)
  if(near)for(let j=0;j<3;j++)box(-6.2+j*1.34,top+.29,5.83,1.1,.58,1.2,metal)
 }else if(dongin){
  solid(rect(8.42,-1.63,4.48,2.64),top,h,0xb3ac9b,stone)
  if(near)box(-6.32,top+.16,1.46,1.28,.32,1.24,metal)
 }else if(gy){
  solid(rect(-2.72,-1.1,3.76,2.42),top,h,0x918e85,0xb7b6ac)
  if(near)for(let i=0;i<2;i++)box(.63+i*1.19,top+.21,2.97,.94,.42,.87,metal)
 }else if(mido){
  box(-.07,top+.16,-3.55,2.87,.32,2.02,metal)
  if(near)for(let j=0;j<4;j++)box(-3.28+j*1.12,top+.12,3.6,.86,.24,.76,0xaaa49a)
 }else{
  box(cx,top+.16,cz,r*.78,.32,r*.63,metal)
 }
 elevations(k,p,({i,l,panel,ledge})=>{
  const lane=gy&&i===6,front=office&&i===13
  if(office&&(i===1||i===14)){
   panel(l/2,step,l,top-step,.022,0xb7b9b4)
   if(fine)for(let t=.1;t<l;t+=.18)panel(t,step,.026,top-step,.041,0x9c9e99)
  }
  if(front){
   // Punched-out balconies on an otherwise blind concrete street wall.
   for(let f=1;f<floors;f++){
    const y=step*f
    panel(l/2,y,l,.06,.04,0x9c9993)
    panel(4.07,y+.2,3.35,step-.38,.06,0x4c4946)
    panel(4.46,y+.34,1.86,step-.66,.08,0x455257,f%2===1)
    if(near)for(let j=0;j<3;j++)ledge(4.07,y+.48+j*.34,3.41,.06,.23,metal)
    if(fine)for(let t=2.6;t<5.8;t+=.41)panel(t,y+.22,.038,.98,.24,metal)
   }
   if(near)ledge(3.56,step+.18,6,.34,1.12,stone)
   return
  }
  if(gy&&i===3){
   // The river view catches the broad white return beside a narrow sash.
   for(let f=1;f<floors;f++){
    panel(l-.81,f*step+.41,.78,step-.88,.048,frame)
    panel(l-.81,f*step+.47,.66,step-1,.072,0x505e65,f===2)
    if(fine)for(let j=0;j<16;j++)panel(l/2,f*step+j*step/16,l,.017,.027,0xbcb8af)
   }
   return
  }
  if(mido&&i===12){
   panel(l/2,.61,1.76,2.39,.06,0x3c4145,true)
   panel(l/2,3.2,.83,top-3.35,.09,0x556773,true)
   if(near)ledge(l/2,3.04,2.19,.18,.48,stone)
   return
  }
  if(l<2.55)return
  const count=lane?1:Math.max(1,Math.floor(l/(mido?2.18:office?3.9:2.85)))
  for(let f=gy||office||dongin?1:0;f<floors;f++){
   const y=step*f
   if(dongin&&near)panel(l/2,y+.16,l,.037,.024,0xa69e98)
   for(let j=0;j<count;j++){
    const t=lane?3.57:(j+.5)*l/count
    const width=Math.min(l/count-.6,block?2.58:office?2.42:lane?1.53:1.79)
    const bottom=y+(lane?.19:f===0?.91:.69),wh=step-(lane?.38:1.19)
    panel(t,bottom-.078,width+.16,wh+.15,.05,frame)
    panel(t,bottom,width,wh,.08,0x51636a,(f+2*j+i)%4===1)
    if(!near)continue
    ledge(t,bottom-.1,width+.22,.1,.19,trim)
    if(!lane)panel(t,bottom,.057,wh,.11,trim)
    if(lane||block||office)panel(t,bottom+wh*.72,width,.058,.12,trim)
    if(mido&&fine&&f===0)for(let u=-.44;u<=.44;u+=.11)
     panel(t+u*width,bottom,.028,wh,.17,stone)
   }
   if(near&&dongin&&l>4.4)for(const dy of [.33,.55])panel(.38,y+dy,.76,.105,.13,0x5e5854)
  }
 })
 if(gy){
  // Projecting black iron rails on the recessed entry corner.
  for(let f=1;f<floors;f++){
   const y=step*f
   box(3.03,y,-2.69,2.62,.15,1.34,stone)
   box(3.03,y+.96,-3.32,2.62,.06,.07,frame)
   if(near)for(let j=0;j<=13;j++)box(1.73+j*.2,y+.51,-3.32,.034,.94,.038,frame)
  }
 }
 if(mido&&near)for(const x of [-4.06,3.82])box(x,top/2,-4.93,.103,top,.105,stone)
}

// Hanseo Methodist Church, A only. Local +Z faces the west courtyard.
// The six tower openings are not storeys. Heights are photo estimates.
function hanseo(k){
 const {s,box,quad,solid,join,beam,near,fine,far}=k
 const brick=0x89574b,dark=0x724438,soffit=0xd6cbb2,edge=0x514441
 const west=5.89,east=-9.01,eave=10.5,ridge=12.55,peak=s.height-2.4
 const tower=[[7.13,4.28],[16.57,4.28],[16.62,8.84],[7.1,9.01]]
 solid(s.outline,-s.depth,.53,0xa69787,stone)
 solid(s.outline,.53,9.64,brick,0x91a8a6)
 solid(tower,9.64,peak-.22,dark,0x85746b)
 join(tower,tower,peak-.22,peak,edge)
 // Each end wall stops at the pitched roof above the main hall.
 const left=-16.77,right=7.08,mid=(east+west)/2
 for(const z of [east-.17,west+.17]){
  quad([left,eave,z],[right,eave,z],[right,ridge,mid],[left,ridge,mid],0x91c5cb)
  box((left+right)/2,10.04,z,right-left,.93,.17,soffit)
  if(near)for(let x=left+.24;x<right;x+=fine?.42:1.38)
   beam([x,eave+.025,z],[x,ridge+.025,mid],.043,0x79afb9)
 }
 for(const x of [-16.59,7.03]){
  const gable=[[east,9.63],[east,10.47],[mid,12.5],[west,10.47],[west,9.63]]
  for(const [i,[z,y]] of gable.slice(0,-1).entries()){
   const [b,h]=gable[i+1]
   beam([x,y,z],[x,h,b],.21,soffit)
  }
  // Two side-by-side trapezoids meet under the ridge.
  for(const z of [east,west])quad([x,9.63,z],[x,eave,z],[x,ridge,mid],[x,9.63,mid],brick)
 }
 // The flat south wing has a pale coping, separate from the gabled hall.
 if(near){
  box(11.75,9.79,east,9.42,.3,.21,soffit)
  box(16.43,9.79,-2.4,.2,.3,13.15,soffit)
  box(-4.83,10.47,east-.26,23.78,.15,.18,soffit)
 }
 box(-4.85,ridge+.045,mid,23.97,.14,.25,0x729da7)
 // Long white cross on the south return, visible above the parapet.
 box(16.73,17.91,6.73,.34,8.98,.42,0xf5eddb)
 box(16.73,21.32,6.73,.32,.39,2.62,0xf5eddb)
 if(far)return
 elevations(k,s.outline,({i,l,panel,ledge})=>{
  const opening=(t,y,w,h,lit)=>{
   panel(t,y-.095,w+.18,h+.19,.04,0x4c332c)
   panel(t,y,w,h,.064,0x424e58,lit)
   if(!near)return
   panel(t,y,.065,h,.087,edge)
   ledge(t,y-.08,w+.23,.085,.17,0x64463c)
   if(fine)ledge(t,y+h+.1,w+.24,.15,.18,dark)
  }
  if(i===0&&near){
   // The east alley faces the long wall. Brick piers flank recessed
   // pairs of casements, with lighter frames along the lowest row.
   const pitch=l/10
   for(let j=0;j<10;j++){
    const t=(j+.5)*pitch
    for(const [floor,y] of [1.24,4.67,7.92].entries()){
     const low=floor===0,h=low?1.02:floor===1?1.15:.9
     const w=low?1.14:1.38,frame=low?0xddd5c3:0x433536
     panel(t,y-.08,w+.16,h+.16,.05,frame)
     panel(t,y,w,h,.078,low?0x60706d:0x536475,(j+floor)%4===0)
     panel(t,y,.065,h,.107,frame)
     ledge(t,y-.14,w+.3,.12,.22,0x674138)
     ledge(t,y+h+.15,w+.32,.16,.2,dark)
     if(fine&&low&&j<=3){
      for(let k=-3;k<=3;k++)panel(t+k*.145,y,.031,h,.14,0x393537)
      panel(t,y+.47,w,.04,.16,edge)
     }
    }
    if(j)ledge(j*pitch,5.02,.48,9.07,.19,j%2?0x825143:0x805045)
   }
   ledge(l/2,.83,l,.14,.29,soffit)
   if(fine){
    for(const t of [pitch*2,pitch*8])ledge(t,5.09,.09,9.01,.27,metal)
    for(let j=0;j<47;j++)panel(l/2,.68+j*.19,l,.014,.022,0xaa7968)
   }
  }else if(i===0||i===2){
   const count=i===2?7:10
   for(let j=0;j<count;j++){
    const t=(j+.5)*l/count
    for(const [f,y] of [1.13,4.48,7.61].entries())
     opening(t,y,1.24,f===0?.96:1.15,(j+f+i)%4===0)
    if(near&&j)ledge(j*l/count,5.1,.22,9.22,.16,dark)
   }
   if(i===2)ledge(l/2,3.32,l,.17,1.05,0x51716c)
   if(fine)for(let j=0;j<47;j++)panel(l/2,.68+j*.19,l,.012,.021,0x9b6051)
  }else if(i===1){
   for(let j=0;j<6;j++)opening(1.45+j*2.38,.98,1.02,1.25,j%2===0)
   for(const t of [3.8,11.3])panel(t,4.56,.86,1.82,.08,t<5?0xa3564f:0x437771)
   if(near){
    ledge(l/2,6.21,l,.11,.12,edge)
    for(const t of [l/2-.95,l/2+.95])ledge(t,6.48,.13,1.28,.21,soffit)
   }
  }else if(i===4){
   // This edge runs from north to south.
   for(let j=0;j<6;j++)opening(l-2.05,4.7+j*2.59,1.03,.98,j===1||j===4)
   for(const t of [l-2.8,l-1.36])opening(t,.54,1.33,2.48,true)
   ledge(l-2.08,3.23,3.6,.2,1.42,edge)
   if(near){
    // The entrance is on the low corner, a metre below the datum.
    // Extend the stair base into the slope down to the courtyard.
    for(let j=0;j<10;j++){
     const top=.53-j*.17
     ledge(l-2.08,(top-1.85)/2,3.66,top+1.85,.71+j*.296,0xa99884)
    }
    for(const side of [-1,1]){
     beam([14.52,3.83,10.26],[14.52+side*1.78,3.34,10.26],.1,edge)
     box(14.52+side*1.68,1.49,10.18,.09,3.58,.09,edge)
    }
    panel(3.14,1.15,2.74,1.35,.065,0xe1d8c5)
    for(const y of [9.2,13.55,17.8])panel(l/2,y,l,.055,.054,0xad9079)
    if(fine)for(let j=0;j<99;j++)panel(l/2,.68+j*.192,l,.014,.022,0x9b6051)
   }
  }else if(i===5){
   for(const y of [1.06,4.3,7.48])opening(5.12,y,1.69,1.39,y>5)
  }
 })
 if(!near)return
 for(const y of [11.7,14.3,16.9]){
  box(7.072,y,6.63,.09,.66,1.23,edge)
  box(7.013,y,6.63,.05,.51,1.11,0x48545c,true)
 }
 hanseoLetters(beam,fine)
}

// Reuse the tower lettering on the north gable and entrance.
function hanseoLetters(beam,fine){
 const h=[[1,0,3,0],[0,1.2,4.2,1.2],[1,2.3,3.2,2.3,3.2,4.3,1,4.3,1,2.3]]
 const glyphs=[
  [...h,[6,0,6,5],[6,2.5,7.5,2.5],[1,5.5,1,7.2,6.5,7.2]],
  [[2.4,.4,2.4,2.6,0,6],[2.4,2.6,4.6,6],[4,3,6.5,3],[6.5,0,6.5,7.4]],
  [[0,.4,3.6,.4,3.6,3.7],[6,0,6,4],[6,2,7.4,2],[1,4.9,6,4.9,6,7.3,1,7.3,1,4.9]],
  [[0,.4,4,.4,4,3.1,.2,3.1,.2,6,4.5,6],[6.5,0,6.5,7.4]],
  [[.4,.6,6.2,.6,6.2,4.9],[0,6.3,7.2,6.3],[2,3.5,2,6.3],[4,3.5,4,6.3]],
  [...h,[2,4.3,2,6],[0,6,4.8,6],[6.2,0,6.2,7.4]]
 ]
 function sign(chars,at,width){
  chars.forEach((glyph,i)=>{
   for(const path of glyphs[glyph])for(let j=2;j<path.length;j+=2)
    beam(at(i,path[j-2],path[j-1]),at(i,path[j],path[j+1]),width,0xf3eddc)
  })
 }
 sign([0,1,2,3,4,5],(i,u,v)=>[10.54+u*.124,18.27-i*1.82-v*.135,9.038-u*.0022],.104)
 // 한서교회 reads toward +Z when facing the north end from -X.
 sign([0,1,4,5],(i,u,v)=>[-16.79,10.18-v*.083,-2.93+i*.74+u*.071],.068)
 if(fine)sign([0,1,4,5],(i,u,v)=>[13.14+i*.62+u*.062,4.19-v*.062,9.08],.058)
}

const localProfiles={donggyoGate,hanseo,gyeongsu:donggyoLane,blockEight:donggyoLane,mido:donggyoLane,donggyoOffice:donggyoLane,dongin:donggyoLane,
 sammun,jwHouse,gardenEdge,daelim103,daelimShops,daelimOffice,alleyHouse,ipark:courtyardHomes,hapjeongHome:courtyardHomes,mediaSchool:school,seongsan:school,donggyo:school,pavilion,riverHome,
 prugio:towers,seah:towers,hapjeong:towers,gym:hallsAndShops,depot:hallsAndShops,
 assembly:hallsAndShops,carPort:hallsAndShops,poeun:cafeComma,community:hallsAndShops,
 royal:hallsAndShops,inspection:hallsAndShops,arcade:hallsAndShops}

export function localModel(kit,s){
 const k=shell(kit,s)
 if(localProfiles[s.profile])localProfiles[s.profile](k)
 else if(s.profile==='visitor')visitor(k)
 else if(s.profile==='sport')sport(k)
 else if(s.profile==='store')store(k)
 else if(s.profile==='brickRow')brickRow(k)
 else if(s.profile==='brickVilla')brickVilla(k)
 else if(s.profile==='dormitory')dormitory(k)
 else if(s.profile==='blenheim')blenheim(k)
 else if(s.profile==='panelShed')panelShed(k)
 else if(s.profile==='panelYard')panelYard(k)
 else if(s.profile==='containerRow')containerRow(k)
 else if(s.profile==='greenBank')greenBank(k)
 else villa(k)
 k.flush()
}

import {rect,scale} from './tour-shell.js'

function cathedral(k){
 const {s,wall,roof,glass,trim,near,fine,far,box,beam,solid,oval}=k
 const {w,d,height:h}=s
 // National Heritage Service dimensions. The belfry is on the NW end (-X).
 const x=-w*.39
 box(0,6.6-s.depth/2,0,w*.91,13.2+s.depth,d*.61,wall)
 box(w*.185,7-s.depth/2,0,w*.19,14+s.depth,d*.96,wall)
 const cross=rect(0,0,w*.19,d*.61)
 solid(scale(cross,1,1,x),0,31,wall)
 const spire=rect(x,0,w*.195,d*.62)
 k.join(spire,scale(spire,.035,.035,x*.965),31,far?h:h-2,roof)
 for(const sign of [-1,1]){
  const z=d*sign
  const end=sign*w*.455
  k.quad([end,13,-.35*d],[end,13,.35*d],[end,23,.01],[end,23,-.01],wall)
  k.quad([-.43*w,13,.35*z],[.47*w,13,.35*z],[.47*w,23,0],[-.43*w,23,0],roof)
  const a=.185*w
  k.quad([a-.11*w,14,.48*z],[a+.11*w,14,.48*z],[a+.01,22,.48*z],[a-.01,22,.48*z],wall)
  k.quad([a-.113*w,14,sign*d*.485],[a,22,sign*d*.485],[a,22,0],[a-.113*w,14,0],roof)
  k.quad([a+.113*w,14,sign*d*.485],[a,22,sign*d*.485],[a,22,0],[a+.113*w,14,0],roof)
  if(far)continue
  const rose=(t,r)=>[a+r*Math.cos(t),13+r*Math.sin(t),.486*z]
  const circle=r=>k.ring(t=>rose(t,r),near?20:8)
  k.skin([circle(3.4),circle(2.8)],trim)
  k.skin([circle(2.8),circle(.01)],glass,true,true)
  for(let i=-1;i<=1;i++)box(a+i*3,5,.484*z,1.9,6.5,.42,glass,true)
  if(near)for(let i=0;i<8;i++)beam(rose(0,0),rose(i*Math.PI/4,2.9),.22,trim)
  box(x,24,.309*z,w*.125,7,.34,glass,true)
  for(const m of [-1,0,1])box(x+m*2.4,24,.317*z,.54,7.5,.54,wall)
  for(let i=0;i<8;i++){
   const u=w*(i-3.5)*.099
   box(u,6,.305*z,w*.032,7,.4,glass,true)
   box(u+w*.032,6,.31*z,.85,12,d*.065,trim)
   if(fine)for(const f of [-1,1])beam([u+w*.018*f,9.25,.32*z],[u,11,.32*z],.42,trim)
  }
 }
 if(!far){
  box(x,h-1.15,0,.36,2.3,.36,0xe7c385)
  box(x,h-.75,0,.36,.36,1.65,0xe7c385)
  const point=(t,r)=>[x-w*.096,14+r*Math.sin(t),r*Math.cos(t)]
  const ring=r=>k.ring(t=>point(t,r),12)
  k.skin([ring(3.25),ring(2.64)],trim)
  k.skin([ring(2.64),ring(.01)],glass,true,true)
  if(near)for(let i=0;i<8;i++)beam(point(0,0),point(i*Math.PI/4,2.64),.23,trim)
  box(x-w*.095,23,0,.98,7,8,glass,true)
  box(x-w*.095,5,0,1,9,5,0x533e33)
  for(const m of [-1,0,1])box(x-w*.103,23,m*2,.45,7.5,.35,trim)
  for(const y of [13,19,29,31])box(x,y,0,w*.205,.54,d*.64,trim)
  for(const f of [-1,1])for(const g of [-1,1]){
   const u=x+w*.09*f,v=d*.28*g
   box(u,15,v,1,31,1,trim)
   if(near)oval(u,33,v,1.94,5,1.94,roof,.01)
  }
 }
}

function traditional(k){
 const {s,near,far,box,trim,roof,wall,solid,outline,skin}=k
 const {w,d,height:h,tour:type}=s
 const museum=type==='pagoda',gate=type==='gate'
 function eaves(x,z,a,b,y,t){
  const n=far?2:near?10:4
  for(const f of [-1,1]){
   const row=(width,depth,high,up)=>Array.from({length:n+1},(_,i)=>{
    const u=2*i/n-1
    return [x+a*width*u,high+up*u**4,z+f*b*depth]
   })
   const edge=row(.5,.5,y,(t-y)*.19)
   skin([edge,row(.32,0,t,0)],roof,false)
   if(!far)skin([edge,row(.5,.5,y-(t-y)*.11,(t-y)*.19)],wall,false)
   const end=x+f*a*.5
   skin([[[end,y+(t-y)*.19,z-b*.5],[end,y+(t-y)*.19,z+b*.5]],
    [[x+f*a*.32,t,z-.01],[x+f*a*.32,t,z+.01]]],roof,false)
  }
 }
 if(museum){
  solid(outline,-s.depth,h*.21,0xc7b7a0,0xb8a88d)
  box(0,h*.23,0,w*.58,h*.17,d*.64,0xe3d1aa)
  if(!far)for(const f of [-1,1]){
   box(w*.35*f,h*.31,0,w*.21,h*.16,d*.5,0x945140)
   eaves(w*.35*f,0,w*.27,d*.56,h*.39,h*.57)
  }
  for(let i=0;i<5;i++){
   const y=h*(.35+i*.13),a=d*(.257-.029*i)
   box(0,y+.036*h,0,a*.69,h*.085,a*.69,0xb14e36)
   if(!far)box(0,y+.058*h,0,a*.83,h*.034,a*.83,wall)
   eaves(0,0,a,a,y+.067*h,y+.13*h)
  }
  if(!far)box(0,h*.33,0,d*.34,h*.056,d*.34,trim)
  return
 }
 solid(outline,-s.depth,h*.104,0xbab3a5)
 const y=h*(gate?.43:.15)
 box(0,(y+h*.66)/2,0,w*.76,h*.66-y,d*.71,0x865043)
 for(const f of [-1,1]){
  box(0,h*.61,d*.37*f,w*.9,h*.115,.67,wall)
  if(!far)for(let i=-3;i<=3;i++){
   box(w*i*.128,h*.336,d*.341*f,.57,h*.55,.63,0xab4934)
   box(w*i*.128,h*.567,d*.385*f,1.1,.51,1.46,trim)
  }
 }
 eaves(0,0,w,d,h*.67,h)
}

function arena(k){
 const {s,far,near,fine,solid,join,cap,skin,beam,ring,glass,roof,trim,wall}=k
 const {w,d,height:h}=s
 const closed=s.tour==='dome',m=far?12:near?56:22
 const at=(a,r,y)=>[w*Math.cos(a)*r/2,y,d*Math.sin(a)*r/2]
 const ellipse=r=>ring(a=>[w*Math.cos(a)*r/2,d*Math.sin(a)*r/2],m)
 const row=(r,y,amplitude=0)=>ring(a=>at(a,r,h*(y+amplitude*Math.cos(a*2))),m)
 const outer=ellipse(.96)
 join(ellipse(.89),outer,-s.depth,h*.56,wall)
 if(!far){
  join(ellipse(.944),ellipse(.965),h*.32,h*.48,glass,true)
  for(let i=0;i<m;i++){
   const a=i*Math.PI*2/m
   beam(at(a,.9,0),at(a,.97,h*.58),near?.91:1.4,trim)
  }
 }
 if(closed){
  skin([row(.99,.54),row(.92,.76),row(.62,.91),row(.16,1)],roof)
  cap(ellipse(.16),h,glass)
  if(near)for(let i=0;i<m;i+=2){
   const a=i*Math.PI*2/m
   beam(at(a,.92,h*.76),at(a,.62,h*.915),.35,trim)
  }
  return
 }
 skin([row(.96,.56),row(1,.87,.13),row(.89,.85,.12),row(.75,.7,.11)],trim)
 skin([row(.95,.56),row(.64,.1)],0x537e89)
 solid(ellipse(.648),-s.depth,h*.102,0xa36148,0xb06854)
 cap(ellipse(.515),h*.108,0x6b9956)
 if(near){
  for(let i=0;i<9;i++)skin([row(.65+i*.033,.12+i*.049),row(.654+i*.033,.123+i*.049)],i%3?0x89a4ab:0xc4c4ad)
  const pitch=rect(0,0,105,68)
  cap(pitch,h*.116,0x5a9949)
  function line(x1,z1,x2,z2){
   beam([x1,h*.12,z1],[x2,h*.12,z2],.29,trim)
  }
  for(let i=0;i<4;i++)line(...pitch[i],...pitch[(i+1)%4])
  line(0,-34,0,34)
  for(const f of [-1,1]){
   line(f*36,-20.16,f*36,20.16)
   for(const z of [-20.16,20.16])line(f*36,z,f*52.5,z)
  }
  const circle=r=>ring(a=>[r*Math.cos(a),h*.12,r*Math.sin(a)],24)
  skin([circle(9),circle(9.3)],trim)
  if(fine)for(let i=0;i<m;i++){
   const a=2*Math.PI*i/m,c=Math.cos(a*2)
   beam(at(a,.75,h*(.7+.11*c)),at(a,1,h*(.86+.13*c)),.44,0x939a9e)
  }
 }
}

function civic(k){
 const {s,near,far,wall,glass,trim,roof,box,skin,beam,outline,solid,curtain}=k
 const {w,d,height:h,tour:type}=s
 if(type==='wave'||type==='church'){
  const church=type==='church'
  solid(outline,-s.depth,h*.1,wall)
  if(church){
   curtain(rect(0,-.16*d,w*.85,d*.52),h*.1,h*.75,9)
   for(const sign of [-1,1]){
    const path=f=>[w*sign*(.08+.41*f),d*(.09+.38*f*f)]
    const m=far?4:near?25:9
    const row=(t,off)=>Array.from({length:m+1},(_,i)=>{
     const f=i/m,[x,z]=path(f)
     return [x,h*(.1+t*(.9-.4*f)),z-off*d]
    })
    skin([row(0,0),row(1,0),row(1,.36),row(0,.36)],wall,false)
    if(near)for(let i=1;i<m;i++){
     const [x,z]=path(i/m)
     beam([x,h*.1,z],[x,h*(.99-.4*i/m),z],.42,trim)
    }
   }
   return
  }
  curtain(rect(0,-d*.18,w*.92,d*.59),h*.1,h*.905,12)
  const m=far?6:near?30:14
  const curve=(u,v)=>[w*u,h*(.1+v*(.86+.04*Math.cos(6*Math.PI*u))),d*(.18+.12*Math.sin(u*7)+.25*v**3)]
  const row=v=>Array.from({length:m+1},(_,i)=>curve(i/m-.5,v))
  const rows=[0,.32,.64,.83,1].map(row)
  skin(rows,glass,false,true)
  skin([row(1),row(1).map(([x,y])=>[x,y,-d*.47])],roof,false)
  for(const f of [-1,1]){
   const side=rows.map(r=>r[f<0?0:m])
   skin([side,side.map(([x,y])=>[x,y,-d*.47])],wall,false)
  }
  if(!far){
   for(let i=0;i<=m;i++)for(let j=1;j<rows.length;j++){
    const [x,y,z]=rows[j][i]
    beam(rows[j-1][i],[x,Math.min(y,h-.24),z],.39,trim)
   }
   if(near)for(let j=1;j<=12;j++)skin([row(j/12),row(j/12-.008)].map(r=>r.map(([x,y,z])=>[x,y,z+.16])),wall,false)
  }
  return
 }
 const memorial=type==='memorial'
 solid(outline,-s.depth,h*.081,wall,trim)
 const z=memorial?-d*.23:-d*.1
 const depth=memorial?d*.48:d*.64
 box(0,h*.46,z,w*.83,h*.57,depth,wall)
 const front=z+depth*.5
 box(0,h*.39,front+d*.035,w*.83,h*.62,d*.077,0x384349,true)
 box(0,h*.122,z+d*.05,w*.89,h*.112,depth+d*.15,wall)
 const columns=memorial?19:13
 if(!far)for(let i=0;i<columns;i++){
  const x=w*.81*(i/(columns-1)-.5)
  box(x,h*.415,front+d*.084,w*.024,h*.61,d*.046,trim)
  if(near)box(x,h*.682,front+d*.084,w*.039,h*.053,d*.058,wall)
 }
 box(0,h*.74,z+d*.05,w*.99,h*.093,depth+d*.164,wall)
 box(0,h*.805,z+d*.05,w,h*.044,depth+d*.18,memorial?roof:0x54483d)
 box(0,h*.905,z,w*(memorial?.19:.45),h*.19,d*.34,wall)
 if(!memorial&&!far){
  box(0,h*.965,z,w*.47,h*.037,d*.355,roof)
  box(0,h*.731,front+d*.135,w*.995,h*.047,.62,0x635145)
  for(let i=-20;i<=20;i++)box(w*i*.024,h*.732,front+d*.139,.45,h*.053,.65,0xd8b279)
  if(near)for(let i=-14;i<=14;i++)box(w*i*.031,h*.827,z+d*.05,.37,.27,depth+d*.163,roof)
 }
 if(near)for(let j=0;j<10;j++)box(0,h*(.158-.008*j),front+d*(.125+.012*j),w*.58,h*.019,d*.015,j%2?trim:wall)
}

export const halls={cathedral,pagoda:traditional,gate:traditional,temple:traditional,dome:arena,stadium:arena,
 wave:civic,church:civic,colonnade:civic,memorial:civic}

// Surveyed outlines, inferred upper floors. All parts stay in site-local metres.
import {shell,rect,reduce} from './tour-shell.js'
import {hallSign} from './hall-sign.js'

// Local right / outside axes of one elevation, including oblique wings.
function frontage(kit,[[x,z],[u,v]]){
 const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
 const point=(a,h,r)=>[(x+u)/2+dx*a-dz*r,h,(z+v)/2+dz*a+dx*r]
 const block=(a,y,r,w,h,d,c,lit=false)=>kit.box(...point(a,y,r),w,h,d,c,lit,Math.atan2(dz,dx))
 return {length,point,block}
}

function entrance(m,step){
 const {s,wall,trim,glass,near,fine}=m
 const front=frontage(m,s.door),{length}=front
 const grade=(s.entry??s.ground)-s.ground
 const block=(x,y,...rest)=>front.block(x,grade+y,...rest)
 const point=(x,y,z)=>front.point(x,grade+y,z)
 const w=Math.min(17,length*.72),h=Math.max(3.7,Math.min(5.2,step*1.12))
 const depth=s.depth+grade
 const c=s.facade==='portal'?0x26618b:0x284653
 block(0,h/2,.48,w,h,1.2,c)
 block(0,h,2,w+1,.56,4.5,s.facade==='portal'?c:trim)
 if(!near)return
 for(const side of [-1,1]){
  block(w*.43*side,(h-depth)/2,3.45,.65,h+depth,.68,wall)
  block(w*.17*side,h*.42,1.14,w*.32,h*.81,.15,glass,true)
 }
 // Extend the stone steps down through the grade on sloping sites.
 for(let i=0;i<3;i++)block(0,.42-i*.21-depth/2,2+i*.62,w+1,.6+depth,2.4,trim)
 if(!fine)return
 for(let i=-2;i<=2;i++)block(i*w*.16,h*.43,1.26,.11,h*.82,.12,trim)
 const name=s.name.split(' ')[0],size=Math.min(1.36,w*.88/name.length)
 block(0,h+.23,4.26,w+1,size*1.36,.2,c)
 hallSign(name,size,(a,b,d,e)=>m.quad(...[a,b,d,e].map(([x,y])=>point(x,h+.23+y,4.38)),0xfff5dd,true))
}

// Secondary facade elements have depth and cast their own shadows.
function elevation(m,b,t,n){
 const {s,wall,glass,trim,near,fine,beam}=m
 const {length:w,block,point}=frontage(m,s.face)
 const h=t-b,y=(t+b)/2,step=h/n
 function bars(count,thick,depth,color){
  for(let i=0;i<=count;i++)block(w*(i/count-.5),y-.065,.21,w*thick/count,h-.13,depth,color)
 }
 function frame(color,depth=1){
  for(const sign of [-1,1])block(sign*(w/2-.55),y,.3,1.1,h,depth,color)
  block(0,t-.67,.34,w,1.34,depth,color)
 }
 function bands(color,thick=.24){
  for(let i=1;i<n;i++)block(0,b+step*i,.22,w,step*thick,.72,color)
 }
 switch(s.facade){
  case 'ribs': { // Mapo: long, rising row of metal sunshades above the lobby
   const count=near?Math.round(w/2.25):13
   for(let i=0;i<=count;i++){
    const rise=1.8*i/count
    block(w*(i/count-.5),y+rise/2,.52,.42,h+rise,1.48,trim)
   }
   beam(point(-w/2,t,.52),point(w/2,t+1.8,.52),.52,trim)
   if(near)bands(wall,.12)
   break
  }
  case 'portal': { // set deep rectangular openings into a stone surround
   const count=Math.max(3,Math.round(w/4.1))
   frame(wall)
   if(!near)break
   bands(wall,.48)
   bars(count,.27,.88,wall)
   for(let j=0;j<n;j++)for(let i=0;i<count;i++){
    const a=w*((i+.5)/count-.5),k=b+step*(j+.5)
    block(a,k,.48,w/count*.76,step*.6,.21,0x495357)
    block(a,k,.61,w/count*.68,step*.52,.1,0x668188,true)
    if(fine)block(a,k-step*.28,.79,w/count*.79,.17,.65,trim)
   }
   break
  }
  case 'sail':
   for(const side of [-1,1]){
    beam(point(side*(w*.5-6),b,.66),point(side*(w*.5+2),t,.66),1.6,trim)
    if(near)for(let i=1;i<5;i++)beam(point(side*(w*.5-6-i*1.2),b,.6),point(side*(w*.5+2-i*1.2),t,.6),.24,trim)
   }
   block(0,t-.56,.4,w+8,.96,7.4,0x395363)
   break
  case 'twin':
   block(-w*.22,y-.11,.2,5,h-.22,.62,0x3c5363)
   for(const a of [-1,1])block(-w*.22+a*2.2,y,.56,.46,h,.38,trim)
   if(near)bars(24,.09,.56,trim)
   break
  case 'screen':
   if(near){
    bars(35,.066,1.3,0x89aaa5)
    for(let j=1;j<n*2;j++)block(0,b+step*j/2,.89,w,.12,.15,0x9dbbb6)
   }else frame(trim)
   break
  case 'stack':
   block(0,y,.22,w*.96,h-.6,.48,0x4f9598,true)
   bands(0x456b72,.12)
   if(near)bars(12,.045,.71,wall)
   break
  case 'pleats':
   frame(trim)
   bars(near?24:10,.18,1.3,trim)
   for(let j=3;j<n;j+=3)block(0,b+j*step,.79,w,.42,.52,trim)
   break
  case 'spine':
   if(s.key==='seocho')bars(near?10:6,.49,1.33,wall)
   else{
    block(0,y-.11,.47,w*.13,h-.22,.75,0x6da3bd,true)
    for(const a of [-1,1])block(a*w*.074,y,.52,1.2,h,.97,trim)
    if(near)bands(0xa3afa9,.14)
   }
   break
  case 'bridge': {
   const span=w*.29,c=s.key==='seongbuk'?0xa66553:0x344451
   block(0,b+h*.39,.33,span,h*.77,.44,0x29404a)
   if(near){
    for(let j=-3;j<=3;j++)block(j*span*.15,b+h*.27,.64,.17,h*.54,.26,0x617581)
    for(let j=1;j<=5;j++)block(0,b+h*j*.09,.64,span,.16,.26,0x617581)
   }
   block(0,b+h*.77,1.14,span,h*.46,2.3,c)
   for(let j=0;j<4;j++)block(0,b+h*(.604+j*.113),2.33,span*.96,h*.05,.18,glass,true)
   if(near)for(const a of [-1,1])block(a*span*.52,y,.77,.62,h,2.4,wall)
   break
  }
  case 'crown':
   block(0,t-1.7,1,w+6,3.4,4,trim)
   bars(near?10:5,.18,.88,trim)
   break
  case 'frame':
   frame(trim,1.9)
   if(near)bands(trim,s.key==='songpa'?.49:.17)
   break
  case 'bands':
   if(s.key==='gangnam'){
    block(0,y-.11,.16,w,h-.22,.32,0x478a82,true)
    bars(12,.15,.94,0xd1c685)
   }
   bands(wall,.31)
   if(near)frame(wall)
   break
  case 'lintel':
   block(0,t-step*.42,.25,w,step*.84,.62,wall)
   if(near)bands(wall)
   break
  case 'rotunda':
   block(0,y,.3,3.1,h,.78,trim)
   if(near)bars(9,.19,.85,wall)
   break
  case 'terraces':
   frame(wall)
   bands(trim,.14)
   if(near)for(let j=0;j<3;j++){
    const a=w*(.13-j*.09),y=b-j*step
    block(a,y,3.2,w*.49,.88,7,trim)
    block(a,y+.72,6,w*.48,.76,1.2,0x769757)
   }
   break
  case 'atrium':
   block(0,t-step*.9,.59,w,step*1.45,1.63,trim)
   if(near)bands(wall,.32)
   break
  case 'trellis': // Gangdong: crossing brise-soleil, clipped to two wedges
   for(const a of [-1,1])for(let i=0;i<7;i++){
    const x=w*(.05+i*.065),rise=Math.min(h*.8,(w*.49-x)*1.3)
    for(const sign of [-1,1]){
     const u=point(a*x,t-2,1),v=point(a*(x+rise/1.3),t-2-rise,1)
     if(sign>0)beam(u,v,.42,trim)
     else beam([u[0],v[1],u[2]],[v[0],u[1],v[2]],.31,wall)
    }
   }
   break
 }
}

export function boroughModel(kit,s){
 const m=shell(kit,s)
 const {wall,roof,trim,far,near,outline,solid,curtain,box,oval}=m
 const {height,floors,podium,facade}=s
 const p=s.tower?reduce(s.tower,far?10:near?100:18):outline
 const [x,z,r]=s.plant
 const crown=facade==='ribs'?2.4:Math.min(3,height*.075)
 const t=height-crown,step=t/floors,b=step*podium
 solid(outline,-s.depth,.42,0x908579,wall)
 if(podium)curtain(outline,.4,b,podium,s.style==='grid'?'grid':'panes',wall)
 curtain(p,podium?b:.4,t,floors-podium,s.style)
 if(facade==='atrium'){
  // Recessed roof court inside a broad square cornice.
  const w=s.w+2,d=s.d+2
  solid(rect(0,0,w,d),t-.58,t+.16,trim,0x65716c)
  for(const a of [-1,1]){
   box(a*w*.33,t+crown/2,0,w*.34,crown,d,wall)
   box(0,t+crown/2,a*d*.33,w*.32,crown,d*.34,wall)
  }
 }else if(facade==='rotunda'){
  oval(x,t+crown/2,z,1.15*r,crown,1.15*r,wall,1,false,far?8:32)
 }else{
  const w=Math.min(22,r*1.32),d=Math.min(12,r*.78)
  const cap=near?height-.48:height
  box(x,(t+cap)/2,z,w,cap-t,d,roof)
  if(near){
   box(x,cap,z,w+.46,.23,d+.46,wall)
   for(let i=-1;i<=1;i++){
    const a=x+i*w*.29
    box(a,height-(m.fine?.27:.24),z,d*.39,m.fine?.42:.48,d*.51,0x536670)
    if(m.fine)for(let j=-2;j<=2;j++)box(a,height-.04,z+j*d*.1,d*.39,.08,.13,trim)
   }
  }
 }
 if(!far){
  // Parapets and podium fascias follow the same surveyed setbacks as the walls.
  if(near){
   for(const [path,y] of (podium?[[outline,b],[p,t]]:[[p,t]])){
    for(let i=0;i<path.length;i++){
     const edge=frontage(m,[path[i],path[(i+1)%path.length]])
     if(edge.length<.45)continue
     edge.block(0,y-.12,.16,edge.length,.51,.53,trim)
     if(m.fine&&y===t&&facade!=='atrium'){
      edge.block(0,y+.61,0,edge.length,.12,.19,wall)
      const n=Math.ceil(edge.length/3)
      for(let j=0;j<n;j++)edge.block(edge.length*(j/n-.5),y+.31,0,.11,.64,.11,wall)
     }
    }
   }
  }
  elevation(m,podium?b:.4,t-.12,floors-podium)
  entrance(m,step)
 }
 m.flush()
}

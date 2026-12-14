// Mangwon 1st Daelim. Colours and offsets are photo estimates in metres.
// 103 stays in the landmark batch. 101, 102 and 104 keep their apartment IDs.
export const daelimNumbers={'apt-33875716':101,'apt-33875715':102,'apt-34097361':104}
export const daelimPaint={wall:0xedeff2,band:0x98adbf,skirt:0x8398aa,glass:0x88abb0,roof:0x9a7970}

const mix=([x,z],[u,v],t=.5)=>[x+(u-x)*t,z+(v-z)*t]
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// Normalised coordinates on a gable end. Draw numbers as untextured strokes
// so the apartment and landmark renderers share the same artwork.
export function daelimEnd(no,width,base,top,panel,detail){
 const mid=width/2,band=width*.42,h=top-base
 panel(mid,base,band,h,.045,daelimPaint.band)
 panel(mid,base,width-.12,h*.24,.07,daelimPaint.skirt)
 if(!detail)return
 const segments=['abcdef','bc','abdeg','abcdg','bcfg']
 const strokes={a:[0,2,1,.16],b:[.5,1.5,.16,1],c:[.5,.5,.16,1],
  d:[0,0,1,.16],e:[-.5,.5,.16,1],f:[-.5,1.5,.16,1],g:[0,1,1,.16]}
 for(const ratio of [.32,.78]){
  for(const [i,n] of [...String(no)].entries())for(const key of segments[n]){
   const [x,y,w,d]=strokes[key],scale=Math.min(.65,band/5.1)
   panel(mid+((i-1)*1.54+x)*scale,base+h*ratio+y*scale,w*scale,d*scale,.11,0xffffff)
  }
 }
}

// Corners are ordered along the balcony face, then back in reverse.
// The two cut lines on 104 run between the surveyed vertices. Together
// the three wings retain the re-entrant courtyard and the rear doorway.
export function daelimWings(p,a){
 const no=daelimNumbers[a.id]
 if(no===101)return [{ring:[p[2],p[3],p[0],p[1]],floors:a.f}]
 if(no===102)return [{ring:p,floors:a.f}]
 if(no!==104)return []
 const split=mix(p[3],p[4],.5),rear=mix(p[10],p[9],.615)
 const corner=mix(p[3],p[4],.179)
 // Two flats per landing. 15 + 18 + 15 is an estimate from 96 flats.
 return [
  {ring:[p[0],p[1],p[2],p[3],corner,p[10],p[11]],floors:15,west:true},
  {ring:[corner,split,rear,p[10]],floors:a.f,centre:true},
  {ring:[split,...p.slice(4,10),rear],floors:15,east:true}
 ]
}

export function daelimBlocks(p,a){
 return daelimWings(p,a).map(({ring,floors,west})=>{
  const angle=Math.atan(Math.tan(a.angle))+(west?Math.PI/2:0)
  const c=Math.cos(angle),s=Math.sin(angle)
  const us=ring.map(([x,z])=>x*c+z*s),vs=ring.map(([x,z])=>z*c-x*s)
  const u=(Math.max(...us)+Math.min(...us))/2,v=(Math.max(...vs)+Math.min(...vs))/2
  return [u*c-v*s,u*s+v*c,Math.max(...us)-Math.min(...us),Math.max(...vs)-Math.min(...vs),angle,
   (a.h-1.5)*floors/a.f+1.5]
 })
}

export function daelimApartment(p,a,wall,cap,detail){
 const no=daelimNumbers[a.id],paint=daelimPaint,pitch=(a.h-1.5)/a.f
 for(const {ring,floors,west,centre,east} of daelimWings(p,a)){
  const deck=a.y+pitch*floors,top=deck+1.5
  const [l,r]=ring,backL=ring.at(-1),backR=west?ring[4]:ring[2]
  // Follow the two extra corners on the south end of the west wing,
  // and the recessed stair entrance on the rear of the east wing.
  const ridgeL=mix(l,backL),ridgeR=west?mix(ring[3],backR,.25):mix(r,backR)
  const slope=q=>{
   if(q===ridgeL||q===ridgeR)return top
   if(west&&(q===ring[2]||q===ring[3]))return deck+1.06
   return deck
  }
  const frontEdge=west?[r,ring[2],ring[3]]:[r]
  cap([l,...frontEdge,ridgeR,ridgeL],slope,paint.roof)
  cap([ridgeL,ridgeR,...(west?[backR,backL]:ring.slice(2))],slope,0x89716c)
  // At shared cuts only the higher wing closes the common wall.
  if(!east){
   wall(l,ridgeL,deck,slope,paint.wall)
   wall(ridgeL,backL,deck,slope,paint.wall)
  }
  const endEdge=[...frontEdge,ridgeR,backR]
  for(let i=1;i<endEdge.length;i++)wall(endEdge[i-1],endEdge[i],deck,slope,paint.wall)
  for(let i=0;i<ring.length;i++){
   const u=ring[i],v=ring[(i+1)%ring.length],w=length(u,v)
   const last=i===ring.length-1
   if((east&&last)||(west&&i===4))continue
   if(centre&&(last||i===1)){
    wall(u,v,a.y+15*pitch,deck,paint.wall)
    continue
   }
   const nx=(u[1]-v[1])/w,nz=(v[0]-u[0])/w
   const point=(t,d)=>[u[0]+nz*t+nx*d,u[1]-nx*t+nz*d]
   const panel=(t,y,width,h,d,c)=>wall(point(t-width/2,d),point(t+width/2,d),y,y+h,c)
   const end=last||(!west&&i===1)||(west&&i===2)
   const front=i===0
   wall(u,v,a.base,a.y+.16,0x939699)
   wall(u,v,a.y+.16,deck,front?paint.glass:paint.wall,detail&&!end&&w>3?floors:0)
   if(end){
    daelimEnd(no,w,a.y,deck,panel,detail)
    continue
   }
   if(w<4)continue
   if(!front){
    if(detail&&w>9){
     panel(w/2,a.y,1.5,deck-a.y,.08,paint.band)
     const t=w/2
     panel(t,a.y,2.52,2.5,.17,0x435866)
     panel(t,a.y,.09,2.5,.23,paint.wall)
     panel(t,a.y+2.54,3.4,.23,1.16,paint.band)
     for(const k of [-1.7,1.7])wall(point(t+k,0),point(t+k,1.16),a.y+2.54,a.y+2.77,paint.band)
     cap([point(t-1.7,0),point(t+1.7,0),point(t+1.7,1.16),point(t-1.7,1.16)],a.y+2.77,paint.wall)
    }
    continue
   }
   // White vertical reveals, projected balcony fascias and paired rails.
   const count=6
   for(let j=0;j<=count;j++){
    const t=.33+(w-.66)*j/count,width=j===count/2?.94:.48
    const x=point(t-width/2,.46),z=point(t+width/2,.46)
    wall(point(t-width/2,0),x,a.y,deck,paint.wall)
    wall(x,z,a.y,deck,paint.wall)
    wall(z,point(t+width/2,0),a.y,deck,paint.wall)
   }
   for(let j=0;j<floors;j++){
    const y=a.y+j*pitch
    panel(w/2,y+.12,w,.22,.5,paint.wall)
    if(!detail)continue
    cap([point(0,.02),point(w,.02),point(w,.5),point(0,.5)],y+.34,0xc9ced1)
    panel(w/2,y+1.1,w,.07,.51,0x607782)
    for(let bay=0;bay<count;bay++){
     const t=.33+(w-.66)*(bay+.5)/count
     panel(t,y+.34,.063,pitch-.23,.09,paint.wall)
     if((bay===1||bay===4)&&j%4!==2)panel(t+.67,y+.42,.84,.54,.54,0xb6b8b2)
    }
   }
  }
  // Stair head on the courtyard side. Sink it through the slope.
  const a0=mix(backL,backR,west?.25:.37),a1=mix(backL,backR,west?.45:.63)
  const inward=q=>[q[0]+(l[0]-backL[0])*.31,q[1]+(l[1]-backL[1])*.31]
  const core=[a0,a1,inward(a1),inward(a0)]
  for(let i=0;i<4;i++)wall(core[i],core[(i+1)%4],deck,top-.06,paint.wall)
  cap(core,top-.06,0x9ba3a5)
 }
}

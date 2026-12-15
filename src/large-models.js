import {ballpark} from './jamsil-ballpark.js'
import {jamsilHalls} from './jamsil-halls.js'
import {shell,reduce} from './tour-shell.js'
import {commercialModel} from './commercial-models.js'
import {stationHall} from './yeongdeungpo.js'

// Continuous open seating bowls. Keep the field below the lowest row.
function stadium(k){
 const {s,solid,join,box,far,near,fine}=k
 const track=s.profile==='track',n=far?12:near?54:24
 const loop=(a,b)=>Array.from({length:n},(_,i)=>{
  const t=i*Math.PI*2/n
  return [a*Math.cos(t),b*Math.sin(t)]
 })
 const outer=loop(s.w*.477,s.d*.47),pitch=loop(s.w*.38,s.d*.348)
 const grass=0x78a65f,clay=0xb77558
 const y=s.field
 solid(k.outline,-s.depth,y-.48,0x948578,0xd1c9b9)
 solid(outer,y-.48,y,0xbab7a9,track?clay:grass)
 join(outer,outer,y,s.height,0xaeb5bb)
 if(far){
  join(pitch,outer,y,s.height,0x49728a)
  return
 }
 const steps=fine?22:near?12:4
 const ring=t=>loop(s.w*(.38+.097*t),s.d*(.348+.122*t))
 for(let i=0;i<steps;i++){
  const a=y+(s.height-y)*i/steps,b=y+(s.height-y)*(i+1)/steps
  const p=ring(i/steps)
  join(p,p,a,b,0x49728a,i%4===0)
  join(p,ring((i+1)/steps),b,b,i%5===0?0xf0dab1:0x7096a7)
 }
 if(track){
  solid(loop(67,44),y,y+.08,grass,grass)
  if(near)for(let i=0;i<7;i++)join(loop(68+i*1.25,46+i*1.25),loop(68.2+i*1.25,46.2+i*1.25),y+.1,y+.1,0xf3e9d2)
  for(const side of [-1,1]){
   box(0,y+.13,side*32,102,.07,.44,0xfaf7e0)
   box(side*51,y+.13,0,.44,.07,64,0xfaf7e0)
  }
  box(0,y+.13,0,.43,.07,64,0xfaf7e0)
 }else{
  const diamond=r=>[[0,24+r],[-r,24],[0,24-r],[r,24]]
  solid(diamond(25),y,y+.09,clay,clay)
  solid(diamond(15),y+.09,y+.13,grass,grass)
  for(const [x,z] of diamond(19.4))box(x,y+.19,z,1.3,.13,1.3,0xfff5da)
  for(const side of [-1,1])box(side*25,y+.16,18.4,.21,.06,70,0xfff5da,false,side*Math.PI/4)
 }
 if(!near)return
 for(let i=0;i<n;i+=3){
  const [x,z]=outer[i]
  box(x,s.height*.53,z,1.4,s.height*.9,1.4,0xe4e2d4)
 }
}

// Set all roof furniture inside the surveyed roof's largest inscribed circle.
// Glazing, vents and seams are geometry and do not load image textures.
function wideRoof(k){
 const {s,box,near,far,fine,solid,wall,roof,trim,glass,skin}=k
 const p=reduce(s.outline,far?12:near?68:24)
 const h=s.height,[x,z,r]=s.plant
 const vault=['vault','logistics','terminal'].includes(s.profile)
 const rise=Math.min(h*.24,vault?Math.min(r*.35,10):3)
 const top=h-rise
 if(far)solid(p,-s.depth,top,wall)
 else{
  solid(p,-s.depth,.4,0x89867e)
  const n=Math.min(near?20:5,s.floors)
  // Keep the apron and the high windows on separate bands.
  const sill=s.profile==='logistics'||s.profile==='vault'?top*.62:.4
  if(sill>.4)k.join(p,p,.4,sill,wall)
  k.curtain(p,sill,top,n,s.profile==='terminal'?'fins':s.profile==='logistics'?'grid':'ribs',wall)
 }
 if(vault){
  const span=r*.73,depth=r*.59
  const curve=(u,t)=>[u,top+(rise-(far?0:.11))*Math.sin(Math.PI*t),z+depth*(2*t-1)]
  const steps=far?4:near?16:8
  const row=u=>Array.from({length:steps+1},(_,i)=>curve(u,i/steps))
  const a=row(x-span),b=row(x+span)
  skin([a,b],s.profile==='terminal'?0x6a9cab:0x91a9b1,false)
  for(const q of [a,b])skin([q,q.map(([x,,z])=>[x,top,z])],glass,false,true)
  if(far)return
  const bays=near?12:5
  for(let i=0;i<bays;i++){
   const u=x-span+i*2*span/bays
   const rib=v=>row(v).map(([x,y,z])=>[x,y+.11,z])
   skin([rib(u),rib(u+Math.min(.49,span*.07))],trim,false)
  }
  if(fine)for(let i=3;i<steps-3;i+=4){
   const row=t=>[x-span,x+span].map(u=>{const [a,b,c]=curve(u,t);return [a,b+.06,c]})
   skin([row(i/steps),row((i+1)/steps)],glass,false,true)
  }
 }else{
  const shellHeight=rise*(far?1:.89)
  box(x,top+shellHeight/2,z,r*1.08,shellHeight,r*.76,wall)
  if(far)return
  for(let j=-2;j<=2;j++)box(x+r*j*.19,h-rise*.12,z,r*.14,rise*.24,r*.82,glass,true)
  if(near)for(const sign of [-1,1])for(let i=-3;i<=3;i++){
   box(x+i*r*.16,top+.16,z+sign*r*.61,r*.13,.32,r*.22,roof)
   box(x+i*r*.16,top+.36,z+sign*r*.61,r*.1,.1,r*.17,0x3f627d)
  }
 }
 if(!near)return
 const [a,b]=p.map((v,i)=>[v,p[(i+1)%p.length]]).sort(([a,b],[c,d])=>Math.hypot(c[0]-d[0],c[1]-d[1])-Math.hypot(a[0]-b[0],a[1]-b[1]))[0]
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0])
 const w=Math.min(length*.82,108),height=Math.min(top*.7,5.8)
 const place=(u,y,w,h,d,c,lit)=>box((a[0]+b[0])/2+u*Math.cos(angle),y,(a[1]+b[1])/2+u*Math.sin(angle),w,h,d,c,lit,angle)
 place(0,height, w,.38,4.8,trim)
 for(let u=3.5-w/2;u<w/2;u+=7){
  place(u,height*.5,4.5,height*.86,.72,glass,true)
  place(u-2.65,height*.5,.52,height,1.45,wall)
  if(fine)for(let j=1;j<5;j++)place(u,j*height/5,4.55,.09,.85,trim)
 }
}

export function largeModel(kit,s){
 if(s.towers){
  const profile=({health:'stone',housing:'hotel',office:'fins',terminal:'glazed',mall:'ribbon'})[s.profile]||'loft'
  commercialModel(kit,{...s,profile})
  return
 }
 const k=shell(kit,s)
 if(s.profile==='station')stationHall(k)
 else if(s.profile==='track'||s.profile==='ball')stadium(k)
 else if(s.profile==='stands')ballpark(k)
 else if(jamsilHalls[s.id])jamsilHalls[s.id](k)
 else wideRoof(k)
 k.flush()
}

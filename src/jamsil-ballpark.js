// Local +Z runs from home to centre field. Only the roof-side crescent is
// surveyed. Follow its outside edge and close the missing outfield with an arc.

const white=0xfff5dc,steel=0x9daab4,concrete=0xd6d2c6,navy=0x263f4c
const grass=0x628c4d,clay=0xb4764e,teal=0x126459
const mix=(a,b,t)=>a+(b-a)*t
const pole=100/Math.SQRT2,home=-31
function fence(q){
 const u=Math.abs(q),sign=Math.sign(q)
 if(u>=.625){
  const t=(u-.625)*Math.PI/.75
  return [sign*pole*Math.cos(t),home+pole+(125-pole)*Math.sin(t)]
 }
 const path=[[0,-51],[24,-46],[50,-22],[pole,10],[pole,home+pole]]
 const p=u*6.4,i=Math.floor(p),[x,z]=path[i],[v,w]=path[i+1]
 return [sign*mix(x,v,p-i),mix(z,w,p-i)]
}

function rim(outline){
 const points=[...outline.slice(57),...outline.slice(0,20)].reverse()
 const angles=points.map(([x,z])=>Math.atan2(x,17-z))
 return q=>{
  const a=q*Math.PI,i=angles.findIndex(t=>t>a)
  if(i>0){
   const t=(a-angles[i-1])/(angles[i]-angles[i-1])
   return points[i-1].map((v,j)=>mix(v,points[i][j],t))
  }
  const [x,z]=points[i===0?0:points.length-1]
  const r=mix(Math.hypot(x,z-17),98,(Math.abs(a)-Math.abs(Math.atan2(x,17-z)))/(Math.PI-Math.abs(Math.atan2(x,17-z))))
  return [r*Math.sin(a),17-r*Math.cos(a)]
 }
}

function diamond({cap,ring,near,fine,box},y){
 const disk=(x,z,r,h,c)=>cap(ring(a=>[x+r*Math.cos(a),z+r*Math.sin(a)],fine?32:14),y+h,c)
 const base=27.432/Math.SQRT2
 // Raked dirt, base paths and turf are separate surfaces, not a texture.
 const arc=Array.from({length:21},(_,i)=>{
  const a=(i-10)*.089
  return [29*Math.sin(a),home+18.44+29*Math.cos(a)]
 })
 cap([[0,home-5],[-24,home+20],...arc,[24,home+20]],y+.1,clay)
 cap([[0,home+2],[base-2,home+base],[0,home+2*base-2],[2-base,home+base]],y+.14,grass)
 disk(0,home+18.44,2.75,.2,clay)
 disk(0,home,4,.16,clay)
 if(!near)return
 for(const side of [-1,1]){
  box(side*base/2,y+.14,home+base/2,27.432,.07,2.4,clay,false,side*Math.PI/4)
  box(side*pole/2,y+.23,home+pole/2,100,.07,.33,white,false,side*Math.PI/4)
  box(side*pole,y+6,home+pole,.48,12,.48,0xffc53b)
  box(side*base,y+.29,home+base,.8,.14,.8,white,false,Math.PI/4)
  if(fine)for(const z of [-1,1])box(side*1.1,y+.23,home+z,1.3,.05,.12,white)
 }
 box(0,y+.24,home+18.44,.9,.1,.38,white)
 for(const z of [home,home+base*2])box(0,y+.29,z,.8,.14,.8,white,false,Math.PI/4)
}

// Intersect parallel mowing stripes with the convex grass edge. Leave a dirt
// warning track between the turf and the 2.7 m padded wall.
function outfield(k,p,y){
 const edge=p.map(([x,z])=>[x*.953,17+(z-17)*.953])
 k.cap(edge,y,grass)
 if(!k.near)return
 const clip=(path,x,side)=>path.flatMap(([u,v],i)=>{
  const [a,b]=path[(i+1)%path.length],inside=(u-x)*side>=0
  const points=inside?[[u,v]]:[]
  if(inside!==((a-x)*side>=0))points.push([x,mix(v,b,(x-u)/(a-u))])
  return points
 })
 for(let i=-4;i<=4;i++){
  const stripe=clip(clip(edge,i*16-4,1),i*16+4,-1)
  if(stripe.length>2)k.cap(stripe,y+.028,0x699552)
 }
}

export function ballpark(k){
 const {s,far,near,fine,box,skin,solid,beam}=k
 const n=far?16:fine?96:near?64:24,y=1.15,outer=rim(s.outline)
 const row=(r,h)=>Array.from({length:n},(_,i)=>{
  const q=i*2/n-1,[x,z]=fence(q),[u,v]=outer(q)
  return [mix(x,u,r),h,mix(z,v,r)]
 })
 const loop=r=>row(r,0).map(([x,,z])=>[x,z])
 const band=(r,b,t,h,c,lit=false)=>skin([row(r,b),row(t,h)],c,true,lit)
 solid(loop(1),-s.depth,y,concrete,clay)
 outfield(k,loop(0),y+.04)
 band(0,y,0,y+2.7,teal)
 band(1,y,1,10.6,navy,true)
 if(far){
  band(0,y+2.7,1,10.6,0xbd654c)
  k.cap([[0,-36],[25,-12],[0,13],[-25,-12]],y+.12,clay)
 }else{
  diamond(k,y)
  band(1,10.6,.95,10.6,concrete)
  const steps=fine?24:near?12:5
  for(let j=0;j<steps;j++){
   const t=j/steps,u=(j+1)/steps,h=3.85+6.75*u
   const p=row(.95*t,h),q=row(.95*u,h)
   skin([row(.95*t,3.85+6.75*t),p],j%3?0x7c6256:navy)
   for(let i=0;i<n;i++){
    const v=(i+1)%n,a=Math.abs((2*i+1)/n-1)
    const seats=a>.625?teal:a<.19&&t<.7?0x466d9b:t<.18?0x366355:t<.7?0xb84238:0xe5963d
    k.quad(p[i],q[i],q[v],p[v],j===Math.floor(steps*.47)?concrete:seats)
   }
  }
  for(const h of [4.1,7.4,10.3])band(1.002,h-.45,1.002,h,concrete)
  // Radial aisles, circulation piers and access tunnels.
  const low=row(0,4.1),high=row(.95,11),gate=row(.53,7.8)
  for(let i=0;i<n;i+=2){
   const [x,z]=outer(i*2/n-1),a=Math.atan2(x,17-z)
   box(x,5.8,z,1.4,9.6,1.9,concrete,false,a)
   if(!near)continue
   beam(low[i],high[i],.74,white)
   if(i%4===0)box(gate[i][0],gate[i][1],gate[i][2],3,1.1,1.9,navy,false,a)
  }
 }
 // Only the infield has a canopy. Keep all lights within the estimated envelope.
 const canopy=(r,h)=>row(r,h).slice(Math.round(n*3/16),n-Math.round(n*3/16)+1)
 skin([canopy(1,13.9),canopy(.55,14.8),canopy(.55,14.3)],steel,false)
 skin([canopy(1,10.6),canopy(1,13.9)],0x546576,false)
 box(0,10,106,31.2,10,2,navy)
 if(far)return
 const a=canopy(1,13.96),b=canopy(.55,14.78)
 if(near){
  // Fascia and under-canopy light strips.
  skin([canopy(.55,14.08),canopy(.55,14.3)],white,false,true)
  for(const side of [-1,1]){
   box(37*side,3.75,-34,16,1.35,2.6,teal,false,side*.74)
   box(37*side,4.47,-34,16.4,.2,2.85,white,false,side*.74)
  }
 }
 for(let i=0;i<a.length;i+=2){
  beam(a[i],b[i],.22,white)
  if(near)beam([a[i][0],10,a[i][2]],b[i],.23,steel)
 }
 box(0,11,104.9,29,6,.24,0x274e68,true)
 if(!near)return
 for(let i=-6;i<=6;i++)for(const h of [10,11.8])box(2*i,h,104.68,1.1,.69,.21,i<0?white:0xffac45,true)
 for(const side of [-1,1])for(const u of [.17,.43,.72]){
  const [x,z]=outer(side*u),a=side*u*Math.PI
  box(x,7,z,.87,14,.87,steel)
  box(x,13.6,z,10,2.8,1.1,navy,false,a)
  for(let j=-3;j<=3;j++)box(x+j*1.3*Math.cos(a),13.75,z+j*1.3*Math.sin(a),1,1.7,1.33,white,true,a)
 }
}

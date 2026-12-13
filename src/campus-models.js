// Tile-local metres. All pieces use cityModel's indexed mesh, including the
// roof terraces and the underside of the bridge over the Hongik entrance.
function gateWing(p,side,offset){
 const ring=[]
 for(let j=0;j<p.length;j++){
  const a=p[j],b=p[(j+1)%p.length]
  const u=(a[0]-a[1]-offset)*side,v=(b[0]-b[1]-offset)*side
  if(u>=0)ring.push(a)
  if((u>=0)!==(v>=0))ring.push(a.map((x,k)=>x+(b[k]-x)*u/(u-v)))
 }
 return ring
}

export function campusModel({p,kind,top,base,y,b,f,c,roof,a,wall,cap,box}){
 const stone=0xe9dfca,glass=0x536f78
 function sides(ring,low,high,color,n=0){
  for(let j=0;j<ring.length;j++)wall(ring[j],ring[(j+1)%ring.length],low,high,color,n)
 }
 function slab(ring,low,high,color,lid,n=0){
  sides(ring,low,high,color,n)
  cap(ring,high,lid,a)
 }
 function rect(x,z,w,d,angle=a){
  const u=Math.cos(angle),v=Math.sin(angle)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*u-j*d*v)/2,z+(i*w*v+j*d*u)/2])
 }
 if(kind==='ecc'){
  // The garden climbs with the hillside. Both wings follow the same plane,
  // leaving the long cut in the U-shaped footprint completely open.
  const garden=([x,z])=>56+(x+282)*.04-(z+570)*.062
  sides(p,base,garden,glass,3)
  cap(p,garden,roof,a)
  // Thin strips of paving and planted beds along the two garden edges.
  for(const [i,step] of [[1,-1],[3,1]]){
   const [x,z]=p[i],[u,v]=p[i+1]
   const point=(t,d)=>[x+(u-x)*t+.814*d*step,z+(v-z)*t+.581*d*step]
   for(const [lo,hi,color] of [[1,2.5,0xdad2ae],[3,6,0x749854],[6.3,7,stone],[8,11,0x9ebc63]]){
    const strip=[point(.09,lo),point(.09,hi),point(.96,hi),point(.96,lo)]
    cap(strip,q=>garden(q)+.12,color,a)
   }
  }
  for(const i of [1,3]){
   const [x,z]=p[i],[u,v]=p[i+1]
   for(let j=0;j<=56;j++){
    const X=x+(u-x)*j/56,Z=z+(v-z)*j/56,h=garden([X,Z])-base
    box(X,base+h/2,Z,.48,h+.4,.48,stone)
   }
  }
  return
 }
 if(kind==='gate'){
  const bridge=y+16
  for(const wing of [gateWing(p,-1,-443),gateWing(p,1,-408)])sides(wing,base,bridge,glass,5)
  cap(p,bridge,stone,a)
  sides(p,bridge,b-1,c,f-5)
 }else{
  sides(p,base,y,0xa69e8d)
  sides(p,y,b-1,c,f)
 }
 sides(p,b-1,b,stone)
 cap(p,b,roof,a)
 if(kind==='underwood'){
  // Stone central bay flanked by two slate ridges.
  for(const i of [-1,1]){
   const x=-887+i*14*Math.cos(a),z=757+i*14*Math.sin(a)
   slab(rect(x,z,22,12),b,b+1.6,roof,roof)
   slab(rect(x,z,22,7),b+1.6,b+3,roof,roof)
  }
  slab(rect(-887,757,9,15),b,b+6,c,roof,1)
  slab(rect(-887,757,6,7),b+6,b+9,stone,roof)
 }else if(kind==='korea'){
  for(const [x,z,w,h] of [[-638,213,10,4],[-617,190,12,10],[-596,167,10,4]]){
   slab(rect(x,z,w,w),b,b+h,c,roof,1)
   for(const [u,v] of rect(x,z,w-1,w-1))slab(rect(u,v,1.7,1.7),b+h,b+h+2,c,stone)
  }
 }else if(kind==='portico'){
  const angle=-.347
  for(let i=-4;i<=4;i++){
   const x=-901+i*3.5*Math.cos(angle),z=-650+i*3.5*Math.sin(angle)
   slab(rect(x,z,1.4,1.4,angle),base,b,stone,stone)
  }
  slab(rect(-901,-650,32,6,angle),b,b+2,stone,roof)
 }else if(top){
  slab(top,b,b+1.7,glass,kind==='hall'?0x9e5444:0xa1b2ac)
  if(kind==='hall'){
   // Sogang main hall's recessed central entrance and brick stair tower.
   slab(rect(-786,462,8,12,-.15),b,b+4.8,0xb77760,stone,1)
  }
 }
}

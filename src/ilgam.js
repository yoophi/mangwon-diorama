import {inside} from './geography.js'

// Ilgam is split into two water polygons around the island. The raw DEM
// ranges from 12.2 to 94.9 m over the lake. Use the median (25.8 m) rounded
// to the whole metres stored by the intermediate terrain mesh.
const level=26
function lake(d){
 return d.areas.filter(([p,k])=>k==='water'&&(inside([-760,-280],p)||inside([-715,-490],p))).map(([p])=>p)
}

function distance(x,z,ring){
 if(inside([x,z],ring))return 0
 let nearest=Infinity
 for(let j=0;j<ring.length;j++){
  const [a,b]=ring[j],[u,v]=ring[(j+1)%ring.length]
  const dx=u-a,dz=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  nearest=Math.min(nearest,Math.hypot(x-a-t*dx,z-b-t*dz))
 }
 return nearest
}

export function prepareIlgam(d){
 const rings=lake(d)
 const step=2000/(d.terrain.length-1)
 // Cover all corners of any 31.25 m cell touching water. Blend the next
 // three fine grid intervals back to the original banks before tile edges.
 const apron=2*step*Math.SQRT2
 d.terrain.forEach((row,j)=>row.forEach((y,i)=>{
  const x=i*step-1000,z=j*step-1000
  if(x> -500||z< -700||z> -125)return
  const r=Math.min(...rings.map(p=>distance(x,z,p)))
  if(r>=apron+3*step)return
  const t=Math.max(0,(r-apron)/(3*step))
  row[i]=+(level+(y-level)*t*t*(3-2*t)).toFixed(2)
 }))
}

// The 125 m overview has only a few cells per lobe. Snap the bounds
// outward, including cells crossed by an edge without a vertex inside.
// Run after baking so this coarse margin never flattens the detailed streets.
export function prepareIlgamOverview(d){
 for(const ring of lake(d)){
  const xs=ring.map(([x])=>(x+1000)/125),zs=ring.map(([,z])=>(z+1000)/125)
  for(let j=Math.floor(Math.min(...zs));j<=Math.ceil(Math.max(...zs));j++){
   for(let i=Math.floor(Math.min(...xs));i<=Math.ceil(Math.max(...xs));i++)d.terrain[j*8][i*8]=level
  }
 }
}

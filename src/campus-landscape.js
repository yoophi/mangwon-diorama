import {inside} from './geography.js'

// Only use mapped vegetation. These samples are scenery, never tree records.
const cover={wood:.87,forest:.87,garden:.65,grass:.24,grassland:.24,meadow:.18}
const obstacles=new Set(['pitch','playground','water','swimming_pool','stadium','sports_centre','parking','fitness_station'])
const bin=x=>Math.floor(x/40)
const key=(x,z)=>128*bin(x)+bin(z)
const step=18
export function campusLandscape(q,d,sites){
 const contains=([x,z])=>{
  const a=x+q.x,b=z+q.z
  return sites.some(c=>a>=c.left&&a<=c.right&&b>=c.north&&b<=c.south&&
   c.polygons.some(([p,...holes])=>inside([a,b],p)&&!holes.some(r=>inside([a,b],r))))
 }
 // Preserve sub-4 m access through entrances and paths leading to the quad.
 const paths=new Set()
 for(const r of d.roads){
  if(r[1]>=4||!['pedestrian','path','footway','steps','service','cycleway'].includes(r[4]))continue
  if(r[0].some(contains))paths.add(r)
 }
 d.campusPaths=paths
 if(d.campusPlanting)return
 const green=d.areas.filter(([,k])=>cover[k])
 if(!green.length)return
 const blocked=new Set(),samples=new Map()
 for(const [p,k] of green){
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
  const left=Math.max(-990,Math.min(...xs)),right=Math.min(990,Math.max(...xs))
  const north=Math.max(-990,Math.min(...zs)),south=Math.min(990,Math.max(...zs))
  for(let i=Math.floor(left/step);i<=right/step;i++)for(let j=Math.floor(north/step);j<=south/step;j++){
   let seed=(Math.imul(i+q.x,73856093)^Math.imul(j+q.z,19349663))>>>0
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const x=i*step+4+Math.floor(rand()*11),z=j*step+4+Math.floor(rand()*11)
   if(x<left||x>right||z<north||z>south||rand()>cover[k]||!inside([x,z],p)||!contains([x,z]))continue
   const cell=key(x,z)
   if(!samples.has(cell))samples.set(cell,new Map())
   samples.get(cell).set(x+','+z,[x,z])
  }
 }
 if(!samples.size)return
 function exclude(x,z,u,v,pad,test){
  for(let i=bin(Math.min(x,u)-pad);i<=bin(Math.max(x,u)+pad);i++)
   for(let j=bin(Math.min(z,v)-pad);j<=bin(Math.max(z,v)+pad);j++){
    const cell=samples.get(i*128+j)
    if(cell)for(const p of cell.values())if(!blocked.has(p)&&test(p))blocked.add(p)
   }
 }
 function edge([x,z],[u,v],pad){
  const a=u-x,b=v-z,l=a*a+b*b||1
  exclude(x,z,u,v,pad,([X,Z])=>{
   const t=Math.max(0,Math.min(1,((X-x)*a+(Z-z)*b)/l))
   return (X-x-a*t)**2+(Z-z-b*t)**2<pad*pad
  })
 }
 function mask(ring){
  const xs=ring.map(v=>v[0]),zs=ring.map(v=>v[1])
  exclude(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),0,p=>inside(p,ring))
  for(let i=0;i<ring.length;i++)edge(ring[i],ring[(i+1)%ring.length],5)
 }
 for(const [p,k] of d.areas)if(obstacles.has(k))mask(p)
 for(const [p] of d.buildings)mask(p)
 for(const [p,w] of d.roads)for(let i=1;i<p.length;i++)edge(p[i-1],p[i],w/2+5)
 for(const points of [d.trees,d.street,d.campusTrees||[]])for(const p of points)edge(p,p,9)
 d.campusPlanting=[]
 for(const cell of samples.values())for(const p of cell.values())if(!blocked.has(p))d.campusPlanting.push(p)
}

import {olympicTrees} from './olympic-trees.js'
import {grade,roseDistance} from '../src/rose-site.js'
import {inside} from '../src/geography.js'
import {parkSites} from '../src/park-sites.js'

// Bake once before atlas export and metro subdivision. The full feather
// rotates with the building. It can reach a neighbouring tile diagonally.
const feather=32
export function prepareParks(q,d){
 // Olympic Park spans two adjacent tiles. Only replace the procedural
 // trees inside its boundary. Surveyed street trees keep their row IDs.
 const park={x9z2:12,x10z2:8}[q.id]
 if(park!==undefined){
  const [boundary,kind]=d.areas[park]
  if(kind!=='park'||!inside([19000+(q.x===18000?-5:5)-q.x,-370],boundary))throw Error('Olympic Park outline changed')
  d.trees=d.trees.filter(p=>!inside(p,boundary))
  for(const [x,z,kind] of olympicTrees)if(x>=q.x-1000&&x<q.x+1000){
   d.trees.push([+(x-q.x).toFixed(2),+(z-q.z).toFixed(2),kind])
  }
 }
 const n=d.terrain.length-1
 const pads=[]
 for(const s of parkSites){
  const [w,h]=s.pad
  const radius=Math.hypot(w/2+feather,h/2+feather)
  if(Math.max(Math.abs(s.x-q.x),Math.abs(s.z-q.z))>1000+radius)continue
  const a=s.angle*Math.PI/180,c=Math.cos(a),sn=Math.sin(a)
  const roses=s.park==='roses'
  function distance(u,v){
   const x=q.x+u-s.x,z=q.z+v-s.z
   if(roses)return roseDistance(x*c+z*sn,z*c-x*sn)
   return Math.max(Math.abs(x*c+z*sn)-w/2,Math.abs(z*c-x*sn)-h/2)
  }
  // Keep the surveyed street trees and their canopy indices intact.
  d.trees=d.trees.filter(([x,z])=>distance(x,z)>1)
  if(s.park!=='tree')pads.push({distance,height:(u,v)=>s.ground+
   (roses?grade((q.z+v-s.z)*c-(q.x+u-s.x)*sn):0)})
 }
 if(!pads.length)return
 // Grade the closest foundation only, so the feather of a neighbouring
 // object cannot tilt a finished pad. Both tiles sample the same world point.
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  let r=feather,y
  for(const p of pads){
   const x=i*2000/n-1000,z=j*2000/n-1000,distance=p.distance(x,z)
   if(distance<r){r=distance;y=p.height(x,z)}
  }
  if(y==null)continue
  const t=Math.max(0,(r-16)/(feather-16))
  const row=d.terrain[j]
  row[i]=+(y+(row[i]-y)*t*t*(3-2*t)).toFixed(2)
 }
}

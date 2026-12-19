import data from './boroughs.json' with {type:'json'}
import {inside} from './geography.js'

export function contains(q,x,z){
 return x>=q.left&&x<=q.right&&z>=q.north&&z<=q.south&&
  q.rings.reduce((hit,ring)=>hit!==inside([x,z],ring),false)
}
export const boroughs=data.map(({code,name,rings},i)=>{
 const points=rings.flat(),xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
 const q={code,id:'gu-'+code,number:i+1,name,rings,left,right,north,south}
 // Use an interior label, even for crescent-shaped districts.
 let best=-1
 for(let j=1;j<20;j++)for(let k=1;k<20;k++){
  const x=left+(right-left)*j/20,z=north+(south-north)*k/20
  if(!contains(q,x,z))continue
  const distance=Math.min(...points.map(([u,v])=>(u-x)**2+(v-z)**2))
  const score=distance-((x-(left+right)/2)**2+(z-(north+south)/2)**2)*.28
  if(score>best||q.x==null){best=score;q.x=x;q.z=z}
 }
 return q
}).sort((a,b)=>a.name.localeCompare(b.name,'ko'))
export const boroughAt=(x,z)=>boroughs.find(q=>contains(q,x,z))
export const boroughLink=q=>q?'./atlas.html?gu='+q.code:'./seoul.html'
export function boroughPose(q,w,h){
 const x=(q.left+q.right)/2,z=(q.north+q.south)/2,e=.88
 const span=Math.max((q.right-q.left)*1.13,((q.south-q.north)*Math.sin(e)+800)*w/Math.max(h*.7,h-170))
 return {x,z,y:120,e,a:0,span}
}

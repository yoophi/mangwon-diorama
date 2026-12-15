// Run after npm run build. Sample the rendered triangles, not a bilinear
// interpolation of the four corners. Counts are samples, not unique roads.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {regions} from '../src/regions.js'
import {attachLanes} from '../src/road-lanes.js'
import {groundRoads} from '../src/elevated.js'
import {pavementHeight} from '../src/metro-markings.js'

const report={}
function measure(group,metric,value,threshold,name,x,z){
 if(!Number.isFinite(value))return
 const stats=report[group]??={}
 const row=stats[metric]??={samples:0,over:0,max:0}
 row.samples++
 if(value>threshold)row.over++
 if(value>row.max)Object.assign(row,{max:value,name,x:Math.round(x),z:Math.round(z)})
}

for(const q of regions){
 const d=JSON.parse(readFileSync('dist/'+(q.id==='c'?'map':'tiles/'+q.id)+'.json'))
 attachLanes(d)
 const parts=Array.from({length:16},(_,i)=>{
  const {x,z,terrain}=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+q.id+'-'+i+'.bin')))
  return {x,z,terrain}
 })
 function height(x,z){
  const i=Math.floor((x+1000)/500),j=Math.floor((z+1000)/500)
  if(i<0||j<0||i>=4||j>=4)return NaN
  return pavementHeight(parts[j*4+i],x,z)
 }
 for(const [p,w,name,,kind] of groundRoads(q,d.roads)){
  if(w<4||['footway','steps','pedestrian','cycleway','path','bridleway'].includes(kind))continue
  const group=w>=10?'10m+':w>=6?'6–10m':'4–6m'
  let start=0,t=4
  const prev=[]
  for(let i=1;i<p.length;i++){
   const [a,b]=p[i-1],dx=p[i][0]-a,dz=p[i][1]-b,len=Math.hypot(dx,dz)
   if(!len)continue
   const c=dx/len,s=dz/len
   for(;t<start+len;t+=8){
    const x=a+c*(t-start),z=b+s*(t-start),y=height(x,z)
    const l=height(x-s*w/2,z+c*w/2),r=height(x+s*w/2,z-c*w/2)
    measure(group,'crossfall',Math.abs(l-r)/w,.08,name,x+q.x,z+q.z)
    measure(group,'grade',Math.abs(y-prev.at(-2))/16,.15,name,x+q.x,z+q.z)
    measure(group,'change',Math.abs(y-2*prev.at(-2)+prev.at(-4))/16,.1,name,x+q.x,z+q.z)
    prev.push(y)
   }
   start+=len
  }
 }
}
console.log(JSON.stringify(report,null,2))

import {railPoints} from './rail-points.js'

// Interior vertices are keyed by line as well as station. Two services with
// the same stops can run through different tunnels.
export function railPath(line,a,b){
 const reverse=a.railId>b.railId
 const key=line.badge+':'+Math.min(a.railId,b.railId)+':'+Math.max(a.railId,b.railId)
 const coords=railPoints[key]
 if(!coords)throw Error('Missing rail alignment '+key)
 const points=[a],distances=[0]
 let metres=0
 function add(p){
  const prev=points.at(-1)
  metres+=Math.hypot(p.x-prev.x,p.z-prev.z)
  distances.push(metres)
  points.push(p)
 }
 for(let i=0;i<coords.length;i+=2){
  const j=reverse?coords.length-i-2:i
  add({x:coords[j],z:coords[j+1]})
 }
 add(b)
 return {points,metres,distances}
}

export function alongRail(path,distance){
 const {points,distances}=path
 let segment=1
 while(segment<points.length-1&&distances[segment]<distance)segment++
 const a=points[segment-1],b=points[segment]
 const t=(distance-distances[segment-1])/(distances[segment]-distances[segment-1])
 return {segment,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}
}

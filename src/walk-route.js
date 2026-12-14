import {path} from './path.js'
import {clamp} from './metro-grid.js'

// The market lane follows the centreline in the Mangwon street data.
export const marketWalk=[[263.9,-1.1],[239.3,-98.1],[197.4,-257.3]]
export const pace=1.35
export const eyeHeight=1.6
// Carry excess distance through either endpoint, even on very short routes.
export function advanceWalk(distance,returning,step,length,repeat){
 if(!repeat||!length)return {distance:clamp(distance+(returning?-step:step),0,length),returning}
 const cycle=2*length
 const phase=((returning?cycle-distance:distance)+step)%cycle
 return {distance:phase>=length?cycle-phase:phase,returning:phase>=length}
}

export function route(points,marks=points.map((_,i)=>i)){
 const line=path(points)
 const distances=[0]
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i],prev=points[i-1]
  distances.push(distances[i-1]+Math.hypot(x-prev[0],z-prev[1]))
 }
 const stops=marks.map(i=>distances[i])
 function sample(distance,lookAhead=1.6,returning=false){
  if(!line.length)return
  const s=clamp(distance,0,line.length),[x,z,angle]=line.at(s)
  const [a,b]=line.at(Math.max(0,s-lookAhead)),[c,d]=line.at(Math.min(line.length,s+lookAhead))
  const heading=Math.hypot(c-a,d-b)<.01?angle:Math.atan2(d-b,c-a)
  if(returning)return {x,z,heading:heading+Math.PI,next:Math.max(0,stops.findLastIndex(v=>v<s))}
  const next=stops.findIndex(v=>v>s)
  return {x,z,heading,next:next===-1?stops.length-1:next}
 }
 return {length:line.length,points,marks,stops,sample}
}

// Compare in CSS pixels so the hit area stays consistent while zooming.
// The route uses straight segments in the map's orthographic projection.
export function segmentAt(coords,x,y,tolerance=10){
 let best
 for(let i=1;i<coords.length;i++){
  const [a,b]=coords[i-1],dx=coords[i][0]-a,dy=coords[i][1]-b
  const length2=dx*dx+dy*dy
  if(!length2)continue
  const t=((x-a)*dx+(y-b)*dy)/length2
  if(t<=0||t>=1)continue
  const distance=Math.hypot(x-a-dx*t,y-b-dy*t)
  if(distance>tolerance)continue
  best={i,t};tolerance=distance
 }
 return best
}

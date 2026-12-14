import {railPath,alongRail} from './rail-path.js'
import {stations,routes} from './subway.js'

// Scheduled km/h includes dwell. See docs/SUBWAY.md for sources and defaults.
export const dwell=30,change=180
const speeds={'1':26,'2':32.5,'3':34,'4':40.1,'5':32.8,'6':29,'7':32.3,'8':36,'9':29,우이:28.7,신림:29.3,
 공항:57.6,수인:39.9,서해:41.3,GTX:101}
const outgoing=new Map(stations.map(s=>[s,[]]))

// Each service is a distinct train even if it shares a color with the main line.
// Through-running branches duplicate their common trunk, not their sibling branch.
function service(line,path,speed,loop=0){
 const train={line,speed}
 function add(a,b){
  const track=railPath(line,a,b),{metres}=track
  // Short hops need enough time for acceleration and braking.
  const run=Math.max(2*Math.sqrt(metres/1.1),metres*3.6/speed-dwell)
  outgoing.get(a).push({a,b,train,track,metres,run})
 }
 for(let i=1;i<path.length;i++){
  add(path[i-1],path[i])
  if(i>loop)add(path[i],path[i-1])
 }
}
for(const line of routes){
 const [main,branch,second]=line.paths
 const speed=speeds[line.badge]??33.1
 service(line,main,speed,line.badge==='6'?6:0) // 응암 → 역촌 → … → 구산 → 응암
 if(!branch)continue
 if(line.badge==='GTX')continue // 수서 is isolated within these map bounds
 if(line.badge==='2'){
  service(line,branch,36)
  service(line,second,32.7)
 }else if(line.badge==='경춘'){
  service(line,[branch[0],...main.slice(main.indexOf(branch[1]))],speed)
 }else{
  service(line,[...main.slice(0,main.indexOf(branch[0])),...branch],speed)
 }
}

// Dijkstra on (station, service). A later arrival can still win if it
// avoids a transfer. Initial boarding and alighting have no extra cost.
export function itinerary(from,to){
 if(!from||!to||from===to)return
 const queue=[{station:from,time:0,penalty:0}],visited=new Map()
 while(queue.length){
  queue.sort((a,b)=>b.time+b.penalty-a.time-a.penalty)
  const node=queue.pop(),{station,edge,time}=node
  if(station===to){
   const steps=[]
   for(let n=node;n.edge;n=n.previous)steps.push({...n.edge,arrival:n.time,wait:n.wait})
   return schedule(steps.reverse())
  }
  if(!visited.has(station))visited.set(station,new Set())
  const seen=visited.get(station)
  if(seen.has(edge?.train))continue
  seen.add(edge?.train)
  for(const next of outgoing.get(station)){
   if(visited.get(next.b)?.has(next.train))continue
   const wait=!edge?0:edge.train===next.train?dwell:change
   // Prefer staying aboard for a small time difference. This two-minute
   // preference affects route choice only, never the simulation clock.
   const penalty=node.penalty+(wait===change?120:0)
   queue.push({station:next.b,edge:next,time:time+wait+next.run,wait,previous:node,penalty})
  }
 }
}

function schedule(steps){
 const legs=[]
 let metres=0
 for(const step of steps){
  if(!legs.length||step.wait===change)legs.push({from:step.a,train:step.train,count:0})
  const leg=legs.at(-1)
  leg.to=step.b;leg.count++
  step.departure=step.arrival-step.run
  step.startMetres=metres
  metres+=step.metres
 }
 const duration=steps.at(-1).arrival
 function sample(t){
  const arrived=t>=duration
  const step=steps.find(s=>s.arrival>t)||steps.at(-1)
  const {track,run,departure}=step
  const wait=Math.max(0,departure-t)
  const phase=arrived?'도착':!wait?'운행':step.wait===change?'환승':'정차'
  // Symmetric acceleration, cruise and braking. The integral is one hop.
  const f=arrived?1:Math.min(1,Math.max(0,(t-departure)/run)),r=.2
  const part=(f<r?f*f/(2*r):f>1-r?1-r-(1-f)**2/(2*r):f-r/2)/(1-r)
  return {step,phase,wait,...alongRail(track,step.metres*part),
   distance:step.startMetres+step.metres*part,kmh:step.metres*3.6/run*Math.min(f/r,1,(1-f)/r)/(1-r)}
 }
 return {steps,legs,metres,duration,sample}
}

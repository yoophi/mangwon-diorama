import {localPosition} from './geography.js'
import {left,right,north,south,clamp} from './metro-grid.js'

// Check the actual extent before at() can snap a distant fix to a border tile.
export function mapFix({latitude,longitude,accuracy}){
 if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy<0)return {error:'unavailable'}
 const [x,z]=localPosition(latitude,longitude)
 if(x<left||x>=right||z<north||z>=south)return {error:'outside'}
 return {x,z,accuracy}
}

export function trackLocation(change){
 let current
 function stop(error){
  if(!current)return
  const {geo,id}=current
  current=null
  if(id!=null)geo.clearWatch(id)
  change({error})
 }
 function start(geo,secure){
  if(current)return
  if(!secure)return change({error:'insecure'})
  if(!geo?.watchPosition)return change({error:'unsupported'})
  const session=current={geo}
  change({waiting:true})
  function failed({code}){
   if(current===session)stop(code===1?'denied':code===3?'timeout':'unavailable')
  }
  function located({coords,timestamp}){
   if(current!==session||timestamp<session.last)return
   const fix=mapFix(coords)
   if(fix.error)return stop(fix.error)
   session.last=timestamp
   change({fix})
  }
  try{
   session.id=geo.watchPosition(located,failed,{enableHighAccuracy:true,maximumAge:5000,timeout:15000})
  }catch(e){
   stop(e.name==='SecurityError'?'denied':'unavailable')
  }
 }
 return {start,stop,get active(){return !!current}}
}

// Keep the user's angle and close zoom. Only the first fix sets a local scale.
// New samples can retarget an in-progress flight without restarting the zoom.
export function followCamera(view){
 let motion,point
 function target(fix,aspect,now){
  if(!point){
   const span=Math.max(320,Math.min(4500,fix.accuracy*3))*Math.max(1,aspect)
   motion={from:{...view},span:Math.min(span,view.span),start:now,ms:780}
  }else if(!motion)motion={from:{...view},start:now,ms:420}
  point=fix
 }
 function step(now,ground,reduced){
  if(!point)return false
  if(motion){
   const {from,span,start,ms}=motion
   const t=reduced?1:clamp((now-start)/ms,0,1),f=t*t*(3-2*t)
   view.x=from.x+(point.x-from.x)*f
   view.z=from.z+(point.z-from.z)*f
   if(span!=null)view.span=from.span*Math.pow(span/from.span,f)
   if(t===1)motion=null
  }
  // Re-sample once detailed ground has streamed in, ignoring GPS altitude.
  view.y=ground(view.x,view.z)
  return !!motion
 }
 function zoom(){if(motion)motion.span=null}
 function stop(){motion=point=null}
 return {target,step,zoom,stop,get point(){return point}}
}

import {localPosition} from './geography.js'
import {left,right,north,south,clamp} from './metro-grid.js'

// Check the actual extent before at() can snap a distant fix to a border tile.
export function mapFix({latitude,longitude,accuracy}){
 if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy<0)return {error:'unavailable'}
 const [x,z]=localPosition(latitude,longitude)
 if(x<left||x>=right||z<north||z>=south)return {error:'outside'}
 return {x,z,accuracy}
}

const staleAfter=12000
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Coordinates are metres. Allow for rail speeds and the uncertainty of both
// samples. A long silence must not make an arbitrary jump look plausible.
function plausible(a,b){
 const seconds=Math.min(3,(b.time-a.time)/1000)
 const tolerance=clamp(a.accuracy+b.accuracy,12,40)
 return distance(a,b)<=tolerance+45*seconds
}

// Keep a baseline across short walking steps when the device omits
// course over ground. A stop or signal gap breaks the baseline.
function course(session,fix,{heading,speed},recovered){
 const anchor=session.anchor
 const stopped=Number.isFinite(speed)&&speed<=0
 if(!anchor||recovered||stopped)session.anchor=fix
 if(stopped)return
 if(Number.isFinite(heading)&&heading>=0&&heading<360){
  session.anchor=fix
  return heading
 }
 if(!anchor||recovered)return
 const threshold=Math.max(3,Math.max(anchor.accuracy,fix.accuracy)*.6)
 if(distance(anchor,fix)>=threshold){
  session.anchor=fix
  return (Math.atan2(fix.x-anchor.x,anchor.z-fix.z)*180/Math.PI+360)%360
 }
 if(fix.time-anchor.time<5000)return session.good?.heading
}

export function trackLocation(change,now=Date.now){
 let current
 function stop(error){
  if(!current)return
  const {geo,id,timer}=current
  current=null
  clearTimeout(timer)
  if(id!=null)geo.clearWatch(id)
  change({error})
 }
 function start(geo,secure){
  if(current)return
  if(!secure)return change({error:'insecure'})
  if(!geo?.watchPosition)return change({error:'unsupported'})
  const session=current={geo}
  change({waiting:true})
  function hold(){
   if(current!==session||session.stale)return
   session.stale=true
   change({stale:true})
  }
  function failed({code}){
   if(current!==session)return
   if(code!==1&&session.good)return hold()
   stop(code===1?'denied':code===3?'timeout':'unavailable')
  }
  function located({coords,timestamp=now()}){
   if(current!==session||!Number.isFinite(timestamp)||timestamp<=session.last)return
   if(now()-timestamp>staleAfter||timestamp>now()+5000)return
   session.last=timestamp
   const fix=mapFix(coords),prior=session.good
   if(fix.error)return prior?hold():stop(fix.error)
   if(fix.accuracy>150||prior&&fix.accuracy>Math.max(60,prior.accuracy*3))return hold()
   const next={...fix,time:timestamp}
   const recovered=session.stale||!!prior&&timestamp-prior.time>=staleAfter
   if(prior&&(!plausible(prior,next)||recovered&&distance(prior,next)>40)){
    // Require another independent, nearby measurement after an outlier.
    const pending=session.candidate
    if(!pending||timestamp-pending.time>staleAfter||!plausible(pending,next)){
     session.candidate=next
     return hold()
    }
    if(timestamp-pending.time<500)return
   }
   if(prior&&distance(prior,next)<Math.min(5,fix.accuracy*.3)){
    next.x=prior.x;next.z=prior.z
   }
   const heading=course(session,next,coords,recovered)
   if(heading!=null)next.heading=heading
   session.good=next
   session.stale=false;session.candidate=null
   clearTimeout(session.timer)
   session.timer=setTimeout(hold,staleAfter)
   change({fix:next,recovered})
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
 function target(fix,aspect,now,recovered=false){
  if(!point){
   const span=Math.max(320,Math.min(4500,fix.accuracy*3))*Math.max(1,aspect)
   motion={from:{...view},span:Math.min(span,view.span),start:now,ms:780,initial:true}
  }else if(!motion?.initial&&distance(point,fix)>0){
   const ms=clamp(distance(view,fix)*4,recovered?850:420,3200)
   motion={from:{...view},start:now,ms}
  }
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
 return {target,step,zoom,stop,get point(){return point},
  // Once acquired, the marker travels with the camera, never ahead of it.
  get marker(){return !point||motion?.initial?point:{...point,x:view.x,z:view.z}}
 }
}

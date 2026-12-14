import {clamp} from './metro-grid.js'
import {trackLocation,followCamera} from './metro-gps.js'
import {locationMessages} from './metro-location.js'

// Project onto the selected trip only for the segment label. Never snap the
// marker to a track or infer arrival, velocity or dwell from a timetable.
export function nearbyStep(plan,point){
 let best=clamp(point.accuracy*2,65,150),step
 for(const s of plan.steps){
  const points=s.track.points
  for(let i=1;i<points.length;i++){
   const {x,z}=points[i-1],dx=points[i].x-x,dz=points[i].z-z
   const t=clamp(((point.x-x)*dx+(point.z-z)*dz)/(dx*dx+dz*dz||1),0,1)
   const d=Math.hypot(point.x-x-t*dx,point.z-z-t*dz)
   if(d<best){best=d;step=s}
  }
 }
 return step
}

export function trainLocation($,update){
 const view={x:0,z:0,span:1000},camera=followCamera(view)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const button=$('trainGps'),status=$('trainGpsStatus')
 let stale=false,timer
 const watch=trackLocation(({fix,recovered,waiting,error,stale:lost})=>{
  clearTimeout(timer)
  button.setAttribute('aria-pressed',String(watch.active))
  $('trainHud').classList.toggle('usingGps',watch.active)
  stale=!!lost
  if(fix){
   const initial=!camera.point
   camera.target(fix,1,performance.now(),recovered)
   if(initial)camera.step(performance.now(),()=>0,true)
  }
  if(!watch.active)camera.stop()
  status.textContent=waiting?'GPS 위치 확인 중…':lost?(camera.point?'GPS 갱신 대기 · 마지막 위치':'정확한 위치 대기 중…'):locationMessages[error]||''
  status.hidden=!status.textContent
  if(error)timer=setTimeout(()=>status.hidden=true,6500)
  update()
 })
 function stop(){
  watch.stop()
  clearTimeout(timer)
  status.hidden=true
 }
 window.addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {
  start:()=>watch.start(navigator.geolocation,window.isSecureContext),stop,
  get active(){return watch.active},
  get stale(){return stale},
  position(now){
   if(camera.step(now,()=>0,reduced.matches))update()
   return camera.marker
  }
 }
}

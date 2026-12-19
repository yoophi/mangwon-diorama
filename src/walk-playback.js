import {characters} from './kenney.js'
import {tourControls,playLabel} from './tour-controls.js'
import {walkPlanner} from './walk-plan.js'
import {advanceWalk} from './walk-route.js'
import {preset} from './model-layers.js'
import {renderDistrict,invalidateShadow} from './building-shadows.js'
import {walkSettings,saveWalkSetting} from './walk-settings.js'
import {walkCamera} from './walk-camera.js'
import {sizes,walkingSpeed,renderGiantShadow} from './walk-giant.js'
import {at,clamp} from './metro-grid.js'

const $=id=>document.getElementById(id)
export function playback({scene,stream,update,nav,edit}){
 let shadowView,shadowLayers
 const tourLayers=preset('all')
 const rig=walkCamera(scene),hud=$('walkHud'),pad=$('lookPad'),slider=$('walkSeek')
 const views={rear:$('walkRear'),first:$('walkFirst'),bird:$('walkBird')}
 const modes=Object.keys(views)
 const settings=walkSettings(new URLSearchParams(location.search))
 rig.mode=settings.mode
 const tilt=$('birdTilt')
 function saveTilt(){
  if(rig.mode!=='bird'||settings.tilt===rig.tilt)return
  settings.tilt=rig.tilt
  saveWalkSetting('tilt',rig.tilt)
 }
 tilt.oninput=()=>{rig.tilt=+tilt.value;saveTilt();update()}
 const pointers=new Map()
 let course,trail,playing=false,distance=0,last,ready=false
 const planner=walkPlanner()
 let original,planning=false,problem=''
 const repeat=$('walkRoundTrip')
 let returning=false
 const atEnd=()=>returning?distance<=0:distance>=trail.length
 function advance(step){
  const next=advanceWalk(distance,returning,step,trail.length,repeat.checked)
  distance=next.distance
  returning=next.returning
 }
 let speed=1
 const active=()=>!hud.hidden
 const passInputs=[$('walkPass'),$('ridePass')]
 for(const input of passInputs){
  input.checked=settings.passThrough
  input.onchange=()=>{
   settings.passThrough=input.checked
   for(const other of passInputs)other.checked=settings.passThrough
   saveWalkSetting('passThrough',settings.passThrough)
   if(active())replan()
  }
 }
 const outfits={m:'탐험가',a:'주황 셔츠',b:'빨간 셔츠',c:'초록 티',e:'보라 티',f:'초록 재킷',i:'연구원',j:'경찰관',k:'빨간 재킷',l:'파란 코트',p:'청재킷',q:'정장'}
 const characterInputs=[$('walkCharacter'),$('rideCharacter')]
 function chooseCharacter(id){
  rig.setCharacter(id)
  for(const input of characterInputs)input.value=id
 }
 for(const input of characterInputs){
  for(const id of characters)input.add(new Option(outfits[id],id))
  input.onchange=()=>{
   chooseCharacter(input.value)
   saveWalkSetting('character',input.value)
   update()
  }
 }
 chooseCharacter(settings.character)
 const sizeInputs=[$('walkSize'),$('rideSize')]
 function chooseSize(m){
  rig.height=m
  for(const input of sizeInputs)input.value=String(rig.height)
  const kmh=walkingSpeed(rig.height)*3.6
  $('walkPace').textContent=kmh.toFixed(1)+' km/h'
  $('ridePace').textContent=(kmh*speed).toFixed(1)+' km/h'
  last=undefined
  update()
 }
 for(const input of sizeInputs){
  for(const h of [0,...sizes])input.add(new Option(h?'거대괴물 '+h+' m':'사람',h))
  input.onchange=()=>{
   chooseSize(+input.value)
   saveWalkSetting('height',rig.height)
   if(active()){replan();pad.focus()}
  }
 }
 chooseSize(settings.height)
 function refresh(){
  slider.disabled=planning||!!problem
  $('walkPlay').disabled=planning
  playLabel($('walkPlay'),planning?'확인 중…':problem?'다시 시도':atEnd()?'다시 걷기':playing?'일시 정지':'계속 걷기')
  controls.setView(views[rig.mode].textContent)
  for(const mode of modes)views[mode].setAttribute('aria-pressed',mode===rig.mode)
  $('birdAngle').hidden=rig.mode!=='bird'
  $('walkHelp').hidden=rig.mode==='bird'
  $('walkSpeed').textContent=speed+'×'
  $('ridePace').textContent=(walkingSpeed(rig.height)*3.6*speed).toFixed(1)+' km/h'
  update()
 }
 function replan(){
  planning=!settings.passThrough;problem=''
  const waiting=$('walkWaiting')
  if(planning){
   waiting.hidden=false
   waiting.textContent='건물을 피하는 경로를 계산 중…'
   refresh()
  }
  planner.plan(original,{height:rig.height,passThrough:settings.passThrough},(error,corrected)=>{
   planning=false
   if(error){
    problem=waiting.textContent=error
   }else{
    // Keep progress relative to the same pair of waypoints when changing size or collision mode.
    const i=trail.stops.findIndex(s=>s>distance)
    const t=i>0?(distance-trail.stops[i-1])/(trail.stops[i]-trail.stops[i-1]):1
    trail=corrected
    distance=i>0?trail.stops[i-1]+t*(trail.stops[i]-trail.stops[i-1]):trail.length
    slider.max=trail.length;slider.value=distance;last=undefined;ready=false
   }
   refresh()
  })
 }
 function start(route,selected,points=route.points){
  original=points
  course=selected
  $('walkMap').hidden=!!course
  $('walkNext').textContent=course?.name||''
  $('walkMeters').textContent=''
  nav.stop();trail=route;distance=0;returning=false;last=undefined;ready=false
  playing=true;slider.max=trail.length;slider.value=0
  controls.reset()
  hud.hidden=false
  document.body.classList.add('onFoot')
  $('walkWaiting').hidden=false
  rig.enter();rig.tilt=settings.tilt
  if(course)replan()
  else refresh()
  pad.focus()
 }
 function stop(){
  if(!active())return
  planner.cancel();planning=false;problem=''
  hud.hidden=true;playing=false;pointers.clear()
  document.body.classList.remove('onFoot')
  rig.exit();course=undefined;update()
 }
 function toggle(){
  if(planning)return
  if(problem){replan();return}
  if(atEnd()){
   if(repeat.checked)advance(0)
   else{distance=0;returning=false}
  }
  playing=!playing;last=undefined;refresh()
 }
 function switchTo(mode){
  rig.mode=mode
  saveWalkSetting('camera',mode)
  refresh()
 }
 function reset(){rig.reset();saveTilt();update()}
 const controls=tourControls(hud,stop,'walk',update)
 controls.zoom(factor=>{rig.zoom(factor);update()})
 $('walkMap').onclick=()=>{stop();edit()}
 $('walkPlay').onclick=toggle
 for(const mode of modes)views[mode].onclick=()=>switchTo(mode)
 $('walkReset').onclick=reset
 $('walkSpeed').onclick=()=>{speed=speed===16?1:speed*2;refresh()}
 slider.oninput=()=>{
  distance=+slider.value
  // Range input values can round down a few decimal places at the right edge.
  if(distance>=trail.length-.01)distance=trail.length
  if(distance<.01)distance=0
  if(playing&&atEnd()){
   if(repeat.checked)advance(0)
   else playing=false
  }
  last=undefined;ready=false;refresh()
 }
 const gap=()=>{
  const [a,b]=pointers.values()
  return Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))
 }
 pad.onpointerdown=e=>{
  pad.setPointerCapture(e.pointerId);pad.focus()
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 pad.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const pinch=pointers.size===2?gap():0
  if(!pinch)rig.look(e.clientX-p.x,e.clientY-p.y)
  p.x=e.clientX;p.y=e.clientY
  if(pinch)rig.zoom(pinch/gap())
  update()
 }
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(pointers.delete(e.pointerId))saveTilt()}
 pad.oncontextmenu=e=>e.preventDefault()
 pad.onwheel=e=>{e.preventDefault();rig.zoom(Math.exp(clamp(e.deltaY,-200,200)*.002));update()}
 window.addEventListener('keydown',e=>{
  if(!active()||e.ctrlKey||e.metaKey||e.altKey)return
  e.stopImmediatePropagation()
  if(e.target.tagName==='SELECT'||e.code==='Space'&&e.target.closest('button,input[type=checkbox]'))return
  if((e.target===slider||e.target===tilt)&&e.key.startsWith('Arrow'))return
  const keys={Space:toggle,KeyC:()=>switchTo(modes[(modes.indexOf(rig.mode)+1)%modes.length]),KeyR:reset,
   ArrowLeft:()=>rig.look(-25,0),ArrowRight:()=>rig.look(25,0),ArrowUp:()=>rig.look(0,-22),ArrowDown:()=>rig.look(0,22)}
  const action=keys[e.code]
  if(action){e.preventDefault();if(!e.repeat||e.key.startsWith('Arrow'))action();saveTilt();update()}
 },true)
 window.addEventListener('popstate',stop)
 document.addEventListener('visibilitychange',()=>{last=undefined})
 function frame(now,layers,environment){
  if(planning||problem)return null
  const dt=controls.editing||last===undefined?0:clamp((now-last)/1000,0,.1)
  last=now
  if(playing&&ready&&!document.hidden){
   advance(dt*speed*walkingSpeed(rig.height))
   if(atEnd()){playing=false;refresh()}
  }
  // A roads-only map has no ground to walk on. Borrow the full model during
  // this tour without overwriting the user’s shared layer settings.
  if(course&&!layers.ground)layers=tourLayers
  const point=trail.sample(distance,Math.max(course?5:1.6,rig.height*.28),returning)
  const view={...point,span:Math.max(120,rig.height*4.2),walking:true,course}
  shadowView=view;shadowLayers=layers
  view.sight=rig.follow(point,stream.floors())
  const state=stream.sync(rig.area,view,layers,false,environment,false)
  ready=rig.place(point,returning?2*trail.length-distance:distance,playing&&!controls.editing,stream.floors(),environment.dark,stream.facades())
  if(rig.mode==='bird'){
   if(tilt.valueAsNumber!==rig.tilt)tilt.value=rig.tilt
   $('birdDegrees').textContent=rig.tilt+'°'
  }
  $('walkWaiting').hidden=ready
  if(!ready)$('walkWaiting').textContent=state.missing?'길을 다시 불러오는 중…':'거리 모형을 불러오는 중…'
  stream.animate(layers,view,environment)
  $('walkRegion').textContent=course?.area||at(point.x,point.z).name
  const arrived=atEnd()
  const next=course?.name||((point.next+1)+'번째 지점까지 '+Math.ceil(Math.abs(trail.stops[point.next]-distance))+' m')
  $('walkNext').textContent=arrived?(course?course.name+' · 도착':'도착'):(returning?'복귀 중 · ':'')+next
  slider.value=distance
  $('walkMeters').textContent=Math.round(distance)+' / '+Math.round(trail.length)+' m'
  if(playing&&ready&&!controls.editing)update()
  return ready?rig.camera:null
 }
 function render(renderer,sun,camera){
  if(rig.caster){
   invalidateShadow(sun)
   renderGiantShadow(renderer,scene,camera,sun,rig.caster,rig.height)
  }else renderDistrict(renderer,scene,camera,sun,shadowView,shadowLayers)
 }
 return {start,frame,active,render}
}

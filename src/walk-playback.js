import {walkCamera} from './walk-camera.js'
import {pace} from './walk-route.js'
import {at,clamp} from './metro-grid.js'

const $=id=>document.getElementById(id)
export function playback({scene,stream,update,nav,edit}){
 const rig=walkCamera(scene),hud=$('walkHud'),pad=$('lookPad'),slider=$('walkSeek')
 const views={rear:$('walkRear'),first:$('walkFirst'),bird:$('walkBird')}
 const modes=Object.keys(views)
 const initial=new URLSearchParams(location.search).get('camera')
 if(modes.includes(initial))rig.mode=initial
 const tilt=$('birdTilt')
 tilt.oninput=()=>{rig.tilt=+tilt.value;update()}
 const pointers=new Map()
 let trail,playing=false,distance=0,last,ready=false
 let speed=1
 const active=()=>!hud.hidden
 function refresh(){
  const arrived=distance>=trail.length
  $('walkPlay').textContent=arrived?'다시 걷기':playing?'일시 정지':'계속 걷기'
  for(const mode of modes)views[mode].setAttribute('aria-pressed',mode===rig.mode)
  $('walkBearing').hidden=$('birdAngle').hidden=rig.mode!=='bird'
  $('walkHelp').hidden=rig.mode==='bird'
  $('walkSpeed').textContent=speed+'×'
  update()
 }
 function start(route){
  nav.stop();trail=route;distance=0;last=undefined;ready=false
  playing=true;slider.max=trail.length;slider.value=0
  hud.hidden=false
  document.body.classList.add('onFoot')
  $('walkWaiting').hidden=false
  rig.enter();refresh();pad.focus()
 }
 function stop(){
  if(!active())return
  hud.hidden=true;playing=false;pointers.clear()
  document.body.classList.remove('onFoot')
  rig.exit();edit();update()
 }
 function toggle(){
  if(distance>=trail.length)distance=0
  playing=!playing;last=undefined;refresh()
 }
 function switchTo(mode){rig.mode=mode;refresh()}
 $('walkMap').onclick=stop
 $('walkPlay').onclick=toggle
 for(const mode of modes)views[mode].onclick=()=>switchTo(mode)
 $('walkReset').onclick=()=>{rig.reset();update()}
 $('walkSpeed').onclick=()=>{speed=speed===16?1:speed*2;refresh()}
 slider.oninput=()=>{
  distance=+slider.value
  if(distance>=trail.length)playing=false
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
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>pointers.delete(e.pointerId)
 pad.oncontextmenu=e=>e.preventDefault()
 pad.onwheel=e=>{e.preventDefault();rig.zoom(Math.exp(clamp(e.deltaY,-200,200)*.002));update()}
 window.addEventListener('keydown',e=>{
  if(!active()||e.ctrlKey||e.metaKey||e.altKey)return
  e.stopImmediatePropagation()
  if(e.code==='Space'&&e.target.closest('button'))return
  if((e.target===slider||e.target===tilt)&&e.key.startsWith('Arrow'))return
  const keys={Escape:stop,Space:toggle,KeyC:()=>switchTo(modes[(modes.indexOf(rig.mode)+1)%modes.length]),KeyR:rig.reset,
   ArrowLeft:()=>rig.look(-25,0),ArrowRight:()=>rig.look(25,0),ArrowUp:()=>rig.look(0,-22),ArrowDown:()=>rig.look(0,22)}
  const action=keys[e.code]
  if(action){e.preventDefault();if(!e.repeat||e.key.startsWith('Arrow'))action();update()}
 },true)
 window.addEventListener('popstate',stop)
 document.addEventListener('visibilitychange',()=>{last=undefined})
 function frame(now,layers,environment){
  const dt=last===undefined?0:clamp((now-last)/1000,0,.1)
  last=now
  if(playing&&ready&&!document.hidden){
   distance=Math.min(trail.length,distance+dt*speed*pace)
   if(distance===trail.length){playing=false;refresh()}
  }
  const point=trail.sample(distance)
  const view={...point,span:120,walking:true}
  view.sight=rig.follow(point,stream.floors())
  const state=stream.sync(rig.area,view,layers,false,environment,false)
  ready=rig.place(point,distance,playing,stream.floors(),environment.dark,stream.facades())
  if(rig.mode==='bird'){
   $('walkBearing').style.transform='rotate('+rig.bearing+'rad)'
   if(tilt.valueAsNumber!==rig.tilt)tilt.value=rig.tilt
   $('birdDegrees').textContent=rig.tilt+'°'
  }
  $('walkWaiting').hidden=ready
  if(!ready)$('walkWaiting').textContent=state.missing?'길을 다시 불러오는 중…':'거리 모형을 불러오는 중…'
  stream.animate(layers,view,environment)
  const location=at(point.x,point.z).name
  $('walkRegion').textContent=location
  $('walkNext').textContent=distance>=trail.length?'도착':(point.next+1)+'번째 지점까지 '+Math.ceil(trail.stops[point.next]-distance)+' m'
  slider.value=distance
  $('walkMeters').textContent=Math.round(distance)+' / '+Math.round(trail.length)+' m'
  if(playing&&ready)update()
  return ready?rig.camera:null
 }
 return {start,frame,active}
}

import {clamp} from './metro-grid.js'

const zoomRanges={cockpit:[.75,2],chase:[.5,4],map:[.65,3],bird:[.65,2]}
// Degrees below horizontal on level ground. See docs/RACING-CAMERA-ANGLES.md.
export const driveTilt={
 chase:{min:8,max:40,initial:14},
 bird:{min:25,max:85,initial:35}
}

// The camera trails the vehicle along its heading, in world metres.
export function chaseOffset(heading,tilt,zoom){
 const angle=tilt*Math.PI/180,d=55/zoom,back=d*Math.cos(angle)
 return {x:-back*Math.cos(heading),y:d*Math.sin(angle),z:-back*Math.sin(heading)}
}

// Aim 1 m above the car. On slopes keep the height above the camera's own
// ground sample, letting the sightline adapt to the elevation difference.
export function birdPosition({x,z,heading},tilt,ground){
 const back=9/Math.tan(tilt*Math.PI/180)
 const u=x-back*Math.cos(heading),v=z-back*Math.sin(heading)
 const floor=ground(u,v)
 if(floor!==undefined)return {x:u,y:floor+10,z:v}
}

export function driveCameraControls(hud,update,signal,initial,controls){
 const $=q=>hud.querySelector(q),map=$('.driveMap'),toggle=$('#driveView')
 const zoom=$('#driveZoom'),tilt=$('#driveTilt'),buttons=hud.querySelectorAll('[data-lens]')
 const values={cockpit:1,chase:1,map:1,bird:1}
 const angles={chase:driveTilt.chase.initial,bird:driveTilt.bird.initial}
 let mode='cockpit',previous='cockpit'
 function refresh(){
  values[mode]=+zoom.value
  if(mode in angles)angles[mode]=+tilt.value
  $('#driveMagnification').textContent=(+zoom.value).toFixed(2)+'×'
  $('#driveAngle').textContent=tilt.value+'°'
  update()
 }
 function select(next){
  if(next!=='map')previous=next
  mode=next
  const overhead=mode==='map',back=$('[data-lens="'+previous+'"]').textContent
  hud.classList.toggle('overhead',overhead)
  hud.classList.toggle('chase',mode in angles)
  for(const button of buttons)button.setAttribute('aria-pressed',button.dataset.lens===mode)
  controls.setView($('[data-lens="'+mode+'"]').textContent)
  toggle.textContent=overhead?back:'지도'
  map.setAttribute('aria-label',overhead?back+' 시점으로 돌아가기':'진행 방향 지도 확대')
  tilt.parentElement.hidden=!(mode in angles)
  if(mode in angles){
   const {min,max}=driveTilt[mode]
   tilt.min=min;tilt.max=max;tilt.value=angles[mode]
   tilt.title=back+' 각도 '+min+'°–'+max+'°'
  }
  const [min,max]=zoomRanges[mode]
  zoom.min=min;zoom.max=max;zoom.value=values[mode]
  refresh()
 }
 function magnify(value){
  zoom.value=clamp(value,+zoom.min,+zoom.max)
  refresh()
 }
 for(const button of buttons)button.onclick=()=>select(button.dataset.lens)
 toggle.onclick=()=>select(mode==='map'?previous:'map')
 map.onclick=e=>{if(!pinching||!e.detail)toggle.click()}
 zoom.oninput=tilt.oninput=refresh
 $('#driveReset').onclick=()=>{
  if(mode in angles)tilt.value=driveTilt[mode].initial
  magnify(1)
 }
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.code==='KeyM')toggle.click()
  if(e.code==='Digit1')select('cockpit')
  if(e.code==='Digit2')select('chase')
  if(e.code==='Digit3')select('map')
  if(e.code==='Digit4')select('bird')
 },{signal,capture:true})
 hud.addEventListener('wheel',e=>{
  if(e.target.closest('.tourDock'))return
  e.preventDefault()
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  if(delta)magnify(values[mode]*Math.exp(clamp(-delta*.002,-.35,.35)))
 },{passive:false})
 // A one-finger drag tilts the chase view. Pinching changes only the scene zoom.
 const pointers=new Map()
 const gap=()=>{
  const [a,b]=pointers.values()
  return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 }
 let startY,startTilt,startGap,startZoom,pinching=false
 hud.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('.tourExit,.tourToggle,.tourDock'))return
  const onMap=map.contains(e.target)
  if(onMap&&mode!=='map')return
  const target=onMap?map:hud
  target.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  if(pointers.size===1){
   startY=e.clientY;startTilt=+tilt.value;pinching=false
  }else if(pointers.size===2){
   pinching=true;startGap=gap();startZoom=values[mode]
  }
 }
 hud.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,e)
  if(pointers.size===2&&startGap>0)magnify(startZoom*gap()/startGap)
  else if(!pinching&&mode in angles){
   const {min,max}=driveTilt[mode]
   tilt.value=startTilt+(e.clientY-startY)*(max-min)/200
   refresh()
  }
 }
 hud.onlostpointercapture=e=>pointers.delete(e.pointerId)
 const view=new URLSearchParams(location.search).get('view')
 select(initial??(view==='10m'?'bird':view==='3d'?'chase':'cockpit'))
 return {get mode(){return mode},get zoom(){return values[mode]},get tilt(){return +tilt.value}}
}

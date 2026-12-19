import {clamp} from './metro-grid.js'

// Shared orbit, pinch and wheel controls for moving orthographic cameras.
export function birdPad(pad,tilt,update){
 let bearing=0,zoom=1
 tilt.oninput=update
 const pointers=new Map()
 const gap=()=>{
  const [a,b]=pointers.values()
  return Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))
 }
 function magnify(factor){zoom=clamp(zoom*factor,.25,4);update()}
 pad.onwheel=e=>{e.preventDefault();magnify(Math.exp(clamp(e.deltaY,-200,200)*.002))}
 pad.onpointerdown=e=>{
  pad.setPointerCapture(e.pointerId);pad.focus()
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 pad.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const pinch=pointers.size===2?gap():0
  if(!pinch){
   bearing+=(e.clientX-p.x)*.006
   tilt.value=+tilt.value+(e.clientY-p.y)*.35
  }
  p.x=e.clientX;p.y=e.clientY
  if(pinch)magnify(pinch/gap())
  update()
 }
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>pointers.delete(e.pointerId)
 return {
  magnify,
  get bearing(){return bearing},get zoom(){return zoom},
  get elevation(){return +tilt.value*Math.PI/180},
  reset(angle=0,degrees=57){bearing=angle;zoom=1;tilt.value=degrees;update()},
  clear(){pointers.clear()}
 }
}

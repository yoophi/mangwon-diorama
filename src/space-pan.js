import {mapKey} from './locations.js'

// Wait until keyup to distinguish a playback shortcut from a pan gesture.
export function spacePan(canvas,dialog,{tap,change}={}){
 let held=false,pendingTap=false
 function release(){
  held=false
  pendingTap=false
  change?.(false)
 }
 window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||dialog.open||!mapKey(e,{allowButtons:true}))return
  // Keep native Space activation for focused controls. A subsequent canvas
  // press moves focus away from the control and uses the same pan gesture.
  const shortcut=mapKey(e)
  if(shortcut)e.preventDefault()
  if(held||e.repeat)return
  held=true
  pendingTap=shortcut
  change?.(true)
 })
 canvas.addEventListener('pointerdown',()=>{pendingTap=false})
 window.addEventListener('keyup',e=>{
  if(e.code!=='Space'||!held)return
  const play=pendingTap&&!dialog.open&&mapKey(e)
  release()
  if(play)tap?.()
 })
 window.addEventListener('blur',release)
 return ()=>held
}

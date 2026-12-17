// Keep the page at its initial scale. Map and camera controls still receive
// wheel and pointer events, including trackpad pinch encoded as Ctrl+wheel.
export function lockPageZoom(target){
 const options={capture:true,passive:false}
 function cancel(e){
  if(e.cancelable)e.preventDefault()
 }
 target.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)cancel(e)
 },options)
 target.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.isComposing&&['+','=','-','0'].includes(e.key))cancel(e)
 },options)
 // WebKit can allow pinch gestures even with a fixed viewport.
 target.addEventListener('gesturestart',cancel,options)
 target.addEventListener('gesturechange',cancel,options)
 target.addEventListener('touchmove',e=>{
  if(e.touches.length>1)cancel(e)
 },options)
}

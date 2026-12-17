import {clockControls} from './clock-ui.js'
import {nextDayDuration,showPlayback} from './map-ui.js'
const $=s=>document.querySelector(s)
export function applyLighting(sun,sky,state){
 const {minutes,dec:d}=state
 const lat=.6555,a=(minutes-752)*Math.PI/720
 const e=Math.sin(lat)*Math.sin(d)+Math.cos(lat)*Math.cos(d)*Math.cos(a)
 const light=Math.max(0,Math.min(1,(e+.1)*4))
 state.dark=1-light
 sun.position.set(-Math.sin(a),Math.max(.18,e),Math.sin(lat)*Math.cos(a)-Math.cos(lat)*Math.sin(d))
 sun.intensity=1.65*light;sky.intensity=.43+1.42*light
 sky.color.set(light<.45?0x88a7db:0xffffff)
}
export function timeline(sun,sky,update,animate){
 const clock=clockControls(lighting)
 const state=Object.assign(clock.state,{dark:0,elapsed:0})
 let playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,rate=1,duration=120
 function lighting(){
  applyLighting(sun,sky,state)
  document.body.classList.toggle('night',state.dark>.55)
  showPlayback(playing,state.day,rate)
  update()
 }
 const stamp=$('#liveStamp')
 let opener
 stamp.onclick=$('#timeToggle').onclick=e=>{
  const open=$('#timeline').hidden
  if(open)opener=e.currentTarget
  stamp.setAttribute('aria-expanded',open)
  $('#timeToggle').setAttribute('aria-expanded',open)
  $('#timeline').hidden=!open
  if(open&&opener===stamp)$('#liveClock').focus({preventScroll:true})
 }
 $('#timeClose').onclick=()=>{
  $('#timeToggle').click()
  const target=opener===stamp&&!stamp.hidden?stamp:$('#menuToggle')
  target.focus({preventScroll:true})
 }
 document.addEventListener('pointerdown',e=>{
  if(!$('#timeline').hidden&&!e.target.closest('#timeToggle,#liveStamp,#timeline'))$('#timeToggle').click()
 })
 $('#play').onclick=()=>{playing=!playing;showPlayback(playing,state.day,rate)}
 $('#rate').onclick=()=>{rate=rate===4?.5:rate*2;showPlayback(playing,state.day,rate)}
 $('#speed').onclick=()=>{duration=nextDayDuration(duration)}
 let last=performance.now()
 setInterval(()=>{
  const now=performance.now(),dt=Math.min(.25,(now-last)/1000)
  last=now
  if(document.hidden||$('dialog').open)return
  if(playing)state.elapsed+=dt*rate
  if(state.day){clock.advance(dt,duration);lighting()}
  else if(playing)animate()
 },80)
 lighting()
 return state
}

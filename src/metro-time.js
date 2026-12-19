import {clockControls} from './clock-ui.js'
import {nextDayDuration,showPlayback} from './map-ui.js'
import {Color,MathUtils} from 'three'
import {nightClock} from './night-lights.js'
import {solarPosition} from './seoul-clock.js'

const $=s=>document.querySelector(s)
const amber=new Color(0xffa35c),daySun=new Color(0xfff6e8)
const nightSky=new Color(0x88a7db),twilightSky=new Color(0xb0caf0),daySky=new Color(0xf4f9ff)
const nightGround=new Color(0xffe7cc),dayGround=new Color(0xe5ddcf)
const sunrise={sun:new Color(0xffc466),sky:new Color(0xffdfc4),ground:new Color(0xc3d5fa),skyMix:.48,groundMix:.36}
const sunset={sun:new Color(0xff612d),sky:new Color(0xffb387),ground:new Color(0xb7b2df),skyMix:.46,groundMix:.42}
export function applyLighting(sun,sky,state){
 const {x,y,z}=solarPosition(state.solar,state.minutes)
 const smooth=MathUtils.smoothstep
 // Interpolate in linear light. Keep the window schedule independent of sun intensity.
 const twilight=smooth(y,-.105,.07),day=smooth(y,.03,.57)
 state.nightClock=nightClock(state)
 state.dark=1-smooth(y,-.10,.15)
 sun.position.set(x,y,z)
 sun.color.lerpColors(amber,daySun,day)
 sun.intensity=smooth(y,0,.19)*(1.96-.18*day)
 sky.color.lerpColors(nightSky,twilightSky,twilight).lerp(daySky,day)
 sky.groundColor.lerpColors(nightGround,dayGround,twilight)
 sky.intensity=.43+1.09*twilight+.23*day
 // The same elevation occurs twice. Tint the existing lights around each horizon
 // crossing, with only the sky and ground contributing below the horizon.
 // Keep a blue afterglow after the sun disappears instead of reaching
 // the midnight sky at the end of civil twilight.
 const blue=smooth(y,-.225,-.085)*(1-smooth(y,-.045,.03))
 sky.intensity+=.24*blue
 sky.groundColor.lerp(nightSky,.42*blue)
 const warmth=smooth(y,-.10,.018)*(1-smooth(y,.095,.345))
 if(warmth>0){
  const tint=state.minutes<state.solar.noon?sunrise:sunset
  sun.color.lerp(tint.sun,warmth)
  sky.color.lerp(tint.sky,warmth*tint.skyMix)
  sky.groundColor.lerp(tint.ground,warmth*tint.groundMix)
 }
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

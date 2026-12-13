import {nextDayDuration,seasonButtons,showPlayback,updateTime} from './map-ui.js'
const $=s=>document.querySelector(s)
export function timeline(sun,sky,update,animate){
 const state={minutes:870,quarter:0,dark:0,elapsed:0}
 let day=false,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,rate=1,duration=120
 function lighting(){
  const {minutes,quarter}=state
  const lat=.6555,d=[9,23,-10,-23][quarter]*Math.PI/180,a=(minutes-752)*Math.PI/720
  const e=Math.sin(lat)*Math.sin(d)+Math.cos(lat)*Math.cos(d)*Math.cos(a)
  const light=Math.max(0,Math.min(1,(e+.1)*4))
  state.dark=1-light
  sun.position.set(-Math.sin(a),Math.max(.18,e),Math.sin(lat)*Math.cos(a)-Math.cos(lat)*Math.sin(d))
  sun.intensity=1.65*light;sky.intensity=.43+1.42*light
  sky.color.set(light<.45?0x88a7db:0xffffff)
  document.body.classList.toggle('night',light<.45)
  updateTime(Math.floor(minutes),lat,d)
  $('#timeLabel').textContent=$('output').value
  showPlayback(playing,day,rate)
  update()
 }
 $('#timeToggle').onclick=()=>{
  const open=$('#timeline').hidden
  $('#timeToggle').setAttribute('aria-expanded',open)
  $('#timeline').hidden=!open
 }
 document.addEventListener('pointerdown',e=>{
  if(!$('#timeline').hidden&&!e.target.closest('#timeToggle,#timeline'))$('#timeToggle').click()
 })
 $('#play').onclick=()=>{playing=!playing;showPlayback(playing,day,rate)}
 $('#rate').onclick=()=>{rate=rate===4?.5:rate*2;showPlayback(playing,day,rate)}
 $('#dayPlay').onclick=()=>{day=!day;lighting()}
 $('#speed').onclick=()=>{duration=nextDayDuration(duration)}
 $('#time').oninput=e=>{day=false;state.minutes=+e.target.value;lighting()}
 seasonButtons(i=>{state.quarter=i;lighting()})
 let last=performance.now()
 setInterval(()=>{
  const now=performance.now(),dt=Math.min(.25,(now-last)/1000)
  last=now
  if(document.hidden||$('dialog').open)return
  if(playing)state.elapsed+=dt*rate
  if(day){state.minutes=(state.minutes+dt*1440/duration)%1440;lighting()}
  else if(playing&&document.body.dataset.lod==='3')animate()
 },80)
 lighting()
 return state
}

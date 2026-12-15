import {trafficFeed} from './traffic.js'
import {clockKey,sceneClock,seasonOf,declination} from './seoul-clock.js'
import {seasons,seasonButtons,updateTime} from './map-ui.js'

const $=selector=>document.querySelector(selector)
let dispose
export function clockControls(change){
 // A lost WebGL context can replace the viewer with the static gallery.
 dispose?.()
 const events=new AbortController(),options={signal:events.signal}
 const clock=sceneClock(),{state}=clock
 const settings=$('#clockSettings'),button=$('#clockButton'),stamp=$('#liveStamp')
 settings.innerHTML='<div class="clockHeading"><button id="liveClock" role="switch" aria-checked="true">서울 실시간</button><span id="clockMode"></span></div>'+
  '<div class="clockFields"><input type="date" id="sceneDate" aria-label="서울 날짜" min="0001-01-01" max="9999-12-31"><input type="time" id="sceneTime" aria-label="서울 시각 직접 입력" step="60"></div>'
 const status=document.createElement('small')
 settings.append(status)
 const traffic=trafficFeed(status)
 const toggle=$('#liveClock'),date=$('#sceneDate'),time=$('#sceneTime')
 const select=seasonButtons(k=>apply(()=>clock.selectSeason(k)))
 let timer
 function refresh(){
  const {live,day,minutes,quarter}=state
  traffic(live&&!document.hidden)
  const short=state.date.slice(5).replace('-','.')
  const label=live?'서울 실시간':day?'타임랩스':'수동'
  state.dec=declination(state.date,quarter)
  select(quarter)
  toggle.setAttribute('aria-checked',String(live))
  $('#clockMode').textContent=quarter!==seasonOf(state.date)?label+' · '+seasons[quarter]+' 선택':live?'한국 표준시':label
  if(date.value!==state.date)date.value=state.date
  updateTime(Math.floor(minutes),.6555,state.dec)
  const value=$('output').value
  if(document.activeElement!==time)time.value=value
  if(stamp){
   const travel=$('#travelStamp')
   travel.hidden=stamp.hidden=!live
   travel.textContent=stamp.textContent=short+' '+value
   travel.dateTime=state.date+'T'+value+'+09:00'
   stamp.setAttribute('aria-label','서울 실시간 '+short+' '+value+' · 시간 설정')
   $('#timeLabel').textContent=value
  }
  if(button){
   $('#clockDate').hidden=!live
   $('#clockDate').textContent=short
   button.title=label+' · '+state.date+' '+value+' · 날짜와 시간 설정'
   button.setAttribute('aria-label',button.title)
  }
  // Re-read wall time each minute, including after background throttling.
  clearTimeout(timer)
  if(live&&!document.hidden)timer=setTimeout(tick,60010-Date.now()%60000)
 }
 function apply(fn){
  fn()
  refresh()
  change(state)
 }
 function tick(){
  const changed=clock.sync()
  if(state.live)refresh()
  if(changed)change(state)
 }
 function setTime(minutes){apply(()=>clock.selectTime(minutes))}
 function play(day,preview){apply(()=>clock.play(day,preview))}
 toggle.onclick=()=>apply(state.live?clock.manual:clock.live)
 date.onchange=()=>apply(()=>clock.selectDate(date.value))
 time.onchange=()=>{
  if(time.value)setTime(time.valueAsNumber/60000)
  time.value=$('output').value
 }
 time.onblur=()=>{time.value=$('output').value}
 $('#time').oninput=e=>setTime(+e.target.value)
 $('#dayPlay').onclick=()=>play(!state.day)
 if(button){
  function show(open){
   settings.hidden=!open
   button.setAttribute('aria-expanded',String(open))
  }
  button.onclick=()=>show(settings.hidden)
  document.addEventListener('pointerdown',e=>{
   if(!settings.contains(e.target)&&!button.contains(e.target))show(false)
  },options)
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!settings.hidden){
    e.preventDefault();show(false);button.focus()
   }
  },options)
 }
 window.addEventListener('storage',e=>{
  if(e.key===clockKey||e.key===null)apply(clock.restore)
 },options)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);traffic(false)}else tick()},options)
 window.addEventListener('pageshow',e=>{if(e.persisted)apply(clock.restore)},options)
 dispose=()=>{traffic(false);events.abort();clearTimeout(timer)}
 refresh()
 return {state,setTime,play,advance(dt,duration){
  clock.advance(dt,duration)
  updateTime(Math.floor(state.minutes),.6555,state.dec)
  if(document.activeElement!==time)time.value=$('output').value
  if(stamp)$('#timeLabel').textContent=$('output').value
 }}
}

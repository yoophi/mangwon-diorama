import {tourControls,playLabel} from './tour-controls.js'
import {birdPad} from './bird-pad.js'
import {advanceCruise,cruises,legacyCruise,riverBuses,busPiers} from './cruise-route.js'
import {cruiseBoat} from './cruise-boat.js'
import {clamp} from './metro-grid.js'
import {waterfront} from './waterfront-sites.js'

const $=id=>document.getElementById(id)
const shipPark=waterfront.find(s=>s.id==='shipPark')
const subjects={'서울숲':{x:12160,z:1920},'성수대교':{x:11626,z:1983},'서울함공원':shipPark,'노들섬':{x:4831,z:4141},'서울마리나':{x:714,z:2263},
 '세빛섬':{x:8105,z:4778},'물빛무대':{x:2162,z:2545},'반포대교':{x:8184,z:4429}}
export function riverCruise({scene,nav,update,prepare,enabled,height}){
 const hud=$('cruiseHud'),pad=$('cruisePad'),select=$('cruiseRoute'),seek=$('cruiseSeek')
 const list=$('cruisePlaces'),repeat=$('cruiseRoundTrip')
 const strip=$('busStops'),skip=$('busSkip'),vessels=new Map()
 const orbit=birdPad(pad,$('cruiseTilt'),update)
 const active=()=>!hud.hidden
 let route,boat,playing,last,time,restore,rate,focus
 function setRoute(r){
  route=r
  const options=r.bus?riverBuses:r===legacyCruise?[...cruises,legacyCruise]:cruises
  select.replaceChildren(...options.map(q=>new Option(q.title+(q===legacyCruise?' (가상)':''),q.id)))
  select.value=r.id;seek.max=r.duration;address(r.id)
  $('cruiseName').textContent=r.title
  $('cruiseRepeat').textContent=r.bus?'왕복':'코스 반복'
  $('cruiseKind').textContent=r.bus?'한강버스':'유람선'
  list.replaceChildren(...r.stops.map((q,i)=>new Option(q.label+' · '+(q.distance/1000).toFixed(1)+' km',i)))
  list.selectedIndex=-1
  strip.hidden=$('busInfo').hidden=!r.bus
  strip.replaceChildren()
  if(r.bus)for(const stop of r.stops){
   const button=document.createElement('button')
   const transfer=stop.label==='여의도'
   if(transfer)button.dataset.transfer=''
   button.textContent=stop.label
   button.title=stop.label+(transfer?' 환승':' 선착장')+' · '+stop.time/60+'분'
   button.onclick=()=>visit(stop)
   strip.append(button)
  }
 }
 function busStatus(p,arrived){
  const current=p.waiting||arrived||!time?p.from:p.next
  for(const [i,button] of [...strip.children].entries()){
   if(route.stops[i]===current){
    if(!button.hasAttribute('aria-current'))button.setAttribute('aria-current','step')
   }else button.removeAttribute('aria-current')
  }
  const transfer=p.from.label==='여의도'
  const west=['마곡','망원'].includes(p.from.label)||p.next?.label==='망원'
  const left=Math.ceil((p.from.depart-time)/60)
  $('busLeg').textContent=p.waiting?(transfer?'여의도 환승':'정차 중')+' · '+left+'분 후 출발':
   (west?'서부선':'동부선')+' · '+(arrived?'운항 종료':p.from.label+' → '+p.next.label)
  $('busClock').textContent=Math.floor(time/60)+' / '+route.minutes+'분'
  skip.hidden=!p.waiting
 }
 skip.onclick=()=>{
  time=route.sample(time).from.depart
  last=undefined;playing=true;focus=null;update()
 }
 function reset(){
  focus=null;orbit.reset(.63,32)
 }
 function address(id){
  const url=new URL(location.href)
  url.searchParams.set('cruise',id)
  history.replaceState(history.state,'',url)
 }
 function start(r){
  if(!active()){
   if(!enabled())return
   nav.stop()
   restore=prepare()
   hud.hidden=false;document.body.classList.add('onCruise')
  }
  if(boat)scene.remove(boat.group)
  if(!vessels.has(r.bus))vessels.set(r.bus,cruiseBoat(r.bus))
  boat=vessels.get(r.bus)
  scene.add(boat.group)
  controls.reset()
  setRoute(r)
  rate=r.bus?32:16;time=0;last=undefined;playing=true
  reset();pad.focus()
 }
 function exit(){
  if(!active())return
  hud.hidden=true;document.body.classList.remove('onCruise')
  scene.remove(boat.group);orbit.clear()
  playing=false;restore();update()
 }
 function play(){
  if(time>=route.duration){
   if(route.bus&&repeat.checked)setRoute(riverBuses.find(q=>q!==route))
   time=0;reset()
  }
  playing=!playing;last=undefined;focus=null;update()
 }
 function jump(direction){
  const {distance}=route.sample(time)
  const point=direction>0?route.stops.find(q=>q.distance>distance+2):route.stops.findLast(q=>q.distance<distance-2)
  visit(point)
 }
 function visit(point){
  if(!point)return
  controls.close()
  time=point.time
  playing=false;last=undefined;reset()
  focus=point
 }
 list.onchange=()=>{visit(route.stops[list.selectedIndex]);list.selectedIndex=-1}
 $('riverBus').disabled=$('cruise').disabled=false
 const controls=tourControls(hud,exit,'cruise',update)
 controls.zoom(orbit.magnify)
 const dialog=$('sailPlan'),choice=$('sailRoute')
 function plan(options){
  if(!enabled())return
  $('sailName').textContent=options[0].bus?'한강버스':'유람선'
  choice.replaceChildren(...options.map(r=>new Option(r.title,r.id)))
  const selected=()=>options[choice.selectedIndex]
  choice.onchange=()=>{
   const r=selected()
   $('sailSummary').textContent=r.minutes+'분 · '+(r.bus?'32× · 여의도 환승':'16× · 선착장 복귀')
  }
  choice.onchange()
  $('sailStart').onclick=()=>{dialog.close();start(selected())}
  dialog.showModal()
 }
 $('sailClose').onclick=()=>dialog.close()
 $('riverBus').onclick=()=>plan(riverBuses)
 $('cruise').onclick=()=>plan(cruises)
 $('cruisePlay').onclick=play
 $('cruiseView').onclick=reset
 $('cruisePrev').onclick=()=>jump(-1)
 $('cruiseNext').onclick=()=>jump(1)
 $('cruiseRate').onclick=()=>{rate=rate===64?1:rate*2;last=undefined;update()}
 select.onchange=()=>start([...cruises,...riverBuses,legacyCruise].find(r=>r.id===select.value))
 function advance(step){
  const wrap=repeat.checked&&time+step>=route.duration
  time=advanceCruise(time,step,route.duration,repeat.checked)
  if(wrap&&route.bus)setRoute(riverBuses.find(q=>q!==route))
  if(time>=route.duration)playing=false
 }
 seek.oninput=()=>{
  time=+seek.value;focus=null
  if(playing)advance(0)
  last=undefined;update()
 }
 window.addEventListener('keydown',e=>{
  if(!active())return
  e.stopImmediatePropagation()
  if(e.code==='Space'&&e.target===pad){e.preventDefault();if(!e.repeat)play()}
 },true)
 window.addEventListener('popstate',exit)
 document.addEventListener('visibilitychange',()=>{last=undefined})
 function bankFor(stop){
  if(!stop)return
  if(!route.bus)return stop.bridge||subjects[stop.label]
  const [x,z]=busPiers[stop.label]
  return {x,z}
 }
 function frame(now,dark){
  if(playing&&!controls.editing&&last!==undefined&&!document.hidden){
   advance(Math.min(.25,(now-last)/1000)*rate)
  }
  last=now
  const p=route.sample(time),y=height(p.x,p.z)
  boat.move(route,p,time,y,dark)
  const arrived=time>=route.duration
  playLabel($('cruisePlay'),arrived?'다시 출항':playing?'일시 정지':'계속 이동')
  $('cruiseRate').textContent=rate+'×'
  $('cruisePrev').disabled=p.distance<2
  $('cruiseNext').disabled=!p.next
  if(route.bus)busStatus(p,arrived)
  $('cruisePoint').textContent=arrived?route.destination+' 도착':focus?.label||(p.waiting?p.from.label:'다음 · '+p.next.label)
  $('cruiseDistance').textContent=(p.distance/1000).toFixed(1)+' / '+(route.length/1000).toFixed(1)+' km'
  seek.value=time
  seek.setAttribute('aria-valuetext',Math.floor(time/60)+'분 / '+route.minutes+'분')
  if(playing&&!controls.editing)update()
  // Forward view follows the boat. At a selected stop, fit both bankside
  // landmark and boat, without rotating or panning the user's city map.
  const target=bankFor(focus),ratio=innerWidth/innerHeight
  if(target){
   const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz)
   return {x:p.x+dx/2,z:p.z+dz/2,y:y+5,a:Math.atan2(-dx,-dz)+orbit.bearing-.63,
    e:orbit.elevation,span:orbit.zoom*Math.max(d+180,(d+135)*ratio)}
  }
  const a=-Math.PI/2-p.a+orbit.bearing
  const base=clamp(innerWidth*.34,235,530)
  const lead=Math.min(40,base*orbit.zoom/ratio*.14)
  let x=p.x-Math.sin(a)*lead,z=p.z-Math.cos(a)*lead,span=base
  // Gradually open the view around riverside landmarks even during playback.
  for(const stop of route.stops){
   const bank=stop.bridge?null:bankFor(stop),delta=Math.abs(stop.distance-p.distance)
   if(!bank||delta>=220)continue
   const w=(1+Math.cos(Math.PI*delta/220))/2
   const dx=bank.x-p.x,dz=bank.z-p.z
   x+=(p.x+dx*.46-x)*w;z+=(p.z+dz*.46-z)*w
   const fit=(Math.hypot(dx,dz)+150)*Math.max(1,ratio)
   span+=Math.max(0,fit-span)*w
  }
  return {x,z,y:y+5,a,e:orbit.elevation,span:span*orbit.zoom}
 }
 const requested=[...cruises,...riverBuses,legacyCruise].find(c=>c.id===new URLSearchParams(location.search).get('cruise'))
 if(requested)start(requested)
 return {active,frame}
}

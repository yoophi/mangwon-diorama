import {birdPad} from './bird-pad.js'
import {advanceCruise,cruises} from './cruise-route.js'
import {cruiseBoat} from './cruise-boat.js'
import {clamp} from './metro-grid.js'
import {waterfront} from './waterfront-sites.js'

const $=id=>document.getElementById(id)
const shipPark=waterfront.find(s=>s.id==='shipPark')
const subjects={'서울함공원':shipPark,'노들섬':{x:4831,z:4141},'서울마리나':{x:714,z:2263},
 '세빛섬':{x:8105,z:4778},'물빛무대':{x:2162,z:2545},'반포대교':{x:8184,z:4429}}
export function riverCruise({scene,nav,update,prepare,enabled,height}){
 const hud=$('cruiseHud'),pad=$('cruisePad'),select=$('cruiseRoute'),seek=$('cruiseSeek')
 const list=$('cruisePlaces'),repeat=$('cruiseRoundTrip')
 const orbit=birdPad(pad,$('cruiseTilt'),update)
 const active=()=>!hud.hidden
 let route,boat,playing,last,time,restore,rate,focus
 for(const r of cruises)select.add(new Option(r.name+' 왕복',r.id))
 function reset(){
  focus=null;orbit.reset(.63,32)
 }
 function address(id){
  const url=new URL(location.href)
  if(id)url.searchParams.set('cruise',id)
  else url.searchParams.delete('cruise')
  history.replaceState(history.state,'',url)
 }
 function start(r){
  if(!active()){
   if(!enabled())return
   nav.stop()
   restore=prepare()
   boat??=cruiseBoat()
   scene.add(boat.group)
   hud.hidden=false;document.body.classList.add('onCruise')
  }
  route=r;select.value=r.id;seek.max=r.duration;address(r.id)
  list.replaceChildren(...r.stops.map((q,i)=>new Option(q.label+' · '+(q.distance/1000).toFixed(1)+' km',i)))
  list.selectedIndex=-1
  rate=16;time=0;last=undefined;playing=true
  reset();pad.focus()
 }
 function exit(event){
  if(!active())return
  if(event?.type!=='popstate')address()
  hud.hidden=true;document.body.classList.remove('onCruise')
  scene.remove(boat.group);orbit.clear()
  playing=false;restore();update()
  $('menuToggle').focus()
 }
 function play(){
  if(time>=route.duration){time=0;reset()}
  playing=!playing;last=undefined;focus=null;update()
 }
 function jump(direction){
  const distance=time/route.duration*route.length
  const point=direction>0?route.stops.find(q=>q.distance>distance+2):route.stops.findLast(q=>q.distance<distance-2)
  visit(point)
 }
 function visit(point){
  if(!point)return
  time=point.distance/route.length*route.duration
  playing=false;last=undefined;reset()
  focus=point
 }
 list.onchange=()=>{visit(route.stops[list.selectedIndex]);list.selectedIndex=-1}
 $('cruise').disabled=false
 $('cruise').onclick=()=>start(cruises[0])
 $('cruiseExit').onclick=exit
 $('cruisePlay').onclick=play
 $('cruiseView').onclick=reset
 $('cruisePrev').onclick=()=>jump(-1)
 $('cruiseNext').onclick=()=>jump(1)
 $('cruiseRate').onclick=()=>{rate=rate===64?1:rate*2;last=undefined;update()}
 select.onchange=()=>start(cruises.find(r=>r.id===select.value))
 seek.oninput=()=>{
  time=+seek.value;focus=null
  if(playing&&time>=route.duration){
   if(repeat.checked)time=0
   else playing=false
  }
  last=undefined;update()
 }
 window.addEventListener('keydown',e=>{
  if(!active())return
  e.stopImmediatePropagation()
  if(e.key==='Escape')exit()
  if(e.code==='Space'&&e.target===pad){e.preventDefault();if(!e.repeat)play()}
 },true)
 window.addEventListener('popstate',exit)
 document.addEventListener('visibilitychange',()=>{last=undefined})
 function frame(now,dark){
  if(playing&&last!==undefined&&!document.hidden){
   time=advanceCruise(time,Math.min(.25,(now-last)/1000)*rate,route.duration,repeat.checked)
   if(time>=route.duration)playing=false
  }
  last=now
  const p=route.sample(time),y=height(p.x,p.z)
  boat.move(route,p,time,y,dark)
  const arrived=time>=route.duration
  $('cruisePlay').textContent=arrived?'다시 출항':playing?'일시 정지':'계속 이동'
  $('cruiseRate').textContent=rate+'×'
  $('cruisePrev').disabled=p.distance<2
  $('cruiseNext').disabled=!p.next
  $('cruisePoint').textContent=arrived?'여의도 도착':focus?.label||(p.next?'다음 · '+p.next.label:'여의도 입항')
  $('cruiseDistance').textContent=(p.distance/1000).toFixed(1)+' / '+(route.length/1000).toFixed(1)+' km'
  seek.value=time
  seek.setAttribute('aria-valuetext',Math.floor(time/60)+'분 / '+route.minutes+'분')
  if(playing)update()
  // Forward view follows the boat. At a selected stop, fit both bankside
  // landmark and boat, without rotating or panning the user's city map.
  const target=focus?.bridge||subjects[focus?.label],ratio=innerWidth/innerHeight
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
   const bank=subjects[stop.label],delta=Math.abs(stop.distance-p.distance)
   if(!bank||delta>=220)continue
   const w=(1+Math.cos(Math.PI*delta/220))/2
   const dx=bank.x-p.x,dz=bank.z-p.z
   x+=(p.x+dx*.46-x)*w;z+=(p.z+dz*.46-z)*w
   const fit=(Math.hypot(dx,dz)+150)*Math.max(1,ratio)
   span+=Math.max(0,fit-span)*w
  }
  return {x,z,y:y+5,a,e:orbit.elevation,span:span*orbit.zoom}
 }
 const requested=cruises.find(c=>c.id===new URLSearchParams(location.search).get('cruise'))
 if(requested)start(requested)
 return {active,frame}
}

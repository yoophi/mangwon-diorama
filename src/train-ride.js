import {trainPin} from './train-pin.js'
import {clamp} from './metro-grid.js'
import {trainLocation,nearbyStep} from './train-gps.js'
import {trainPlanner} from './train-planner.js'
const $=id=>document.getElementById(id)
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

// Only station names stay on screen. Route paint belongs to the ground.
function paint(canvas,sample,project,visibility,pin){
 const {step}=sample
 canvas.hidden=!visibility.names||!step
 if(canvas.hidden)return
 const ratio=Math.min(devicePixelRatio,2)
 const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d')
 ctx.setTransform(ratio,0,0,ratio,0,0)
 ctx.clearRect(0,0,innerWidth,innerHeight)
 const [mx,my]=project(sample)
 for(const q of [step.a,step.b]){
  const [x,y]=project(q)
  ctx.font='bold 13px system-ui';ctx.textAlign='center'
  const width=ctx.measureText(q.name).width+18
  const overlaps=visibility.pin&&Math.abs(x-mx)<width/2+20&&y>my-44&&y<my+42
  const dy=overlaps?Math.max(27,my-y+28):Math.hypot(x-mx,y-my)<45?42:-23
  ctx.fillStyle='#163838ee';ctx.beginPath();ctx.roundRect(x-width/2,y+dy-14,width,26,11);ctx.fill()
  ctx.fillStyle='white';ctx.fillText(q.name,x,y+dy+4)
 }
 if(visibility.pin)pin.cutout(ctx,mx,my)
}

export function trainRide({nav,update,enabled,height,project,visibility}){
 const hud=$('trainHud'),pad=$('trainPad'),seek=$('trainSeek'),tilt=$('trainTilt')
 let plan,graph,playing=false,last,elapsed=0,rate=1,bearing,zoom,sample
 const active=()=>!hud.hidden
 const gps=trainLocation($,update)
 function locate(){
  playing=false;last=undefined
  gps.start()
 }
 $('trainGps').onclick=()=>gps.active?gps.stop():locate()
 function reset(){
  bearing=0;zoom=1;tilt.value=57;update()
 }
 function start(route,live){
  nav.stop()
  plan=route;elapsed=0;rate=1;playing=true;last=undefined
  graph={
   links:plan.steps.map(s=>({points:s.track.points,colors:[s.train.line.color]})),
   stops:[...new Set(plan.steps.flatMap(s=>[s.a,s.b]))]
  }
  seek.max=plan.duration
  hud.hidden=false;document.body.classList.add('onTrain')
  reset();pad.focus()
  if(live)locate()
 }
 const open=trainPlanner(start,enabled)
 function exit(){
  if(!active())return
  gps.stop();pointers.clear()
  playing=false;hud.hidden=true;document.body.classList.remove('onTrain')
  update()
 }
 function play(){
  if(gps.active)return
  if(elapsed>=plan.duration)elapsed=0
  playing=!playing;last=undefined;update()
 }
 $('trainExit').onclick=exit
 $('trainBack').onclick=()=>{exit();open()}
 $('trainReset').onclick=reset
 $('trainPlay').onclick=play
 $('trainRate').onclick=()=>{rate=rate===64?1:rate*2;last=undefined;update()}
 tilt.oninput=update
 seek.oninput=()=>{
  elapsed=+seek.value
  if(elapsed>=plan.duration-.05){elapsed=plan.duration;playing=false}
  last=undefined;update()
 }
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
 window.addEventListener('keydown',e=>{
  if(!active())return
  e.stopImmediatePropagation()
  if(e.key==='Escape')exit()
  if(e.code==='Space'&&e.target===pad){e.preventDefault();if(!e.repeat)play()}
 },true)
 window.addEventListener('popstate',exit)
 document.addEventListener('visibilitychange',()=>{last=undefined})
 function pose({x,z}){
  return {x,z,y:height(x,z),a:bearing,e:+tilt.value*Math.PI/180,span:zoom*clamp(innerWidth*1.1,700,1600)}
 }
 function liveFrame(now){
  const location=gps.position(now)
  const step=location&&nearbyStep(plan,location)
  sample=location?{...location,step}:null
  $('trainLine').textContent='GPS · '+(step?.train.line.name||'내 위치')
  $('trainLine').style.setProperty('--line',step?.train.line.color||'#12665e')
  $('trainNext').textContent=!location?'위치 대기 중':step?step.a.name+' → '+step.b.name:'선택 경로 밖'
  $('trainVelocity').textContent=location?'±'+Math.ceil(location.accuracy)+' m':''
  $('trainTime').textContent=gps.stale&&location?'마지막 위치':''
  $('trainDestination').textContent='목적지 · '+plan.legs.at(-1).to.name
  return pose(location||plan.sample(elapsed))
 }
 function frame(now){
  if(gps.active)return liveFrame(now)
  if(playing&&last!==undefined&&!document.hidden){
   elapsed=Math.min(plan.duration,elapsed+Math.min((now-last)/1000,.5)*rate)
   if(elapsed>=plan.duration)playing=false
  }
  last=now
  sample=plan.sample(elapsed)
  const {step,phase,kmh,wait}=sample
  const line=step.train.line
  $('trainLine').textContent=line.name+' · 모의 운행'
  $('trainLine').style.setProperty('--line',line.color)
  $('trainNext').textContent=phase==='운행'?'다음 역 · '+step.b.name:phase==='도착'?step.b.name+' 도착':step.a.name+' '+phase+' · '+Math.ceil(wait)+'초'
  $('trainVelocity').textContent=Math.round(kmh)+' km/h'
  $('trainTime').textContent=clock(elapsed)+' / '+clock(plan.duration)
  $('trainDestination').textContent=plan.legs.at(-1).to.name+' · 남은 '+((plan.metres-sample.distance)/1000).toFixed(1)+' km'
  $('trainPlay').textContent=phase==='도착'?'다시 출발':playing?'일시 정지':'계속 이동'
  $('trainRate').textContent=rate+'×'
  seek.value=elapsed
  if(playing)update()
  return pose(sample)
 }
 let pin
 function draw(renderer,camera,pose){
  $('trainPin').hidden=!sample||!visibility.pin
  if(!sample){$('trainPath').hidden=true;return}
  if(visibility.pin){
   pin??=trainPin()
   pin.render(renderer,camera,pose,gps.stale)
  }
  paint($('trainPath'),sample,q=>project(q.x,height(q.x,q.z),q.z),visibility,pin)
 }
 return {active,frame,draw,get surface(){return visibility.lines?graph:null}}
}

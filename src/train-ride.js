import {clamp} from './metro-grid.js'
import {trainPlanner} from './train-planner.js'
const $=id=>document.getElementById(id)
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

// Screen-space symbols stay legible above buildings. The camera centre
// follows the terrain, independently of the saved map pose.
function paint(canvas,plan,sample,project){
 const ratio=Math.min(devicePixelRatio,2)
 const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d')
 ctx.setTransform(ratio,0,0,ratio,0,0)
 ctx.clearRect(0,0,innerWidth,innerHeight)
 const {step,phase}=sample
 let angle
 const stops=new Map()
 for(const s of plan.steps){
  const [x,y]=project(s.a),[u,v]=project(s.b)
  if(s===step)angle=Math.atan2(v-y,u-x)
  if(Math.min(x,u)>innerWidth+100||Math.max(x,u)<-100||Math.min(y,v)>innerHeight+50||Math.max(y,v)<-50)continue
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
  ctx.strokeStyle='#ffffffde';ctx.lineWidth=8;ctx.stroke()
  ctx.strokeStyle=s.train.line.color;ctx.lineWidth=5;ctx.stroke()
  stops.set(s.a,[x,y]);stops.set(s.b,[u,v])
 }
 const [mx,my]=project(sample)
 for(const [q,[x,y]] of stops){
  ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI)
  ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#173737';ctx.lineWidth=2;ctx.stroke()
  if(q!==step.a&&q!==step.b)continue
  const near=Math.hypot(x-mx,y-my)<45
  const dy=near?42:-23
  ctx.font='bold 13px system-ui';ctx.textAlign='center'
  const width=ctx.measureText(q.name).width+18
  ctx.fillStyle='#163838ee';ctx.beginPath();ctx.roundRect(x-width/2,y+dy-14,width,26,11);ctx.fill()
  ctx.fillStyle='white';ctx.fillText(q.name,x,y+dy+4)
 }
 ctx.save();ctx.translate(mx,my);ctx.rotate(angle)
 ctx.shadowColor='#132b3990';ctx.shadowBlur=6
 const color=step.train.line.color
 ctx.fillStyle='#fff';ctx.strokeStyle='#19313b';ctx.lineWidth=1.5
 ctx.beginPath();ctx.roundRect(-23,-9,46,18,[4,9,9,4]);ctx.fill();ctx.stroke()
 ctx.shadowBlur=0
 ctx.fillStyle=color;ctx.fillRect(-21,-7,36,3);ctx.fillRect(-21,4,36,3)
 ctx.fillStyle='#1c3542'
 for(let x=-18;x<=6;x+=8)ctx.fillRect(x,-2,5,4)
 ctx.beginPath();ctx.moveTo(14,-5);ctx.lineTo(20,0);ctx.lineTo(14,5);ctx.fill()
 if(phase!=='운행'){
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,29,0,2*Math.PI);ctx.stroke()
 }
 ctx.restore()
}

export function trainRide({nav,update,enabled,height,project}){
 const hud=$('trainHud'),pad=$('trainPad'),seek=$('trainSeek'),tilt=$('trainTilt')
 let plan,playing=false,last,elapsed=0,rate=1,bearing,zoom,sample
 const active=()=>!hud.hidden
 function reset(){
  bearing=0;zoom=1;tilt.value=57;update()
 }
 function start(route){
  nav.stop()
  plan=route;elapsed=0;rate=1;playing=true;last=undefined
  seek.max=plan.duration
  $('trainDestination').textContent=plan.legs.at(-1).to.name+' 도착 예정'
  hud.hidden=false;document.body.classList.add('onTrain')
  reset();pad.focus()
 }
 const open=trainPlanner(start,enabled)
 function exit(){
  if(!active())return
  playing=false;hud.hidden=true;document.body.classList.remove('onTrain')
  update()
 }
 function play(){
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
 function frame(now){
  if(playing&&last!==undefined&&!document.hidden){
   elapsed=Math.min(plan.duration,elapsed+Math.min((now-last)/1000,.5)*rate)
   if(elapsed>=plan.duration)playing=false
  }
  last=now
  sample=plan.sample(elapsed)
  const {step,phase,kmh,wait,x,z}=sample
  const line=step.train.line
  $('trainLine').textContent=line.name+' · 버드뷰'
  $('trainLine').style.setProperty('--line',line.color)
  $('trainNext').textContent=phase==='운행'?'다음 역 · '+step.b.name:phase==='도착'?step.b.name+' 도착':step.a.name+' '+phase+' · '+Math.ceil(wait)+'초'
  $('trainVelocity').textContent=Math.round(kmh)+' km/h'
  $('trainTime').textContent=clock(elapsed)+' / '+clock(plan.duration)
  $('trainDestination').textContent=plan.legs.at(-1).to.name+' · 남은 '+((plan.metres-sample.distance)/1000).toFixed(1)+' km'
  $('trainPlay').textContent=phase==='도착'?'다시 출발':playing?'일시 정지':'계속 이동'
  $('trainRate').textContent=rate+'×'
  seek.value=elapsed
  if(playing)update()
  return {x,z,y:height(x,z),a:bearing,e:+tilt.value*Math.PI/180,span:zoom*clamp(innerWidth*1.1,700,1600)}
 }
 return {active,frame,draw:()=>paint($('trainPath'),plan,sample,q=>project(q.x,height(q.x,q.z),q.z))}
}

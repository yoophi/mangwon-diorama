import * as T from 'three'
import {birdPad} from './bird-pad.js'
import {modelWidth} from './metro-grid.js'
import {floorHeight} from './walk-camera.js'
import {balloon,flightAt,launch,launchClearance,positionLens,timeAtHeight} from './seouldal.js'

const $=id=>document.getElementById(id)
const rad=Math.PI/180
const looks={
 river:[2250,1950,5],assembly:[937,2589,92],parc:[2093,3171,166],ifc:[1982,3346,155]
}
export function seouldalTour({scene,stream,update,prepare,enabled,nav,height}){
 const hud=$('dalHud'),pad=$('dalPad'),alt=$('dalHeight'),tilt=$('dalTilt')
 const play=$('dalPlay'),rate=$('dalRate'),rotate=$('dalRotate'),outside=$('dalOutside')
 const orbit=birdPad(pad,tilt,update)
 const camera=new T.PerspectiveCamera(56,1,.09,4600)
 // Keep nearby geometry detailed, and stream the visible sector beyond it.
 const area=new T.OrthographicCamera(-220,220,220,-220,1,2400)
 const {x,z,duration}=launch
 area.up.set(0,0,-1);area.position.set(x,1200,z);area.lookAt(x,0,z);area.updateMatrixWorld()
 const sight=new T.Frustum(),matrix=new T.Matrix4(),fog=new T.Fog(0xe5eced,600,4200)
 const active=()=>!hud.hidden
 let model,restore,time,playing,last,speed,external,turn,spin,deck,ready
 function address(on){
  const url=new URL(location.href)
  if(on)url.searchParams.set('seouldal','1')
  else url.searchParams.delete('seouldal')
  history.replaceState(history.state,'',url)
 }
 function target(name){
  const [a,b,h]=looks[name]
  turn=0;spin=false
  const pitch=Math.atan2(deck+1.6-h,Math.hypot(a-x,b-z))/rad
  orbit.reset(Math.atan2(a-x,z-b),external?8:!ready?7:pitch)
 }
 function start(){
  if(active()||!enabled())return
  nav.stop()
  restore=prepare()
  model??=balloon()
  scene.add(model.root);scene.fog=fog
  hud.hidden=false;document.body.classList.add('onDal')
  address(true)
  last=undefined;time=0;speed=15;playing=true;external=false;ready=false;deck=0
  $('dalLight').value=''
  target('river');pad.focus()
 }
 function exit(e){
  if(!active())return
  if(e?.type!=='popstate')address(false)
  orbit.clear();model.root.removeFromParent();scene.fog=null
  hud.hidden=true;document.body.classList.remove('onDal')
  document.body.style.removeProperty('--dal-sky')
  restore();update();$('menuToggle').focus()
 }
 $('dalStart').disabled=false
 $('dalStart').onclick=start
 $('dalExit').onclick=exit
 $('dalLight').onchange=update
 function toggle(){
  if(time>=duration)time=0
  playing=!playing;last=undefined;update()
 }
 play.onclick=toggle
 rate.onclick=()=>{speed=({1:5,5:15,15:30,30:1})[speed];last=undefined;update()}
 rotate.onclick=()=>{spin=!spin;last=undefined;update()}
 outside.onclick=()=>{
  external=!external
  orbit.reset(orbit.bearing,external?9:8)
  pad.focus()
 }
 alt.oninput=()=>{
  time=timeAtHeight(+alt.value,flightAt(time).phase==='하강')
  playing=false;last=undefined;update()
 }
 for(const el of hud.querySelectorAll('[data-look]'))el.onclick=()=>target(el.dataset.look)
 pad.addEventListener('pointerdown',()=>{spin=false;update()})
 window.addEventListener('keydown',e=>{
  if(!active())return
  e.stopImmediatePropagation()
  if(e.key==='Escape')exit()
  if(e.target!==pad)return
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();spin=false
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn+=(e.key==='ArrowLeft'?-1:1)*5*rad
   else tilt.value=+tilt.value+(e.key==='ArrowUp'?-5:5)
   update()
  }
 },true)
 window.addEventListener('popstate',exit)
 document.addEventListener('visibilitychange',()=>{last=undefined;if(active())update()})
 function frame(now,layers,env){
  const dt=last===undefined||document.hidden||!ready?0:Math.min(.25,(now-last)/1000)
  last=now
  if(playing)time=Math.min(duration,time+dt*speed)
  if(time===duration)playing=false
  if(spin)turn+=dt*rad*6
  const {altitude,phase}=flightAt(time),heading=orbit.bearing+turn,aspect=innerWidth/innerHeight
  const view={x,z,y:deck,span:modelWidth(innerWidth)*1.1,sight,panorama:true,clearance:launchClearance}
  const base=floorHeight(stream.floors(),x,z)
  deck=model.place(base??height(x,z),altitude,env.dark,heading)
  positionLens(camera,deck,heading,orbit.elevation,orbit.zoom,aspect,external)
  sight.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const state=stream.sync(area,view,layers,false,env,false)
  ready=base!=null||!!state.missing||state.level<2
  if(!ready&&floorHeight(stream.floors(),x,z)!=null)update()
  const night=env.dark>.5
  fog.color.set(night?0x354664:0xe5eced)
  const horizon=50-50*Math.tan(-camera.rotation.x)/Math.tan(camera.fov*rad/2)
  document.body.style.setProperty('--dal-sky','linear-gradient('+(night?'#08112c,#354664':'#68b9ef,#e5eced')+' '+Math.max(0,horizon)+'%)')
  $('dalPhase').textContent=!ready?'준비 중':!playing&&time===0?'탑승':phase
  $('dalAltitude').textContent=Math.round(altitude)+' m'
  $('dalElapsed').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')+' / 15:00'
  $('dalBearing').textContent=['북','북동','동','남동','남','남서','서','북서'][(Math.round(heading/rad/45)%8+8)%8]
  alt.value=altitude
  play.textContent=time===duration?'다시 비행':playing?'일시 정지':'비행 시작'
  rate.textContent=speed+'×'
  rotate.setAttribute('aria-pressed',String(spin))
  outside.textContent=external?'탑승 시점':'기구 보기'
  if(ready&&(playing||spin))update()
  return ready?camera:null
 }
 if(new URLSearchParams(location.search).get('seouldal')==='1')start()
 return {frame,active,get minutes(){return $('dalLight').value}}
}

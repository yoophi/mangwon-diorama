import * as T from 'three'
import {towerAim,towerLens,towerView} from './tower-views.js'
import {birdPad} from './bird-pad.js'
import {modelWidth} from './metro-grid.js'
import {floorHeight} from './walk-camera.js'
import {balloon,flightAt,launch,launchClearance,positionLens,timeAtHeight} from './seouldal.js'

const $=id=>document.getElementById(id)
const rad=Math.PI/180
const looks={
 river:[2250,1950,5],assembly:[937,2589,92],parc:[2093,3171,166],ifc:[1982,3346,155]
}
export function panoramaTour({scene,stream,update,prepare,enabled,nav,height}){
 const hud=$('dalHud'),pad=$('dalPad'),alt=$('dalHeight'),tilt=$('dalTilt')
 const play=$('dalPlay'),rate=$('dalRate'),rotate=$('dalRotate'),outside=$('dalOutside')
 const orbit=birdPad(pad,tilt,update)
 const dayFog=new T.Color(0xe5eced),nightFog=new T.Color(0x354664)
 const daySky=new T.Color(0x68b9ef),nightSky=new T.Color(0x08112c),sky=new T.Color()
 const camera=new T.PerspectiveCamera(56,1,.09,4600)
 // Keep nearby geometry detailed, and stream the visible sector beyond it.
 const area=new T.OrthographicCamera(-220,220,220,-220,1,2400)
 const {duration}=launch
 const buttons=[...hud.querySelectorAll('[data-look]')]
 const flightViews=buttons.map(el=>[el.dataset.look,el.textContent])
 let tower,x,z
 area.up.set(0,0,-1)
 const sight=new T.Frustum(),matrix=new T.Matrix4(),fog=new T.Fog(0xe5eced,600,4200)
 const active=()=>!hud.hidden
 let model,restore,time,playing,last,speed,external,turn,spin,deck,ready
 function address(on){
  const url=new URL(location.href)
  url.searchParams.delete('tower')
  url.searchParams.delete('seouldal')
  if(on){
   if(tower)url.searchParams.set('tower',tower.id)
   else url.searchParams.set('seouldal','1')
  }
  history.replaceState(history.state,'',url)
 }
 function markDirection(name){
  for(const el of buttons){
   if(el.dataset.look===name)el.setAttribute('aria-current','true')
   else el.removeAttribute('aria-current')
  }
 }
 function target(name){
  markDirection(name)
  turn=0;spin=false
  if(tower)return orbit.reset(...towerAim(tower,name))
  const [a,b,h]=looks[name]
  const pitch=Math.atan2(deck+1.6-h,Math.hypot(a-x,b-z))/rad
  orbit.reset(Math.atan2(a-x,z-b),external?8:!ready?7:pitch)
 }
 function selectSite(site){
  tower=site
  x=site?.x??launch.x;z=site?.z??launch.z
  area.position.set(x,1200,z);area.lookAt(x,0,z);area.updateMatrixWorld()
  camera.near=site?2:.09;camera.far=site?6400:4600
  fog.near=site?1150:600;fog.far=site?6050:4200
  hud.classList.toggle('tower',!!site)
  $('dalName').textContent=site?.name??'서울달'
  $('towerInfo').textContent=site?site.floor+' · '+site.altitude:''
  $('towerSwitch').textContent=site?site.switchLabel+' →':''
  tilt.min=site?-12:-48
  const views=site?.views??flightViews
  buttons.forEach((button,i)=>{
   button.dataset.look=views[i][0]
   button.textContent=views[i][1]
  })
  last=undefined;time=0;speed=15;playing=!site;external=false;ready=!!site;deck=0
  address(true)
  target(views[0][0]);pad.focus()
 }
 function start(site){
  if(active()||!enabled())return
  nav.stop()
  restore=prepare()
  if(!site){
   model??=balloon()
   scene.add(model.root)
  }
  scene.fog=fog
  hud.hidden=false;document.body.classList.add('onDal')
  $('dalLight').value=''
  selectSite(site)
 }
 function exit(e){
  if(!active())return
  if(e?.type!=='popstate')address(false)
  orbit.clear();model?.root.removeFromParent();scene.fog=null
  hud.hidden=true;document.body.classList.remove('onDal')
  document.body.style.removeProperty('--dal-sky')
  restore();update();$('menuToggle').focus()
 }
 $('dalStart').disabled=false
 $('dalStart').onclick=()=>start()
 const towers=new Map()
 for(const id of ['namsan','lotte']){
  const site=towerView(id,stream.places)
  if(!site)continue
  towers.set(id,site)
  const button=$(id+'Start')
  button.disabled=false
  button.onclick=()=>start(site)
 }
 $('towerSwitch').disabled=towers.size<2
 $('towerSwitch').onclick=()=>selectSite(towers.get(tower.other))
 $('dalExit').onclick=exit
 $('dalLight').onchange=update
 function toggle(){
  if(time>=duration)time=0
  playing=!playing;last=undefined;update()
 }
 play.onclick=toggle
 rate.onclick=()=>{speed=({1:5,5:15,15:30,30:1})[speed];last=undefined;update()}
 rotate.onclick=()=>{markDirection();spin=!spin;last=undefined;update()}
 outside.onclick=()=>{
  external=!external
  orbit.reset(orbit.bearing,external?9:8)
  pad.focus()
 }
 alt.oninput=()=>{
  time=timeAtHeight(+alt.value,flightAt(time).phase==='하강')
  playing=false;last=undefined;update()
 }
 for(const el of buttons)el.onclick=()=>target(el.dataset.look)
 pad.addEventListener('pointerdown',()=>{spin=false;update()})
 pad.addEventListener('pointermove',e=>{if(e.buttons)markDirection()})
 tilt.addEventListener('input',()=>markDirection())
 window.addEventListener('keydown',e=>{
  if(!active())return
  e.stopImmediatePropagation()
  if(e.key==='Escape')exit()
  if(e.target!==pad)return
  if(e.code==='Space'){e.preventDefault();if(!e.repeat){if(tower)rotate.click();else toggle()}}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();spin=false;markDirection()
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
  if(spin)turn+=dt*rad*6
  const heading=orbit.bearing+turn,aspect=innerWidth/innerHeight
  const view={x,z,span:modelWidth(innerWidth)*1.1,sight,panorama:true}
  if(tower){
   view.y=tower.eye
   towerLens(camera,tower,heading,orbit.elevation,orbit.zoom,aspect)
   sync(view,layers,env)
  }else{
   flightFrame(dt,heading,aspect,view,layers,env)
  }
  fog.color.lerpColors(dayFog,nightFog,env.dark)
  sky.lerpColors(daySky,nightSky,env.dark)
  const horizon=50-50*Math.tan(-camera.rotation.x)/Math.tan(camera.fov*rad/2)
  document.body.style.setProperty('--dal-sky','linear-gradient('+sky.getStyle()+','+fog.color.getStyle()+' '+Math.max(0,horizon)+'%)')
  $('dalBearing').textContent=['북','북동','동','남동','남','남서','서','북서'][(Math.round(heading/rad/45)%8+8)%8]
  rotate.setAttribute('aria-pressed',String(spin))
  if(ready&&(playing||spin))update()
  return ready?camera:null
 }
 function sync(view,layers,env){
  sight.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  return stream.sync(area,view,layers,false,env,false)
 }
 function flightFrame(dt,heading,aspect,view,layers,env){
  if(playing)time=Math.min(duration,time+dt*speed)
  if(time===duration)playing=false
  const {altitude,phase}=flightAt(time)
  const base=floorHeight(stream.floors(),x,z)
  deck=model.place(base??height(x,z),altitude,env.dark,heading)
  view.y=deck;view.clearance=launchClearance
  positionLens(camera,deck,heading,orbit.elevation,orbit.zoom,aspect,external)
  const state=sync(view,layers,env)
  ready=base!=null||!!state.missing||state.level<2
  if(!ready&&floorHeight(stream.floors(),x,z)!=null)update()
  $('dalPhase').textContent=!ready?'준비 중':!playing&&time===0?'탑승':phase
  $('dalAltitude').textContent=Math.round(altitude)+' m'
  $('dalElapsed').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')+' / 15:00'
  alt.value=altitude
  play.textContent=time===duration?'다시 비행':playing?'일시 정지':'비행 시작'
  rate.textContent=speed+'×'
  outside.textContent=external?'탑승 시점':'기구 보기'
 }
 const params=new URLSearchParams(location.search)
 const requested=towers.get(params.get('tower'))
 if(requested)start(requested)
 else if(params.get('seouldal')==='1')start()
 return {frame,active,get minutes(){return $('dalLight').value}}
}

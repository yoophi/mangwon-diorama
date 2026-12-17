import {lockPageZoom} from './page-zoom.js'
import {streetPose} from './street-facing.js'
import {roseMatch} from './rose-site.js'
import {bikeControl} from './bike-roads.js'
import {railSurface} from './rail-surface.js'
import {riverFrame,riverVisible,loadRiver,waves} from './han-water.js'
import {lightLandmark} from './landmarks.js'
import {clockControls} from './clock-ui.js'
import {seasons,showPlayback,nextDayDuration,mapScale,saveScene,groups as groupNames,labelSelection,labelDialog} from './map-ui.js'
import {atlasMaps} from './atlas-maps.js'
import {homeSpan} from './overview.js'
import {lineHitsLabel} from './local.js'
import {mapKey} from './locations.js'
import {layerPanel,layerSelection,preset} from './model-layers.js'
import {spacePan} from './space-pan.js'
import {lotteSource,towerSource} from './tower.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {neighborPlane} from './neighbor-plane.js'
import {regions,gangnam,radius,bounds} from './regions.js'
import {tile} from './tile.js'
import {inside} from './geography.js'
import {heightText,provenance,meters} from './heights.js'

lockPageZoom(window)
const $=s=>document.querySelector(s),canvas=$('canvas'),dialog=$('dialog'),body=$('#body')
const {min,max,abs,PI,sin,cos}=Math
const solo=new URLSearchParams(location.search).has('gangnam'),all=solo?[gangnam]:regions
const riverReady=solo?null:loadRiver()
const home=solo?gangnam:regions[4],extent=1000
const initial=all.find(t=>t.id===location.hash.slice(1))||home
document.title=initial.name+' · 2 × 2 km | 서울 3D'
$('h1').textContent=initial.name
$('#area').innerHTML=(solo?'GANGNAM':'SEOUL · '+regions.length+'구역')+'<br><small>2 km × 2 km</small>'
function add(parent,tag,text,fn){
 const el=document.createElement(tag);el.textContent=text
 if(fn)el.onclick=fn
 parent.append(el);return el
}
const btn=(sel,text,fn)=>add($(sel),'button',text,fn)
function link(el,name,url){
 const a=add(el,'a',name)
 a.href=url;return a
}

const press=(el,on)=>el.setAttribute('aria-pressed',on)
function modal(title){body.replaceChildren();add(body,'h2',title);dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,32000)
const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
r.localClippingEnabled=true
r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFShadowMap
const sky=new T.HemisphereLight(0xf3faff,0xe1c9b9,1.9),sun=new T.DirectionalLight(0xffeed9,2.1)
scene.add(sky,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth>700?2048:1024)
sun.shadow.bias=-.00012;sun.shadow.normalBias=.26
const ctl=new OrbitControls(camera,canvas)
const spaceHeld=spacePan(canvas,dialog,{
 tap:()=>$('#play').click(),
 change:held=>{ctl.mouseButtons.LEFT=held?T.MOUSE.PAN:T.MOUSE.ROTATE}
})
ctl.screenSpacePanning=false;ctl.minZoom=.12;ctl.maxZoom=27;ctl.maxPolarAngle=1.33;ctl.minPolarAngle=.001
const tiles=[],pins=$('#labels'),card=$('#card')
let dirty=true,shadow=true,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,speed=1,duration=120
let focus=home,chosen=null,last=0
const clock=clockControls(()=>{lighting();playback()})
const environment=clock.state
let browsing=false,loading=false,maps,mode=null,before=null,modeTicket=0
const layers=layerSelection()
const adjacent=solo?null:neighborPlane(scene,$('#grid'),navigate,()=>{dirty=true})
const span=()=>2000/camera.zoom
function resize(){
 r.setPixelRatio(min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight,false)
 const height=1000*innerHeight/innerWidth
 Object.assign(camera,{left:-1000,right:1000,top:height,bottom:-height})
 camera.updateProjectionMatrix();dirty=true
}
window.onresize=()=>{resize();if(browsing&&!mode)overview()}
resize()
function move(x,z,w,y=20,angle=-.38,tilt=.74){
 if(!mode&&!layers.ground||mode==='plane'||mode==='roads')y=0
 ctl.target.set(x,y,z)
 camera.position.copy(ctl.target).add(new T.Vector3().setFromSphericalCoords(14500,tilt,angle))
 camera.zoom=max(.12,min(27,2000/w));camera.updateProjectionMatrix();ctl.update()
 shadow=dirty=true
}
function reset(){card.hidden=true;chosen=null;dirty=true}
function expand(){
 if(!browsing)return
 browsing=false;document.body.classList.remove('browsing')
 press($('#overview'),false)
 dirty=true
}
function overview(){
 closeMode(false);reset()
 browsing=true;press($('#overview'),true)
 document.body.classList.add('browsing')
 const peak=layers.ground&&focus.D?Math.max(...focus.D.terrain.flat()):0
 const rise=max(0,peak-120)
 move(focus.x,focus.z,homeSpan(innerWidth/innerHeight)+rise*.6,rise*.4,-PI/4,PI/3)
}
function navigate(q){
 if(loading)return
 if(focus.id===q.id)overview()
 else location.hash=q.id
}
function release(old){
 scene.remove(old.group)
 old.model.surfaces.dispose();old.model.rim.dispose()
 old.group.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()
 })
}
async function select(){
 const q=all.find(t=>t.id===location.hash.slice(1))||home
 const ticket=++revision
 loading=true;$('#loading').hidden=false
 $('#loading').textContent=q.name+' · 지도를 불러오는 중'
 try{
  const [t]=await Promise.all([tile(q),riverReady])
  if(ticket!==revision){release(t);return}
  closeMode(false);maps?.dispose()
  for(const old of tiles)release(old)
  maps=atlasMaps(t)
  tiles.length=0;focus=t;tiles.push(t);sides(t);scene.add(t.group)
  base.position.set(t.x,-60,t.z)
  applyLayers()
  adjacent?.reset(t)
  // The independent Gangnam model's centre lies in the Yeoksam cell (EXPANSION.md).
  cityLink.href='./metro.html?from='+(solo?'x6z3':q.id)
  $('h1').textContent=q.name
  $('.brand').classList.toggle('long',q.name.length>4)
  document.title=q.name+' · 2 × 2 km | 서울 3D'
  overview()
  if(solo){expand();move(0,0,905,45,-.52,.93)}
  lighting()
  document.body.dataset.ready=q.id
  $('#loading').hidden=true;loading=false
  if(tiles[0].D.street.length===0&&!solo)$('#hint').textContent='서울시 가로수 자료 없음 · 녹지 수목은 모형입니다.'
  else $('#hint').textContent='드래그로 회전 · 스페이스 + 드래그로 이동 · 휠로 확대 · 건물 선택'
 }catch(error){
  if(ticket!==revision)return
  loading=false;$('#loading').textContent='지도를 불러오지 못했습니다. 눌러서 다시 시도'
  $('#loading').onclick=select;console.error(error)
 }
}
function details(name,lines,url){
 card.replaceChildren();card.hidden=false
 add(card,'button','×',reset).ariaLabel='닫기'
 add(card,'b',name)
 for(const t of lines.filter(Boolean))add(card,'div',t)
 if(url&&/^https?:/.test(url)){const a=link(card,'자료 출처 ↗',url);a.target='_blank';a.rel='noopener'}
 dirty=true
}
function sourceOf(t,row){
 if(row[6]?.outline)return '건물 윤곽 · '+(row[6].outline==='image'?'항공영상 추정':'OpenStreetMap')
 if(row[6]?.kind==='ecc')return '건물 윤곽 · OpenStreetMap, 지상부 높이는 모형'
 const origin=t.D.origins?.[t.D.buildings.indexOf(row)]
 return '건물 윤곽 · '+(origin==='OSM'?'OpenStreetMap':origin||'서울시')
}
function place(tile,p){
 const [kind,name,x,z,addr,info,url]=p
 const b=tile.D.buildings.find(row=>row!==tile.golden&&inside([x,z],row[0]))
 dialog.close();closeMode(true);expand();chosen=p;focus=tile
 const monument=tile.monuments.get(p)
 if(monument){
  const {s,obj}=monument
  if(!layers.ground||onlyTerrain()||!layers[s.layer]){reset();return}
  if(s.fire||s.civic){
   const pose=streetPose(s,innerWidth/innerHeight)
   move(s.x,s.z,pose.span,pose.y,pose.a,Math.PI/2-pose.e)
  }
  else if(s.id==='seocho-gallery')move(s.x+6,s.z+19,max(140,95*innerWidth/innerHeight),s.ground+8,3.76,.95)
  else if(s.id==='kcc-annex')move(s.x,s.z,max(76,55*innerWidth/innerHeight),s.ground+3,2.26,1)
  else if(s.id==='samseong-167')move(s.x,s.z,max(138,94*innerWidth/innerHeight),s.ground+3,2.48,.82)
  else if(s.id==='baekwoo')move(s.x,s.z,max(78,52*innerWidth/innerHeight),s.ground+8,3.8,.73)
  else if(s.id==='samjung-hotel')move(s.x,s.z,max(131,89*innerWidth/innerHeight),s.ground+15,3.69,1.06)
  else if(s.id==='meridien-seoul'){
   if(tile.id==='x6z3')move(tile.x+x,tile.z+z,max(105,90*innerWidth/innerHeight),s.ground+6,1.12,.55)
   else move(s.x,s.z,max(232,155*innerWidth/innerHeight),s.ground+2,3.82,.75)
  }
  else if(s.id==='lion-factory')move(s.x,s.z,max(94,66*innerWidth/innerHeight),s.ground+4,2.35,.8)
  else if(s.id==='leaders-one')move(s.x,s.z,max(110,77*innerWidth/innerHeight),s.ground+13,-2.1,.99)
  else if(s.id==='rainbow-seocho')move(s.x,s.z,max(98,68*innerWidth/innerHeight),s.ground+10,.69,.89)
  else if(s.id==='sporex-seocho')move(s.x,s.z,max(128,90*innerWidth/innerHeight),s.ground+14,2.52,.96)
  else if(s.id==='seoun-main')move(s.x,s.z,max(205,140*innerWidth/innerHeight),s.ground+8,.367,.62)
  else if(s.id==='garden-suite')move(s.x,s.z,max(245,168*innerWidth/innerHeight),s.ground+s.height*.45,-1.18,1.08)
  else if(s.id==='kukkiwon')move(s.x,s.z,max(112,68*innerWidth/innerHeight),obj.position.y+s.height*.43,-.06,1.12)
  else move(s.x,s.z,max(s.width*1.7,(s.height+s.width*.5)*innerWidth/innerHeight*1.45),s.ground+s.height*.43)
  if(s.structure)details(name,[s.length+' m · 반영 폭 '+s.deckWidth+' m','서울시 교량 제원과 지도 선형 · 높이 및 세부 형상은 추정'],url)
  else if(s.id==='lotte')details(name,[addr,heightText(b),'시공사 자료와 대장 높이 일치 · 외벽과 상부는 모형'],lotteSource)
  else if(s.id==='namsan')details(name,[addr,'전체 높이 236.7 m · 운영사 자료','OSM 부지 내 대표점 · 전망대와 외형은 모형'],towerSource)
  else details(name,[kind,addr,info],url)
  return
 }
 const height=p===tile.landmark?tile.landmarkHeight:b?.[5]==='서울월드컵경기장'?49.4:b?meters(b):10
 move(tile.x+x,tile.z+z,max(245,height*3.3)*max(1,innerWidth/innerHeight*.78),tile.h(x,z)+height*.43)
 if(!layers.ground||onlyTerrain()||p===tile.landmark&&!layers[tile.towerLayer]){reset();return}
 if(p===tile.landmark){
  if(tile.golden)details(name,[addr,'고층부 60층 · 대장 249.58 m','OSM 동별 외곽 · 저층부 높이와 유리는 모형'],url)
  return
 }
 details(name,[kind,addr,info,info&&b?.[6]?.note===info?null:b?.[5]==='서울월드컵경기장'?'6층 · 최고 49.4 m (서울시설공단)':b&&heightText(b),b&&sourceOf(tile,b),'지표 약 '+Math.round(tile.h(x,z))+' m'],url)
}
const enabled=labelSelection()
const offsets=[[0,0],[-70,-18],[70,-18],[-96,-19],[96,-19],[0,-43],[-40,-57],[40,-57]]
const priority=['주요 명소','공원',...groupNames.filter(k=>k!=='공원'&&k!=='주요 명소')]
function category(v){return groupNames.includes(v)?v:'동네 가게'}
// Dataset links can describe thousands of features. Deduplicate only object URLs.
function objectUrl(p){return p[6]?.match(/openstreetmap\.org\/(?:node|way|relation)\/\d+/)?.[0]}
function refreshLabels(){
 pins.replaceChildren()
 if(mode||!layers.ground||onlyTerrain()||span()>4800&&!browsing)return
 camera.updateMatrixWorld()
 const marked=new Set()
 const controls=[...document.querySelectorAll('#grid button,#card:not([hidden]),.rail button,header .glass,.brand,footer .glass,#scale,#hint')].map(b=>b.getBoundingClientRect()).filter(b=>b.width)
 const marks=[],limit=innerWidth<660?5:16
 function pin(t,p){
  const [kind,name,x,z]=p
  const url=objectUrl(p)
  if(marks.length>=limit||!name||url&&marked.has(url))return
  const monument=t.monuments.get(p)?.s
  if((monument?.large||monument?.commercial)&&p!==chosen)return
  if(monument&&!layers[monument.layer])return
  if(p===t.landmark&&!layers[t.towerLayer])return
  if(!layers.roads&&(kind==='교통'||kind==='자전거'))return
  const i=kind==='주요 명소'||category(kind)==='동네 가게'?t.D.buildings.findIndex(b=>inside([x,z],b[0])):-1
  if(!monument&&i>=0&&p!==t.landmark&&!layers[t.model.buildingTypes[i]])return
  const high=t.D.buildings[i]
  const v=new T.Vector3(t.x+x,monument?monument.ground+monument.height:t.h(x,z)+(p===t.landmark?t.landmarkHeight:high?meters(high):10),t.z+z).project(camera)
  const x0=(v.x+1)*innerWidth/2,y0=(1-v.y)*innerHeight/2
  if(x0<0||x0>innerWidth||y0<0||y0>innerHeight)return
  const maxChars=Math.floor(Math.min(innerWidth*.76-28,286)/13)
  const text=name.length<=maxChars?name:name.slice(0,maxChars-1)+'…'
  const w=14+text.length*6.6
  const main=kind==='주요 명소'||kind==='공원'||p===chosen
  for(const [dx,dy] of main?offsets:[[0,0]]){
   const a=x0+dx,b=y0+dy-15
   if(a<w+6||a>innerWidth-w-6||b<42||b>innerHeight-10)continue
   const box=[a,b+15,2*w,x0,y0]
   if(marks.some(other=>abs(a-other[0])<other[2]/2+w+6&&abs(b+15-other[1])<40||lineHitsLabel(other,box)||lineHitsLabel(box,other)))continue
   if(controls.some(r=>a+w>r.left-4&&a-w<r.right+4&&b+4>r.top&&b-36<r.bottom||
     Math.max(a,x0)>r.left&&Math.min(a,x0)<r.right&&y0>r.top&&b<r.bottom))continue
   if(url)marked.add(url)
   marks.push(box)
   const el=add(pins,'button',text,()=>place(t,p))
   if(text!==name){el.title=name;el.ariaLabel=name}
   el.style.left=a+'px';el.style.top=(b+15)+'px'
   const color=kind==='공원'?'#205644e8':kind==='교통'||name.endsWith('역')?'#a45120':kind==='주요 명소'?'#7d4637':category(kind)==='동네 가게'?'#924954':'#1d706d'
   el.style.setProperty('--pin',color)
   el.style.setProperty('--angle',Math.atan2(dx,15-dy)+'rad')
   el.style.setProperty('--line',Math.hypot(dx,15-dy)+'px')
   break
  }
 }
 for(const t of tiles){
  if(!t.group.visible)continue
  if(chosen&&t===focus)pin(t,chosen)
  if(t.landmark&&enabled.has('주요 명소')&&chosen!==t.landmark)pin(t,t.landmark)
  for(const kind of priority){
   if(!enabled.has(kind)||marks.length>=limit)continue
   if(kind==='가로수'){
    if(!layers.trees)continue
    if(span()<1100)for(const [x,z,s,road] of t.D.street){pin(t,[kind,s,x,z,road,'서울시 가로수','https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do']);if(marks.length>=limit)break}
   }else for(const p of t.D.guide)if(p!==chosen&&category(p[0])===kind&&(kind==='주요 명소'||kind==='공원'||span()<1800))pin(t,p)
  }
 }
}
function lighting(){
 const a=(environment.minutes-752)*PI/720,d=environment.dec,l=.6555
 const elevation=sin(l)*sin(d)+cos(l)*cos(d)*cos(a),v=max(0,min(1,(elevation+.1)*4))
 sun.position.set(-sin(a)*cos(d),max(.16,elevation),sin(l)*cos(d)*cos(a)-cos(l)*sin(d)).normalize().multiplyScalar(9000)
 sun.intensity=2.2*v;sky.intensity=.36+1.48*v;sky.color.set(v<.45?0x86a4df:0xf3faff)
 document.body.classList.toggle('night',v<.45)
 for(const t of tiles){
  t.model.night.value=1-v;t.model.night.clock.value=environment.minutes
  for(const {obj} of t.monuments.values())lightLandmark(obj,1-v,environment.quarter)
  t.model.season(environment.quarter,v)
 }
 shadow=dirty=true
}
const base=new T.Mesh(new T.BoxGeometry(2*extent,60,2*extent),new T.MeshLambertMaterial({color:0x957962}))
base.position.y=-60;scene.add(base)
function sides(t){
 const v=[]
 for(const sign of [-1,1])for(const side of [0,1]){
  const q=i=>side?[i,sign*1000]:[sign*1000,i]
  for(let i=-1000;i<1000;i+=15.625)for(const k of [0,1,2,2,1,3]){
   const [x,z]=q(i+(k%2)*15.625)
   v.push(x,k<2?-30:t.h(x,z),z)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
 t.detail.add(new T.Mesh(g,new T.MeshLambertMaterial({color:0xba9576,side:T.DoubleSide})))
}
let waterTime=0,wetView=false
function render(now){
 requestAnimationFrame(render)
 if(document.hidden||dialog.open||!tiles.length)return
 const dt=min(.25,(now-last)/1000)
 if(mode&&!dirty)return
 if(!dirty&&(!environment.day&&(!playing||(!layers.traffic&&!wetView))||now-last<66))return
 last=now
 if(environment.day&&!mode){clock.advance(dt,duration);lighting()}
 const target=ctl.target,range=span()
 camera.updateMatrixWorld()

 if(dirty){
  mapScale(range,ctl.getAzimuthalAngle(),PI/2-ctl.getPolarAngle())
  $('#elevation').hidden=mode==='plane'||mode==='roads'||!mode&&(!layers.ground||browsing)
  $('#elevation').textContent='중심 표고 약 '+Math.round(focus.h(target.x-focus.x,target.z-focus.z))+' m'
  document.body.classList.toggle('detail',range<2040)
  press($('#top'),ctl.getPolarAngle()<.01)
 }
 if(mode){
  maps.draw(mode,camera,canvas);r.render(maps.scene,camera);dirty=false;return
 }
 if(playing)waterTime+=dt
 riverFrame(environment.minutes,environment.dec,waterTime,layers.ground)
 if(dirty)wetView=layers.ground&&riverVisible(camera)
 let count=0
 for(const t of tiles){
  if(dirty&&t.model.update(layers,target.x-t.x,target.z-t.z,range,environment.quarter))shadow=true
  if(layers.traffic)count+=t.move(playing?dt*speed:0,environment.minutes,range)
 }
 $('#volume').textContent='차량 '+count+'대'
 if(shadow){
  const w=min(extent*1.45,max(280,range*.85))
  sun.position.sub(sun.target.position).add(target);sun.target.position.copy(target)
  Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:1,far:17000})
  sun.shadow.camera.updateProjectionMatrix();r.shadowMap.needsUpdate=true;shadow=false
 }
 if(bikes)railSurface(null,{x:target.x,y:target.y,z:target.z,a:ctl.getAzimuthalAngle(),e:PI/2-ctl.getPolarAngle(),span:range},false,bikes.network)
 if(dirty)adjacent?.update(camera,tiles[0].model.night.value)
 r.render(scene,camera)
 if(dirty)refreshLabels()
 dirty=false
}
ctl.addEventListener('change',()=>{
 const v=ctl.target,x=v.x-focus.x,z=v.z-focus.z,dx=x-max(-extent,min(extent,x)),dz=z-max(-extent,min(extent,z))
 camera.position.x-=dx;v.x-=dx;camera.position.z-=dz;v.z-=dz;dirty=true
})
ctl.addEventListener('end',()=>{dirty=shadow=true})
canvas.addEventListener('wheel',expand,{passive:true})
canvas.addEventListener('pointermove',e=>{if(e.buttons&&down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)expand()})
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary)expand()})
const cityLink=$('#expandMap')
const areaButton=$('#tour')
areaButton.lastChild.textContent=solo?'주요 명소':'구역표'
if(!solo)areaButton.querySelector('path').setAttribute('d','M3 3h18v18H3ZM9 3v18M15 3v18M3 9h18M3 15h18')
$('#volume').title='현재 구역에 배치한 모형 차량 수 · 시간대별 교통량'
btn('#views','전경',overview).id='overview'
if(!solo)areaButton.onclick=()=>{
 modal('망원 중심 · '+regions.length+'구역')
 const field=add(body,'input','')
 field.placeholder='구역 이름 검색';field.ariaLabel=field.placeholder
 const hint=add(body,'p','')
 const update=()=>{
  const q=field.value.replace(/\s/g,'')
  const buttons=[...chooser.children]
  const hits=buttons.filter(b=>b.textContent.replace(/\s/g,'').includes(q))
  for(const b of buttons)b.classList.toggle('dim',!hits.includes(b))
  hint.textContent=q?hits.length+'개 구역 · Enter로 첫 결과 이동':'북쪽 ↑ · 한 칸 2 × 2 km · 상하좌우로 스크롤'
  const first=q?hits[0]:chooser.querySelector('[aria-pressed=true]')
  first?.scrollIntoView({block:'center',inline:'center'})
  return first
 }
 field.oninput=update
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&field.value.trim()){e.preventDefault();update()?.click()}}
 const chooser=add(body,'div','');chooser.className='chooser'
 chooser.style.gridTemplateColumns='repeat('+bounds(radius).cols+', minmax(68px,1fr))'
 for(const q of [...regions].sort((a,b)=>a.z-b.z||a.x-b.x)){
  const el=add(chooser,'button',q.name,()=>{dialog.close();navigate(q)})
  press(el,q.id===focus.id)
 }
 update()
}
else areaButton.onclick=()=>find('주요 명소')
btn('#views',solo?'강남대로 374':'망원 중심',()=>solo?tiles.length&&place(tiles[0],tiles[0].D.guide[0]):navigate(home))
link($('#views'),'망원 상세','./mangwon.html')
link($('#views'),solo?'망원권 ↗':'강남대로 374 ↗',solo?'./atlas.html':'./atlas.html?gangnam')
btn('#views','지형만').id='flat'
btn('#views','위에서').id='top'
function playback(){showPlayback(playing,environment.day,speed)}
$('#play').onclick=()=>{playing=!playing;playback()}
$('#rate').onclick=()=>{speed=speed===4?.5:speed*2;playback()}
$('#speed').onclick=()=>{duration=nextDayDuration(duration)}
playback()
for(const [id,k] of [['plus',.69],['minus',1.45],['north',1],['top',1]])$('#'+id).onclick=()=>{
 expand();const {x,y,z}=ctl.target
 move(x,z,span()*k,y,id==='north'||id==='top'?0:ctl.getAzimuthalAngle(),id==='top'?.002:ctl.getPolarAngle())
}
const changeLayers=layerPanel($,layers,applyLayers,undefined,solo?null:waves)
const bikes=solo?null:bikeControl($,()=>{dirty=true})
let previous
function onlyTerrain(){
 return layers.ground&&Object.values(layers).filter(Boolean).length===1
}
function applyLayers(){
 closeMode(true);reset()
 if(base.visible!==layers.ground&&tiles.length){
  const v=ctl.target,y=layers.ground?focus.h(v.x-focus.x,v.z-focus.z)+2:0
  camera.position.y+=y-v.y;v.y=y;ctl.update()
 }
 base.visible=layers.ground
 for(const t of tiles){
  t.select(layers)
  t.model.season(environment.quarter,1-t.model.night.value)
 }
 document.body.classList.toggle('noTraffic',!layers.traffic)
 press($('#flat'),onlyTerrain())
 shadow=dirty=true
}
$('#flat').onclick=()=>{
 if(onlyTerrain())changeLayers(previous||preset('all'))
 else{
  previous=layers.ground?{...layers}:null
  changeLayers(preset('ground'))
 }
}
const modes={height:['heightMode','reliefKey','표고'],plane:['planeMode','planeKey','평면'],land:['landMode','landKey','용지'],roads:['roads','legend','도로망']}
function displayMode(next){
 mode=next
 for(const [name,[button,key]] of Object.entries(modes)){
  press($('#'+button),name===mode);$('#'+key).hidden=name!==mode
 }
 document.body.classList.toggle('relief',!!mode)
 $('#grid').hidden=solo||!!mode
 $('#profilePoints').hidden=!mode||mode==='land'
 $('#dayPlay').disabled=!!mode
 reset();pins.replaceChildren()
}
function closeMode(restore){
 modeTicket++
 if(!mode)return
 displayMode(null)
 if(restore&&before){
  move(...before.pose)
  browsing=before.browsing
  document.body.classList.toggle('browsing',browsing)
  press($('#overview'),browsing)
 }
 before=null
}
async function toggleMode(next){
 if(!maps||loading)return
 if(next===mode){closeMode(true);return}
 const ticket=++modeTicket
 try{await maps.prepare(next)}catch{
  if(ticket===modeTicket){modal('지도 자료 오류');add(body,'p','자료를 불러오지 못했습니다. 다시 선택해 주세요.')}
  return
 }
 if(ticket!==modeTicket)return
 const {x,y,z}=ctl.target
 if(!mode)before={pose:[x,z,span(),y,ctl.getAzimuthalAngle(),ctl.getPolarAngle()],browsing}
 const compare=next==='plane'&&!mode&&span()>=2000
 expand();displayMode(next)
 if(compare)move(x,z,span(),0,ctl.getAzimuthalAngle(),ctl.getPolarAngle())
 else if(next==='plane')move(focus.x,focus.z,homeSpan(innerWidth/innerHeight),0,-PI/4,PI/3)
 else move(focus.x,focus.z,Math.max(2240,2000*innerWidth/Math.max(200,innerHeight-270)),0,0,.002)
}
for(const [key,[id]] of Object.entries(modes))$('#'+id).onclick=()=>toggleMode(key)
$('#save').onclick=()=>{
 if(!maps)return
 saveScene(canvas,focus.name+'-'+seasons[environment.quarter]+'-'+(modes[mode]?.[2]||(!layers.ground?'평면도로':browsing?'전경':'지도')),[$('#profilePoints')],!mode&&layers.ground)
}
$('#layers').onclick=()=>{
 labelDialog(body,enabled,reset)
}
$('#near').onclick=()=>find()
$('#parks').onclick=()=>find('공원')
function find(group){
 modal(group||'동네 정보')
 const field=add(body,'input','');field.placeholder='구역 · 공원 · 역 · 명소 · 편의점 · 화장실';field.ariaLabel=field.placeholder
 if(group)field.placeholder=field.ariaLabel=group+' 이름 검색'
 const list=add(body,'div','');list.id='list'
 function rows(){
  list.replaceChildren()
  const term=field.value.replace(/\s/g,'')
  for(const t of tiles){

   const seen=new Set()
   for(const p of t.D.guide){
    if(group&&p[0]!==group)continue
    const site=t.monuments.get(p)?.s
    const alias=site?.id==='baekwoo'||site?.id==='samjung-hotel'||site?.id==='meridien-seoul'||site?.id==='samseong-167'||site?.id==='kcc-annex'||site?.id==='seocho-gallery'||site?.id==='lion-factory'||site?.id==='leaders-one'||site?.id==='rainbow-seocho'||site?.id==='sporex-seocho'||site?.schoolId||site?.id==='garden-suite'||site?.park==='roses'||site?.civic||site?.fire||site?.parish||site?.dangin?site.alias:''
    if(!(t.name+p[0]+p[1]+p[4]+alias).replace(/\s/g,'').includes(term))continue
    const id=p[1]+'|'+Math.round(p[2]/20)+'|'+Math.round(p[3]/20)
    const url=objectUrl(p)
    if(seen.has(id)||url&&seen.has(url))continue
    seen.add(id)
    if(url)seen.add(url)
    const b=add(list,'button','',()=>place(t,p));add(b,'small',p[0]);add(b,'span',p[1])
    const match=site?.park==='roses'&&roseMatch(term)
    if(match)add(b,'small',match)
   }
  }
  if(!list.childElementCount)add(list,'p','이 구역에 일치하는 장소가 없습니다.')
 }
 field.oninput=rows;rows()
}
$('#about').onclick=()=>{
 modal('자료와 조작법')
 add(body,'p','스페이스를 누른 채 드래그하면 화면이 이동합니다. 지도에서 스페이스는 이동 재생, T는 하루 재생, 방향키는 이동, +와 −는 확대와 축소, Home 또는 0은 전경, Esc는 분석 화면 닫기입니다.')
 add(body,'p','용지는 지도에 기록된 토지 이용과 건물 용도를 보여 줍니다. 평면은 높이 0 m에서 500 m 간격의 격자를 투영합니다. 도로망은 기록된 도로와 보행로, 지하철 일부를 표시합니다.')
 add(body,'p','레이어에서 지형, 도로, 주택, 상업·업무 건물, 기타 건물, 나무, 차량·보행자를 선택합니다. 지형을 꺼도 도로는 높이 0 m 평면에서 볼 수 있습니다. 같은 탭에서 구역을 바꿔도 선택을 유지합니다.')
 const t=tiles[0]
 if(t){
  const d=t.D,b=d.buildings
  const levels=b.filter(q=>q[3]>0).length
  const missing=b.filter(q=>!q[1]&&!q[3]).length
  const fmt=n=>n.toLocaleString('ko-KR')
  const terrain=d.terrain.flat()
  const region=add(body,'section','');region.className='facts'
  add(region,'b',t.name+' · 2 × 2 km')
  add(region,'div','지표 약 '+min(...terrain).toFixed(1)+'~'+max(...terrain).toFixed(1)+' m')
  add(region,'div','건물 윤곽 '+fmt(b.length)+'개 · 대장 높이 '+fmt(levels)+'개')
  add(region,'div','층수로 추정 '+fmt(b.length-levels-missing)+'개 · 층수 미상 '+fmt(missing)+'개')
  add(region,'div',d.street.length?'서울시 가로수 좌표 '+fmt(d.street.length)+'개':'서울시 가로수 기록 없음')
  if(!solo)link(region,'구역별 자료 비교 ↗','https://github.com/yoophi/seoul-tour/blob/main/COVERAGE.md')
 }
 for(const s of [solo?'강남대로 374 중심의 독립된 2 × 2 km 지도입니다.':'점선 바닥을 누르면 이웃 구역으로 이동합니다. 확대 중에는 화면 가장자리의 이름으로도 이동할 수 있습니다.', '드래그로 회전하고 오른쪽 드래그나 두 손가락으로 지도를 옮기세요. 건물을 누르면 층수와 높이 근거가 보입니다.',
 '서울시 건물 윤곽과 건축물대장을 대조하고 시계 밖은 OSM과 Overture로 보완했습니다. 대장 높이가 없으면 층수로 추정하고 층수도 모르면 2층을 가정합니다. 옥상·외벽과 공원 수목은 모형입니다.',
 '지표는 AWS Terrain Tiles의 보정값입니다. 도로·토지·시설은 © OpenStreetMap 기여자, 서울시 가로수와 화장실 자료를 사용했습니다.','지도의 가장자리는 잘린 건물 일부를 포함합니다. 입구·실시간 영업 여부·정확한 길 안내는 제공하지 않습니다.'])add(body,'p',s)
 link(body,'출처와 정확도 ↗','https://github.com/yoophi/seoul-tour/blob/main/EXPANSION.md')
 link(body,'Overture Maps ↗','https://overturemaps.org/attribution/')
 link(body,'© OpenStreetMap ↗','https://www.openstreetmap.org/copyright')
}
$('#volume').onclick=()=>{
 if(!tiles.length)return
 if(environment.day)clock.play(false)
 modal(Math.floor(environment.minutes/60)+'시 교통량')
 add(body,'h3','모형 차량 수 · 시각 선택')
 const hours=add(body,'div','');hours.id='hours'
 focus.hourly().forEach((n,i)=>{
  const b=add(hours,'button',i+'시',()=>{clock.setTime(i*60);dialog.close()})
  b.id='hour'+i;add(b,'small',n+'대');press(b,i===Math.floor(environment.minutes/60))
 })
 add(body,'h3','지점별 관측값')
 add(body,'p','서울 TOPIS 양방향 시간당 평균입니다. 도로별 관측 자료가 없는 곳에는 공통 관측소의 시간대별 비율을 적용합니다. 화면 대수는 현재 구역에 배치한 모형입니다.')
 const used=new Set()
 for(const t of tiles)for(const [k,v] of Object.entries(t.D.flow.stations)){
  if(used.has(k))continue
  used.add(k);add(body,'p',(t.D.flow.fallback===k?'공통 기준 · ':'')+v.name+' · '+v.rate[Math.floor(environment.minutes/60)].toLocaleString()+'대/시간')
 }
 link(body,'교통량 자료 ↗',tiles[0].D.flow.source)
}
let down
canvas.addEventListener('pointermove',e=>{if(!mode)adjacent?.pointer(e,camera)})
canvas.addEventListener('pointerleave',()=>adjacent?.clear())
canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY,spaceHeld()])
canvas.addEventListener('pointerup',e=>{
 if(e.button||!down||down[2]||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 if(mode){if(mode==='land')maps.inspect(e,camera);return}
 if(!layers.ground||onlyTerrain()){adjacent?.click(e,camera);return}
 const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const candidates=tiles.filter(t=>t.group.visible)
 const hit=ray.intersectObjects(candidates.map(t=>t.model.city),false)[0]
 let closest
 for(const t of candidates)for(const [pin,{obj,s}] of t.monuments){
  if(!layers[s.layer])continue
  const h=ray.intersectObject(obj,true)[0]
  if(h&&h.distance<(hit?.distance??Infinity)&&h.distance<(closest?.distance??Infinity))closest={t,pin,distance:h.distance}
 }
 if(closest){place(closest.t,closest.pin);return}
 for(const t of candidates)if(t.tower&&layers[t.towerLayer]){
  const top=ray.intersectObject(t.tower,true)[0]
  if(top&&(!hit||top.distance<hit.distance)){place(t,t.landmark);return}
 }
 if(!hit){if(!adjacent?.click(e,camera))reset();return}
 const t=candidates.find(t=>t.model.city===hit.object)
 const row=t.D.buildings[t.model.buildings.pick(hit.faceIndex)]
 if(!row)return
 details(row[5]||row[4]||'건물 정보',[heightText(row),row[2],provenance(row),sourceOf(t,row),t.name+' 구역'])
})
window.addEventListener('keydown',e=>{
 if(!mapKey(e)||dialog.open||!tiles.length)return
 const actions={Home:'overview','0':'overview','+':'plus','=':'plus','-':'minus'}
 if(e.code==='KeyT')$('#dayPlay').click()
 else if(e.key==='Escape'){if(mode)closeMode(true);else reset()}
 else if(Object.hasOwn(actions,e.key))$('#'+actions[e.key]).click()
 else if(e.key.startsWith('Arrow')){
  expand()
  const a=ctl.getAzimuthalAngle(),m=span()/innerWidth
  const dx=({ArrowRight:30,ArrowLeft:-30}[e.key]||0)*m
  const dz=({ArrowDown:30,ArrowUp:-30}[e.key]||0)*m/Math.cos(ctl.getPolarAngle())
  const d=new T.Vector3(dx*cos(a)+dz*sin(a),0,dz*cos(a)-dx*sin(a))
  ctl.target.add(d);camera.position.add(d);ctl.update();shadow=dirty=true
 }else return
 e.preventDefault()
})
let revision=0
if(solo)$('#grid').hidden=true
if(!solo)window.addEventListener('hashchange',select)
requestAnimationFrame(render)
select().then(()=>{
 const mode=new URLSearchParams(location.search).get('mode')
 if(Object.hasOwn(modes,mode))toggleMode(mode)
})

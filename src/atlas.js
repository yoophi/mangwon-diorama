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

const $=s=>document.querySelector(s),canvas=$('canvas'),dialog=$('dialog'),body=$('#body')
const {min,max,abs,PI,sin,cos}=Math
const solo=new URLSearchParams(location.search).has('gangnam'),all=solo?[gangnam]:regions
const home=solo?gangnam:regions[4],extent=1000
document.title=(solo?'강남대로 374 · 2 × 2 km':'망원 일대 · 2 × 2 km')+' | 서울 3D'
if(solo){$('h1').textContent=home.name;$('#area').innerHTML='GANGNAM<br>2 × 2 km';$('#grid').hidden=true}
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
for(const b of document.querySelectorAll('[data-to]'))b.onclick=()=>$('#'+b.dataset.to).click()
const press=(el,on)=>el.setAttribute('aria-pressed',on)
function modal(title){body.replaceChildren();$('h2').textContent=title;dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,32000)
const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFShadowMap
const sky=new T.HemisphereLight(0xf3faff,0xe1c9b9,1.9),sun=new T.DirectionalLight(0xffeed9,2.1)
scene.add(sky,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth>700?2048:1024)
sun.shadow.bias=-.00012;sun.shadow.normalBias=.26
const ctl=new OrbitControls(camera,canvas)
const spaceHeld=spacePan(canvas,dialog,{
 change:held=>{ctl.mouseButtons.LEFT=held?T.MOUSE.PAN:T.MOUSE.ROTATE}
})
ctl.screenSpacePanning=false;ctl.minZoom=.12;ctl.maxZoom=27;ctl.maxPolarAngle=1.33;ctl.minPolarAngle=.001
const tiles=[],pins=$('#pins'),card=$('#card')
let dirty=true,shadow=true,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,day=false,quarter=0,speed=1,show=true
let focus=home,chosen=null,minutes=870,last=0
let browsing=false,loading=false
const layers=layerSelection()
const adjacent=solo?null:neighborPlane(scene,$('#grid'),navigate,()=>{dirty=true})
const span=()=>2000/camera.zoom
function resize(){
 r.setPixelRatio(min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight,false)
 const height=1000*innerHeight/innerWidth
 Object.assign(camera,{left:-1000,right:1000,top:height,bottom:-height})
 camera.updateProjectionMatrix();dirty=true
}
window.onresize=()=>{resize();if(browsing)overview()}
resize()
function move(x,z,w,y=20,angle=-.38,tilt=.74){
 if(!layers.ground)y=0
 ctl.target.set(x,y,z)
 camera.position.copy(ctl.target).add(new T.Vector3().setFromSphericalCoords(14500,tilt,angle))
 camera.zoom=max(.12,min(27,2000/w));camera.updateProjectionMatrix();ctl.update()
 shadow=dirty=true
}
function reset(){card.hidden=true;chosen=null;dirty=true}
function expand(){
 if(!browsing)return
 browsing=false;document.body.classList.remove('browsing')
 // Reserve space for the newly visible controls before the next animation frame.
 adjacent?.update(camera,tiles[0].model.night.value,browsing)
 dirty=true
}
function overview(){
 reset()
 if(solo){move(0,0,2000*max(1.4,1.16*innerWidth/innerHeight));return}
 browsing=true
 document.body.classList.add('browsing')
 const small=innerWidth<660
 const width=min(innerWidth*(small?.68:.69),innerHeight*.8)
 const height=min(width*.78,innerHeight*(small?.44:.48))
 const ground=layers.ground&&focus.D?.terrain
 const peak=ground?max(...ground.map(row=>max(...row))):0
 const rise=max(0,peak-120)
 move(focus.x,focus.z,(2000+rise*.38)*innerWidth/width,10+rise*.42,small?-.09:-.16,Math.acos(height/width))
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
 loading=true;$('#load').hidden=false
 $('#load').textContent=q.name+' · 지도를 불러오는 중'
 try{
  const t=await tile(q)
  if(ticket!==revision){release(t);return}
  for(const old of tiles)release(old)
  tiles.length=0;focus=t;tiles.push(t);sides(t);scene.add(t.group)
  base.position.set(t.x,-60,t.z)
  applyLayers()
  adjacent?.reset(t)
  // The independent Gangnam model's centre lies in the Yeoksam cell (EXPANSION.md).
  cityLink.href='./seoul.html#'+(solo?'x6z3':q.id)
  $('h1').textContent=q.name
  document.title=q.name+' · 2 × 2 km | 서울 3D'
  if(!solo)$('#area').innerHTML='SEOUL · '+regions.length+'구역<br>2 × 2 km'
  overview()
  if(solo)move(0,0,905,45,-.52,.93)
  lighting()
  document.body.dataset.ready=q.id
  $('#load').hidden=true;loading=false
  if(tiles[0].D.street.length===0&&!solo)$('#caption').textContent='서울시 가로수 자료 없음 · 녹지 수목은 모형입니다.'
  else $('#caption').textContent='드래그로 회전 · 스페이스 + 드래그로 이동 · 휠로 확대 · 건물 선택'
 }catch(error){
  if(ticket!==revision)return
  loading=false;$('#load').textContent='지도를 불러오지 못했습니다. 눌러서 다시 시도'
  $('#load').onclick=select;console.error(error)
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
 const origin=t.D.origins?.[t.D.buildings.indexOf(row)]
 return '건물 윤곽 · '+(origin==='OSM'?'OpenStreetMap':origin||'서울시')
}
function place(tile,p){
 const [kind,name,x,z,addr,info,url]=p
 const b=tile.D.buildings.find(row=>row!==tile.golden&&inside([x,z],row[0]))
 dialog.close();expand();chosen=p;focus=tile
 const height=p===tile.landmark?tile.landmarkHeight:b?.[5]==='서울월드컵경기장'?49.4:b?meters(b):10
 move(tile.x+x,tile.z+z,max(245,height*3.3)*max(1,innerWidth/innerHeight*.78),tile.h(x,z)+height*.43)
 if(!layers.ground||onlyTerrain()||p===tile.landmark&&!layers[tile.towerLayer]){reset();return}
 if(p===tile.landmark){
  if(tile.golden)details(name,[addr,'고층부 60층 · 대장 249.58 m','OSM 동별 외곽 · 저층부 높이와 유리는 모형'],url)
  else if(tile.id==='x9z2')details(name,[addr,heightText(b),'시공사 자료와 대장 높이 일치 · 외벽과 상부는 모형'],lotteSource)
  else details(name,[addr,'전체 높이 236.7 m · 운영사 자료','OSM 부지 내 대표점 · 전망대와 외형은 모형'],towerSource)
  return
 }
 details(name,[kind,addr,info,b?.[5]==='서울월드컵경기장'?'6층 · 최고 49.4 m (서울시설공단)':b&&heightText(b),b&&sourceOf(tile,b),'지표 약 '+Math.round(tile.h(x,z))+' m'],url)
}
const groupNames=['주요 명소','교통','공원','공공시설','편의점','화장실','자전거','가로수','가게']
const enabled=new Set(groupNames.slice(0,3))
function category(v){return groupNames.includes(v)?v:'가게'}
// Dataset links can describe thousands of features. Deduplicate only object URLs.
function objectUrl(p){return p[6]?.match(/openstreetmap\.org\/(?:node|way|relation)\/\d+/)?.[0]}
function refreshLabels(){
 pins.replaceChildren()
 if(!show||!layers.ground||onlyTerrain()||span()>4800&&!browsing)return
 camera.updateMatrixWorld()
 const marked=new Set()
 const controls=[...document.querySelectorAll('#grid button,#card:not([hidden]),nav button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width)
 const marks=[],limit=innerWidth<660?5:16
 function pin(t,p){
  const [kind,name,x,z]=p
  const url=objectUrl(p)
  if(marks.length>=limit||!name||url&&marked.has(url))return
  if(p===t.landmark&&!layers[t.towerLayer])return
  if(!layers.roads&&(kind==='교통'||kind==='자전거'))return
  const i=kind==='주요 명소'||category(kind)==='가게'?t.D.buildings.findIndex(b=>inside([x,z],b[0])):-1
  if(i>=0&&p!==t.landmark&&!layers[t.model.buildingTypes[i]])return
  const high=t.D.buildings[i]
  const v=new T.Vector3(t.x+x,t.h(x,z)+(p===t.landmark?t.landmarkHeight:high?meters(high):10),t.z+z).project(camera)
  const a=(v.x+1)*innerWidth/2,b=(1-v.y)*innerHeight/2-14
  if(browsing&&Math.abs(a-innerWidth/2)>innerWidth*1000/span()-49)return
  if(a<55||a>innerWidth-55||b<130||b>innerHeight-130||a<195&&b<145||marks.some(([i,j])=>abs(a-i)<145&&abs(b-j)<46))return
  const w=Math.min(82,12+name.length*6.2)
  if(controls.some(r=>a+w>r.left-3&&a-w<r.right+3&&b+12>r.top&&b-31<r.bottom))return
  if(url)marked.add(url)
  marks.push([a,b]);const el=add(pins,'button',name,()=>place(t,p))
  el.style.left=a+'px';el.style.top=b+'px'
 }
 for(const t of tiles){
  if(!t.group.visible)continue
  if(chosen&&t===focus)pin(t,chosen)
  if(t.landmark&&enabled.has('주요 명소')&&chosen!==t.landmark)pin(t,t.landmark)
  for(const kind of groupNames){
   if(!enabled.has(kind)||marks.length>=limit)continue
   if(kind==='가로수'){
    if(!layers.trees)continue
    if(span()<1100)for(const [x,z,s,road] of t.D.street){pin(t,[kind,s,x,z,road,'서울시 가로수','https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do']);if(marks.length>=limit)break}
   }else for(const p of t.D.guide)if(p!==chosen&&category(p[0])===kind&&(kind==='주요 명소'||span()<1800))pin(t,p)
  }
 }
}
function lighting(){
 const a=(minutes-752)*PI/720,d=[9,23,-10,-23][quarter]*PI/180,l=.6555
 const elevation=sin(l)*sin(d)+cos(l)*cos(d)*cos(a),v=max(0,min(1,(elevation+.1)*4))
 sun.position.set(-sin(a)*cos(d),max(.16,elevation),sin(l)*cos(d)*cos(a)-cos(l)*sin(d)).normalize().multiplyScalar(9000)
 sun.intensity=2.2*v;sky.intensity=.36+1.48*v;sky.color.set(v<.45?0x86a4df:0xf3faff)
 document.body.classList.toggle('night',v<.45)
 for(const t of tiles){
  t.model.night.value=1-v
  t.model.season(quarter,v)
 }
 $('#time').value=minutes;$('output').value=[Math.floor(minutes/60),Math.floor(minutes%60)].map(x=>String(x).padStart(2,'0')).join(':')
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
function render(now){
 requestAnimationFrame(render)
 if(document.hidden||dialog.open||!tiles.length)return
 const dt=min(.25,(now-last)/1000)
 if(!dirty&&(!day&&(!playing||!layers.traffic)||now-last<66))return
 last=now
 if(day){minutes=(minutes+dt*12)%1440;lighting()}
 const target=ctl.target,range=span()
 camera.updateMatrixWorld()

 let count=0
 for(const t of tiles){
  if(dirty&&t.model.update(layers,target.x-t.x,target.z-t.z,range,quarter))shadow=true
  if(layers.traffic)count+=t.move(playing?dt*speed:0,minutes,range)
 }
 $('#volume').textContent=!layers.traffic?'교통량':'차량 '+count+'대'
 if(shadow){
  const w=min(extent*1.45,max(280,range*.85))
  sun.position.sub(sun.target.position).add(target);sun.target.position.copy(target)
  Object.assign(sun.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:1,far:17000})
  sun.shadow.camera.updateProjectionMatrix();r.shadowMap.needsUpdate=true;shadow=false
 }
 if(dirty)adjacent?.update(camera,tiles[0].model.night.value,browsing)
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
const cityLink=link($('#views'),'서울 전체','./seoul.html')
btn('#views',solo?'전경':'시야 복원',overview)
if(!solo)btn('#views','구역표',()=>{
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
})
const homeButton=btn('#views',solo?'강남대로 374':'망원 중심',()=>solo?tiles.length&&place(tiles[0],tiles[0].D.guide[0]):navigate(home))
link($('#views'),'망원 상세','./')
link($('#views'),solo?'망원권 ↗':'강남대로 374 ↗',solo?'./atlas.html':'./atlas.html?gangnam')
;['봄','여름','가을','겨울'].forEach((name,i)=>{
 const b=btn('#seasons',name,()=>{quarter=i;[...$('#seasons').children].forEach((q,j)=>press(q,i===j));lighting()})
 press(b,!i)
})
$('#time').oninput=e=>{minutes=+e.target.value;day=false;$('#day').textContent='▶';lighting()}
$('#day').onclick=e=>{day=!day;e.currentTarget.textContent=day?'Ⅱ':'▶'}
$('#play').textContent=playing?'Ⅱ':'▶'
$('#play').onclick=e=>{playing=!playing;e.currentTarget.textContent=playing?'Ⅱ':'▶'}
$('#speed').onclick=e=>{speed=speed===4?1:speed*2;e.currentTarget.textContent=speed+'×'}
for(const [id,k] of [['plus',.69],['minus',1.45],['north',1],['top',1]])$('#'+id).onclick=()=>{
 expand();const {x,y,z}=ctl.target
 move(x,z,span()*k,y,id==='north'||id==='top'?0:ctl.getAzimuthalAngle(),id==='top'?.002:ctl.getPolarAngle())
}
const layerButton=btn('#views','레이어',null)
layerButton.id='modelLayers'
if(solo)homeButton.after(layerButton)
else cityLink.after(layerButton)
const changeLayers=layerPanel($,layers,applyLayers)
let previous
function onlyTerrain(){
 return layers.ground&&Object.values(layers).filter(Boolean).length===1
}
function applyLayers(){
 reset()
 if(base.visible!==layers.ground&&tiles.length){
  const v=ctl.target,y=layers.ground?focus.h(v.x-focus.x,v.z-focus.z)+2:0
  camera.position.y+=y-v.y;v.y=y;ctl.update()
 }
 base.visible=layers.ground
 for(const t of tiles){
  t.select(layers)
  t.model.season(quarter,1-t.model.night.value)
 }
 $('#play').hidden=$('#speed').hidden=!layers.traffic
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
$('#save').onclick=()=>{const a=document.createElement('a');a.href=canvas.toDataURL();a.download=document.title+'.png';a.click()}
$('#labels').onclick=()=>{
 modal('지도 라벨')
 if(!tiles[0]?.D.street.length)add(body,'p','서울시 가로수 자료가 없는 구역입니다.')
 const master=add(body,'button','전체 표시 전환',()=>{show=!show;press(master,show);dirty=true})
 press(master,show);add(body,'p','가로수는 확대하면 나타납니다. 겹치는 이름은 숨깁니다.')
 for(const kind of groupNames){
  const b=add(body,'button',kind,()=>{if(enabled.has(kind))enabled.delete(kind);else enabled.add(kind);press(b,enabled.has(kind));show=true;press(master,true);dirty=true})
  press(b,enabled.has(kind))
 }
}
$('#find').onclick=()=>{
 modal('동네 정보')
 const field=add(body,'input','');field.placeholder='구역 · 공원 · 역 · 명소 · 편의점 · 화장실';field.ariaLabel=field.placeholder
 const list=add(body,'div','');list.id='list'
 function rows(){
  list.replaceChildren()
  const term=field.value.replace(/\s/g,'')
  for(const t of tiles){

   const seen=new Set()
   for(const p of t.D.guide){
    if(!(t.name+p[0]+p[1]+p[4]).replace(/\s/g,'').includes(term))continue
    const id=p[1]+'|'+Math.round(p[2]/20)+'|'+Math.round(p[3]/20)
    const url=objectUrl(p)
    if(seen.has(id)||url&&seen.has(url))continue
    seen.add(id)
    if(url)seen.add(url)
    const b=add(list,'button','',()=>place(t,p));add(b,'small',p[0]);add(b,'span',p[1])
   }
  }
 }
 field.oninput=rows;rows()
}
$('#about').onclick=()=>{
 modal('자료와 조작법')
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
  if(!solo)link(region,'구역별 자료 비교 ↗','https://github.com/yoophi/mangwon-diorama/blob/main/COVERAGE.md')
 }
 for(const s of [solo?'강남대로 374 중심의 독립된 2 × 2 km 지도입니다.':'점선 바닥을 누르면 이웃 구역으로 이동합니다. 확대 중에는 화면 가장자리의 이름으로도 이동할 수 있습니다.', '드래그로 회전하고 오른쪽 드래그나 두 손가락으로 지도를 옮기세요. 건물을 누르면 층수와 높이 근거가 보입니다.',
 '서울시 건물 윤곽과 건축물대장을 대조하고 시계 밖은 OSM과 Overture로 보완했습니다. 대장 높이가 없으면 층수로 추정하고 층수도 모르면 2층을 가정합니다. 옥상·외벽과 공원 수목은 모형입니다.',
 '지표는 AWS Terrain Tiles의 보정값입니다. 도로·토지·시설은 © OpenStreetMap 기여자, 서울시 가로수와 화장실 자료를 사용했습니다.','지도의 가장자리는 잘린 건물 일부를 포함합니다. 입구·실시간 영업 여부·정확한 길 안내는 제공하지 않습니다.'])add(body,'p',s)
 link(body,'출처와 정확도 ↗','https://github.com/yoophi/mangwon-diorama/blob/main/EXPANSION.md')
 link(body,'Overture Maps ↗','https://overturemaps.org/attribution/')
 link(body,'© OpenStreetMap ↗','https://www.openstreetmap.org/copyright')
}
$('#volume').onclick=()=>{
 modal(Math.floor(minutes/60)+'시 교통량')
 add(body,'p','서울 TOPIS 양방향 시간당 평균입니다. 도로별 관측 자료가 없는 곳에는 공통 관측소의 시간대별 비율을 적용합니다. 화면 대수는 현재 구역에 배치한 모형입니다.')
 const used=new Set()
 for(const t of tiles)for(const [k,v] of Object.entries(t.D.flow.stations)){
  if(used.has(k))continue
  used.add(k);add(body,'p',(t.D.flow.fallback===k?'공통 기준 · ':'')+v.name+' · '+v.rate[Math.floor(minutes/60)].toLocaleString()+'대/시간')
 }
 link(body,'교통량 자료 ↗',tiles[0].D.flow.source)
}
let down
canvas.addEventListener('pointermove',e=>adjacent?.pointer(e,camera))
canvas.addEventListener('pointerleave',()=>adjacent?.clear())
canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY,spaceHeld()])
canvas.addEventListener('pointerup',e=>{
 if(e.button||!down||down[2]||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 if(!layers.ground||onlyTerrain()){adjacent?.click(e,camera);return}
 const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const candidates=tiles.filter(t=>t.group.visible)
 const hit=ray.intersectObjects(candidates.map(t=>t.model.city),false)[0]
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
let revision=0
if(solo)$('#grid').hidden=true
if(!solo)window.addEventListener('hashchange',select)
requestAnimationFrame(render)
select()

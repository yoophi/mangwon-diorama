import {travelRoads,vehiclePose} from './road-travel.js'
import {trafficSpeed} from './traffic.js'
import {attachLanes,laneOffset} from './road-lanes.js'
import {parishSites} from "./parish-sites.js"
import {paintSchoolTexture} from './school-ground.js'
import {largeSites} from './large-sites.js'
import {prepareApartments} from './apartment-models.js'
import {localSites} from './neighbourhood-sites.js'
import {bikeControl} from './bike-roads.js'
import {railSurface,railMaterial} from './rail-surface.js'
import {waterfront,clearWaterfront} from './waterfront-sites.js'
import {riverMaterial,riverCopy,riverFrame,riverVisible,loadRiver,waves} from './han-water.js'
import {entrances} from './station-exits.js'
import {citySites} from './city-sites.js'
import {grounded,replacements} from './landmark-sites.js'
import {districts,prepareDistricts} from './district-sites.js'
import {riverSites} from './han-crossings.js'
import {commercial} from './commercial-sites.js'
import {makeLandmark,lightLandmark,tileCrossing} from './landmarks.js'
import {clockControls} from './clock-ui.js'
import {seasons,mapScale,showPlayback,nextDayDuration,saveScene} from './map-ui.js'
import {actorModel} from './actors.js'
import {layerPanel,layerSelection} from './model-layers.js'
import {diorama} from './diorama.js'
import {spacePan} from './space-pan.js'
import {home,homeSpan,pose,projectedSquare,drawGrid} from './overview.js'
import {path} from './path.js'
import {exitStops,marketAxis,tourSpan} from './locations.js'
import {elevation,coordinates,landAt} from './geography.js'
import {promenade} from './deck.js'
import {stationStep,advanceWalker,sensor,setDemand,demandByHour,isStationSegment} from './mobility.js'
import {meters,heightText,provenance} from './heights.js'
import {makeRelief} from './relief.js'
import {mapKey} from './locations.js';import {neighborhood} from './local.js'
import * as T from 'three'
const riverReady=loadRiver()
const $=s=>document.querySelector(s),cv=$('#scene'),[D,markings]=await Promise.all(['map','markings'].map(name=>fetch(name+'.json?v=roads4').then(r=>r.json())))
const {sin,cos,PI,hypot,max,min,round}=Math, clamp=(v,a,b)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t
let seed=621
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), pick=a=>a[Math.floor(rand()*a.length)]
prepareDistricts({x:0,z:0},D)
clearWaterfront({x:0,z:0,id:'c'},D)
prepareApartments(D)
const h=(x,z)=>elevation(D.terrain,x,z)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,8000)
const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.localClippingEnabled=true
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(0xfff3d8,2.15),sky=new T.HemisphereLight(0xf1f8ff,0xe3d3cd,1.84)
scene.add(sun,sun.target,sky)
sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<700?2048:4096)
Object.assign(sun.shadow.camera,{left:-1450,right:1450,top:1450,bottom:-1450,near:1,far:6500})
sun.shadow.bias=-.00012;sun.shadow.normalBias=.14;sun.shadow.radius=1.3
sun.position.set(-1300,2350,1300)
const mat=(p={})=>new T.MeshLambertMaterial(p)
function mesh(g,m,cast=true){
 const o=new T.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o
}
const ground=new T.PlaneGeometry(2000,2000,256,256).rotateX(-PI/2),gp=ground.attributes.position
for(let i=0;i<gp.count;i++)gp.setY(i,h(gp.getX(i),gp.getZ(i)))
ground.computeVertexNormals()
const [tex,rim]=await Promise.all(['ground','rim'].map(name=>new T.TextureLoader().loadAsync(name+'.webp')))
paintSchoolTexture(tex,D.schoolFields,D.siteCover)
tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
const terrain=mesh(ground,mat({map:tex}),false)
const [street,shops,flow,walking,guide,deck,canopy]=await Promise.all(['trees','places','flow','walks','guide','deck','canopy'].map(name=>fetch(name+'.json').then(r=>r.json())))
attachLanes(D)
const model=diorama({root:scene,terrain,custom:replacements('c',D.buildings),D:{...D,street,canopy},h,rand,pick,markings,rim})
const {unit,put,inst,boxes,groups,city,firstFace,night,buildings,buildingTypes,tree,season,surfaces}=model
const localTowers=commercial.filter(s=>s.rows.c).map(s=>makeLandmark(s,3))
groups.business.add(...localTowers)
for(const s of [...localSites,...parishSites,...largeSites])if(s.rows.c){
 const obj=makeLandmark(s,3)
 groups[s.layer].add(obj)
 localTowers.push(obj)
}
for(const site of [...districts,...citySites,...waterfront])if(site.tile==='c')groups[site.layer].add(makeLandmark(grounded(site,D.anchors),3))
for(const s of riverSites){
 const bridge=tileCrossing(s,{id:'c',x:0,z:0})
 if(bridge)groups.roads.add(bridge)
}
await riverReady
for(const m of surfaces.materials)riverMaterial(m,true)
const selection3D=layerSelection()
const box=boxes.ground
box(0,-28,0,2000,56,2000,0xab8065);box(0,-57,0,2001,13,2001,0x433c39);box(0,-67,0,2003,9,2003,0x22363f)

const sh=document.createElement('canvas');sh.width=sh.height=512
const ctx=sh.getContext('2d');ctx.filter='blur(11px)';ctx.fillStyle='#19242b';ctx.fillRect(33,33,446,446)
const shade=mesh(new T.PlaneGeometry(2280,2280).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x151a1b,map:new T.CanvasTexture(sh),transparent:true,opacity:.47,depthWrite:false}),false)
shade.position.set(16,-74,21)
promenade(deck,h,box,tree)
// Objects placed along a street use metres tangent and transverse to the centreline.
function local(x,z,a,key){
 const at=(u,v)=>[x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v]
 const b=(u,v,y,w,t,d,c,angle=0,tilt=0)=>{
  const [X,Z]=at(u,v);boxes[key](X,h(X,Z)+y,Z,w,t,d,c,a+angle,tilt)
 }
 function sign(u,v,y,w,d,text,bg,fg='#fff',angle=0){
  const [X,Z]=at(u,v),cn=document.createElement('canvas');cn.width=768;cn.height=Math.round(768*d/w)
  const ctx=cn.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,cn.height)
  ctx.fillStyle=fg;ctx.font='800 '+cn.height*.67+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,cn.height*.55,730)
  const m=new T.CanvasTexture(cn);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8
  const o=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:m}),false)
  groups[key].add(o)
  o.rotation.y=-a+angle;o.position.set(X,h(X,Z)+y,Z)
 }
 return {at,b,sign}
}
const axis=.9506,st=local(592.54,-83.99,axis,'other')
const roadBox=local(592.54,-83.99,axis,'roads').b,steel=0x34454a,cream=0xe6e6da
for(let j=-60;j<57;j+=3){
 roadBox(j,0,.115,3.02,.14,13,0x505860)
 for(let side of [-1,1]){
  if(j<13||j>22){
   roadBox(j,side*10.25,.2,3,.28,7.5,0xc9c4b6)
   roadBox(j,side*6.6,.27,3,.2,.25,0xe3dfd4)
   roadBox(j,side*7.52,.36,2.99,.04,.39,0xe2b34a)
   for(let z=7;z<14;z++)roadBox(j,side*z,.344,3,.01,.022,0xa89f91)
   for(let k=-1;k<=1;k++)roadBox(j+k,side*10,.345,.022,.012,6.6,0xa89f91)
  }
  roadBox(j,side*.14,.196,3.01,.013,.11,0xf9bd4b)
  if(j%6===0)roadBox(j,side*3.24,.197,2.87,.017,.15,cream)
  roadBox(j,side*6.21,.2,3.01,.013,.11,0xffc646)
 }
}
for(let i=-6;i<=6;i++)for(let x of [8,-37])roadBox(x,i*.95,.22,3.5,.027,.49,0xf1f0e5)
for(let x of [5,11,-40,-34])roadBox(x,0,.22,.38,.03,12.55,cream)
const signal=[]
const exits=entrances({id:'c',x:0,z:0})
for(const side of [1,-1]){
 const num=side===1?'2':'1'
 const exit=exits.find(p=>p.ref===num&&Math.hypot(p.x-585,p.z+86)<35)
 const ratio=exit.width/2.9
 const gate=local(exit.x,exit.z,exit.angle*PI/180,'roads')
 const b=(u,v,y,w,t,d,...rest)=>gate.b(u-2.96,v*ratio,y,w,t,d*ratio,...rest)
 const sign=(u,v,y,w,t,...rest)=>gate.sign(u-2.96,v*ratio,y,w*(Math.abs(v)<.01?ratio:1),t,...rest)
 const z=0
 b(-4,z,.44,13,.21,3.35,0x34434a)
 for(let j=0;j<11;j++)b(2.26-j*.32,z,.54-j*.013,.25,.075,2.9,0x788587)
 for(const edge of [-1,1]){
  const v=z+edge*1.62
  b(-4,v,.85,13.45,1,.21,0x899ba2)
  b(-4,v,1.4,13.5,.1,.25,steel)
  b(-4,v,3.66,13.5,.26,.21,steel)
  for(let j=-10.5;j<3;j+=2.6)b(j,v,2.42,.135,2.8,.14,steel)
  for(let y of [1.72,2.83])b(-4,v,y,13.1,.065,.07,0xc5d3d1)
 }
 for(let i=0;i<8;i++){
  const ang=(i-3.5)*.17
  b(-4,z+(i-3.5)*.48,4.32-.048*(i-3.5)**2,13.7,.09,.59,i%2?0x56878e:0x81b0b6,0,ang)
  for(let j=-10.8;j<3.1;j+=1.95)b(j,z+(i-3.5)*.48,4.39-.048*(i-3.5)**2,.075,.08,.61,0xd2dbd7,0,ang)
 }
 b(2.96,z,3.58,.25,1.09,3.78,steel)
 sign(3.1,z,3.58,3.72,1.04,'⑥  망원   '+num,'#16303b','#fff7de',PI/2)
 b(3.1,z,3.02,.26,.097,3.75,0xc97732)
 b(3.6,z+side*1.53,2.86,.31,5.1,.31,steel)
 b(3.6,z+side*1.53,5.31,.38,1.57,1.62,0xe5aa27)
 sign(3.8,z+side*1.53,5.31,1.61,1.55,num,'#f6bc37','#262a28',PI/2)
 b(-3,z-side*1.75,3.39,8.2,1,.25,0x173835)
 sign(-3,z-side*1.89,3.4,8.15,.98,'⑥  망원역   Mangwon    '+num,'#1d3538','#fff',side===1?PI:0)
 b(-3,z-side*1.89,2.83,8.3,.13,.14,0xc67b37)
 for(let j of [-32,12,33]){
  roadBox(j,side*6.9,3.37,.15,6,.15,steel);roadBox(j,side*5.4,6.3,.15,.16,3.15,steel);roadBox(j,side*4,6.22,.59,.13,1.03,cream)
  if(j===12){roadBox(j,side*4.43,5.82,2,.71,.41,0x1c292c);signal.push(st.at(j,side*4.43))}
 }
 for(let j=3;j<=12;j+=1.5)roadBox(j,side*6.82,.81,.14,.94,.15,0x484c52)
}
// Covered market, along its mapped centre line

const market=path(marketAxis)
for(let t=0;t<market.length;t+=4){
 const [x,z,a]=market.at(t),{b,sign}=local(x,z,a,'business')
 for(let k of [-1,1]){
  b(0,k*3.45,3,.16,6,.16,0x345854)
  b(0,k*3.42,2.94,4.05,.49,1.29,pick([0xe47938,0xa93425,0xf0bb4c,0x358c79]))
  b(0,k*3.27,.65,3.65,1.25,1.2,0x825841)
  for(let j=0;j<4;j++)b(j-.9,k*3.15,1.41,.83,.28,.86,pick([0xf37c32,0x86b441,0xf2cf69]))
 }
 for(let j=-3;j<=3;j++){
  b(0,j*1.03,7.23-.14*j*j,4.2,.12,1.22,j===0?0xb9d7db:0x669998,0,j*.21)
  b(0,j*1.03,7.32-.14*j*j,.13,.14,1.25,cream,0,j*.21)
 }
 if(t===0||t===68||t===220){
  b(-2,0,5.75,.59,2.22,8,0xd77631)
  sign(-2.32,0,5.86,7.95,2,'망 원 시 장','#d56824','white',-PI/2)
 }
}
model.finish()
season(0)
let view=home(),layer=null,layerBefore
function resize(){
 r.setPixelRatio(min(devicePixelRatio,1.75));r.setSize(innerWidth,innerHeight,false)
}
function updateCamera(){
 const width=span()
 // Keep the 3D target for restoration, even when navigating on flat roads.
 const target=!layer&&!selection3D.ground?view.with(1,0):view
 pose(camera,target,width,width*innerHeight/innerWidth)
}
let render=()=>{updateCamera();r.render(scene,camera)}
resize();sun.shadow.camera.updateProjectionMatrix();r.shadowMap.needsUpdate=true

addEventListener('resize',()=>{resize();render()})
const body=document.body,map=$('#map'),panel=$('#panel'),dlg=$('dialog')
const marker=(x,z,a,e,width,y=3)=>[x,h(x,z)+y,z,a,e,width]
const top=()=>[0,0,0,0,PI/2-.0001,max(2230,2600*innerWidth/innerHeight)]
const nadulmok=['망원나들목',-383,121,500,-.52]
const views=[
 ['전경',home],['망원역',()=>marker(584,-81,1.34,.86,51)],['망원시장',()=>marker(264,-12,.22,.7,55)],['망리단길',()=>marker(121,-70,-.39,1.23,innerWidth<620?320:487)],['한강공원',()=>marker(-275,399,-.6,.66,650)],['시내버스',()=>marker(590,-86,1,.93,103)],['서울 택시',()=>marker(543,-156,-1,.99,100)],['위에서',top]]
let id=0,travel,follow=false,before,paused=false,speed=1,duration=120,dirty=true
let animate=()=>{},targets={}
const press=(b,v)=>b.setAttribute('aria-pressed',String(v))
function button(parent,t,fn,id){
 const el=document.createElement('button');el.textContent=t;el.id=id;el.onclick=fn;$(parent).append(el);return el
}
function group(){
 views.forEach((v,i)=>press($('#v'+i),i===id))
 $('#tip').hidden=!selection3D.traffic||![5,6].includes(id)||!map.hidden
 $('#tip span').textContent=views[id]?.[0]||''
 $('#follow').textContent=follow?'추적 종료':'따라가기'
 $('#hint').hidden=!$('#tip').hidden||!map.hidden
 $('#legend').hidden=map.hidden;$('#tour').hidden=!map.hidden;press($('#roads'),!map.hidden)
}
function span(){return view[5]===1?homeSpan(innerWidth/innerHeight):view[5]}
function fly(v){
 const from=view.slice();from[5]=span();v=v.slice();const end=v[5]
 if(v[5]===1)v[5]=homeSpan(innerWidth/innerHeight)
 v[3]=from[3]+Math.atan2(sin(v[3]-from[3]),cos(v[3]-from[3]))
 travel={from,v,end,start:performance.now()};dirty=true
}
const reliefScene=new T.Scene()
reliefScene.add(makeRelief(T,ground))
const land=await fetch('./land.json').then(response=>response.json())
for(const [name,c] of land.classes){
 const item=document.createElement('span');item.textContent=name
 const swatch=document.createElement('i');swatch.style.backgroundColor=c;item.prepend(swatch);$('#landList').append(item)
}
const landScene=new T.Scene()
const zoning=await new T.TextureLoader().loadAsync('./land.webp')
zoning.colorSpace=T.SRGBColorSpace;zoning.anisotropy=8
landScene.add(new T.Mesh(ground,new T.MeshBasicMaterial({map:zoning})))
const planeScene=new T.Scene()
planeScene.add(new T.Mesh(new T.PlaneGeometry(2000,2000).rotateX(-PI/2),new T.MeshBasicMaterial({map:tex})))
function setLayer(next){
 layer=next
 for(const name of ['land','height','plane']){
  press($('#'+name+'Mode'),name===layer)
  $('#'+(name==='height'?'relief':name)+'Key').hidden=name!==layer
 }
 $('#profilePoints').hidden=layer!=='height'&&layer!=='plane'
 body.classList.toggle('relief',!!layer)
 dirty=true
}
for(const name of ['land','height','plane'])$('#'+name+'Mode').onclick=()=>toggleLayer(name)
function toggleLayer(next){
 if(!map.hidden){map.hidden=true;id=before.id;view=before.v.slice()}
 if(layer===next){
  setLayer(null);id=layerBefore.id
  if(next!=='plane'||!layerBefore.compare)fly(layerBefore.v)
 }else{
  if(!layer)layerBefore={v:view.slice(),id,compare:next==='plane'&&span()>=2000}
  const from=layer
  if(from)layerBefore.compare=false
  follow=false;id=next==='plane'?-1:7;setLayer(next)
  if(next==='plane'){
   // Keep the camera fixed when inspecting an oblique overview.
   if(from||!layerBefore.compare)fly(home())
   else travel=null
  }else if(!from||from==='plane')fly(top())
 }
 group()
}
function go(i,v){
 setLayer(null)
 if(i>=0)neighborhoodUI.clear(i)
 id=i;map.hidden=true;follow=false;group()
 const t=targets[i];fly(v||(t?marker(t[0],t[1],1.3,.96,105):views[i][1]()))
}
views.forEach(([t],i)=>button('#views',t,()=>go(i),'v'+i))
$('#roads').onclick=()=>{
 if(layer){view=layerBefore.v.slice();id=layerBefore.id}
 setLayer(null)
 if(map.hidden){before={v:view.slice(),id,follow};map.hidden=false;id=7;follow=false;fly(top())}
 else{map.hidden=true;id=before.id;follow=before.follow;fly(before.v)}
 group()
}
$('#follow').onclick=()=>{follow=!follow;travel=null;if(follow)view[5]=min(span(),72);group();dirty=true}
function point(x,z){
 const p=new T.Vector3(x,h(x,z)+.1,z).project(camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
}
function roadLayer(){
 if(layer==='land'||map.hidden&&!layer)return
 map.width=cv.width;map.height=cv.height
 const canvas=layer?$('#profilePoints'):map
 canvas.width=cv.width;canvas.height=cv.height
 const c=canvas.getContext('2d');c.scale(cv.width/innerWidth,cv.height/innerHeight)
 if(layer==='plane'){
  const square=projectedSquare(camera,innerWidth,innerHeight)
  drawGrid(c,square)
  const [n,e,s,w]=square.lengths.map(v=>v.toFixed(1))
  $('#nsLength').textContent=n+' / '+s+' px'
  $('#ewLength').textContent=e+' / '+w+' px'
  return
 }
 if(layer==='height'){
  c.font='bold 13px sans-serif';c.textAlign='center'
  for(const [n,x,z] of [['한강',-655,640],['성미산',746,-725],['망원역',585,-86],['망원유수지',-557,-275],['망원시장',244,-122]]){
   if(n==='망원시장'&&span()/innerWidth>3.1)continue
   const [u,v]=point(x,z),t=n+' · '+round(h(x,z))+' m',w=c.measureText(t).width+14
   c.fillStyle='#163932dc';c.beginPath();c.roundRect(u-w/2,v-13,w,26,8);c.fill()
   c.fillStyle='#fff';c.fillText(t,u,v+4)
  }
  return
 }
 c.fillStyle='#1a302a45';c.fillRect(0,0,innerWidth,innerHeight)
 function line(p,col,w){
  c.beginPath();for(const u of p)c.lineTo(...point(...u))
  c.strokeStyle='#183028bf';c.lineWidth=w+2;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(const [p,w,n,,k] of D.roads){
  if(w>=7||n==='월드컵로13길')line(p,'#93d6d4',w>=10?2.6:1.6)
  if(k==='cycleway'||k==='path'&&span()<1550)line(p,'#b7db76',1.5)
  if(span()<1300&&w>=4&&w<7)line(p,'#afd5cf',1.1)
 }
 c.setLineDash([8,5]);line(D.rail,'#ffaf49',3);c.setLineDash([])
 const used=[]
 if(span()<1400){
  for(const [t,x,z] of [['1번 출구',597,-89],['2번 출구',583,-82]]){
   const [u,v]=point(x,z),sgn=t[0]==='1'?1:-1
   c.beginPath();c.moveTo(u,v);c.lineTo(u+sgn*33,v-23);c.strokeStyle='#fff';c.lineWidth=2;c.stroke()
   c.fillStyle='#a74c1d';c.fillRect(u+sgn*47-31,v-35,62,24)
   c.fillStyle='white';c.textAlign='center';c.font='bold 13px sans-serif';c.fillText(t,u+sgn*47,v-19)
   used.push([u+sgn*47,v-23,62])
  }
 }
 for(const [t,x,z] of [['망원역 ⑥',586,-87],['망원시장',226,-151],['포은로',95,69],['강변북로',-210,398],['망원한강공원',-535,207],['망원로',-208,-151],['성미산',748,-714],['월드컵로',330,-452],['홍제천',-418,-738],['합정역',880,651],['한강',-578,737],['성산대교',-934,42],['월드컵로13길',421,-29],['망원유수지',-544,-286]]){
  const [u,v]=point(x,z);c.font='bold 13px sans-serif';let w=c.measureText(t).width+16
  if(used.some(([a,b,l])=>Math.abs(u-a)<(l+w)/2+3&&Math.abs(v-b)<26))continue
  used.push([u,v,w]);c.fillStyle='#193532ee';c.beginPath();c.roundRect(u-w/2,v-12,w,24,6);c.fill()
  c.textAlign='center';c.fillStyle=t.includes('역')?'#ffca7f':'white';c.fillText(t,u,v+4)
 }
}
function sync(){
 const alt=$('#elevation')
 alt.hidden=(!layer&&!selection3D.ground)||layer==='plane'||id===0&&span()>2000||!map.hidden
 alt.textContent='중심 표고 약 '+round(h(view[0],view[2]))+' m'
 const s=span();body.classList.toggle('detail',s<2040)
 mapScale(s,view[3],view[4])
 roadLayer();neighborhoodUI.update()
}
function playback(){showPlayback(!paused,environment.day,speed)}
$('#play').onclick=()=>{paused=!paused;playback()}
$('#rate').onclick=()=>{speed=speed===4?.5:speed*2;playback()}
$('#speed').onclick=()=>{duration=nextDayDuration(duration)}
function lighting(){
 const total=setDemand(traffic,flow.stations,environment.minutes)
 $('#volume').textContent='차량 '+total+'대'
 $('#volume').title=flow.period+' 기준 모형 내 차량 수 · 출처 보기'
 const time=environment.minutes|0,lat=.6555,dec=environment.dec,a=(time-752)*PI/720
 const elev=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(a),light=clamp((elev+.11)*4,0,1),warm=clamp(1-Math.abs(elev)*2.8,0,1)
 for(const obj of localTowers)lightLandmark(obj,1-light,environment.quarter)
 night.value=1-light;night.clock.value=environment.minutes;terrain.material.emissiveIntensity=environment.quarter===3 ? .68*light:0;body.classList.toggle('night',light<.43)
 const blend=(d,s,n)=>new T.Color(d).lerp(new T.Color(s),warm).lerp(new T.Color(n),1-light)
 sun.position.set(-sin(a)*cos(dec),max(.11,elev),sin(lat)*cos(dec)*cos(a)-cos(lat)*sin(dec)).normalize().multiplyScalar(3000).add(sun.target.position)
 sun.color.copy(blend(0xffefd4,0xff954b,0x87aaff));sun.intensity=.35+light*2.24
 sky.intensity=.42+light*1.3;sky.color.copy(blend(0xf2f9ff,0xffd9b9,0x7398e7));sky.groundColor.copy(blend(0xd4c3b7,0xb08682,0x49658e))
 const bg=(...c)=>'#'+blend(...c).getHexString()
 body.style.background='radial-gradient(ellipse at 42% 72%,'+bg(0xfff9ed,0xffd9a4,0x283955)+','+bg(0xc3d3d5,0xd39b94,0x0b1425)+')'
 r.shadowMap.needsUpdate=true;dirty=true
}
function stop(pan=false){
 travel=null;if(pan)follow=false;view[5]=span();dirty=true;group()
}
function shift(x,y){
 const scale=span()/innerWidth,a=view[3],k=y/sin(view[4])
 view[0]=clamp(view[0]+(x*cos(a)+k*sin(a))*scale,-1000,1000)
 view[2]=clamp(view[2]+(-x*sin(a)+k*cos(a))*scale,-1000,1000)
 view[1]=layer==='plane'?0:h(view[0],view[2])+2
}
function zoom(f,x=innerWidth/2,y=innerHeight/2){
 stop();let next=clamp(span()*f,12,5600)
 if(!follow)shift((x-innerWidth/2)*(1-next/span()),(y-innerHeight/2)*(1-next/span()))
 view[5]=next
}
$('#plus').onclick=()=>zoom(.74);$('#minus').onclick=()=>zoom(1.35)
$('#north').onclick=()=>fly(view.map((v,i)=>i===3?0:v))
cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-200,200)*.002),e.clientX,e.clientY)}
cv.oncontextmenu=e=>e.preventDefault()
const spaceHeld=spacePan(cv,dlg,{tap:()=>$('#play').click()})
const pointers=new Map()
addEventListener('blur',()=>pointers.clear())
const pinch=()=>{let [a,b]=[...pointers.values()];return [(a.x+b.x)/2,(a.y+b.y)/2,hypot(a.x-b.x,a.y-b.y)]}
let lastTap=null
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);cv.focus();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey||spaceHeld(),moved:false})}
cv.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return
 if(!p.moved&&e.pointerType==="touch"&&hypot(p.x-e.clientX,p.y-e.clientY)<5)return
 const old=pointers.size===2?pinch():null,dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x+=dx;p.y+=dy;p.moved=true
 if(old){const [x,y,l]=pinch();stop(true);zoom(old[2]/max(l,1),x,y);shift(old[0]-x,old[1]-y)}
 else if(p.pan||!map.hidden){stop(true);shift(-dx,-dy)}
 else {stop();view[3]-=dx*.006;view[4]=clamp(view[4]+dy*.005,.16,PI/2-.0001)}
}
const ray=new T.Raycaster()
let lots,selection=0
async function readLot(e){
 const request=++selection,out=$('#lotInfo')
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=ray.intersectObject(terrain,false)[0]
 if(!hit){out.textContent='모형 안의 위치를 눌러 보세요';return}
 out.textContent='필지를 확인하고 있습니다'
 try{
  lots??=fetch('./parcels.json').then(r=>r.json())
  const {x,z}=hit.point,result=landAt([x,z],land,await lots)
  if(request===selection)out.textContent=result.name+' · '+result.source+'\n지목 '+result.lot+' · 표고 약 '+round(h(x,z))+' m'
 }catch{lots=null;out.textContent='필지를 다시 눌러 주세요'}
}
function describe(e){
 if(layer==='land')return readLot(e)
 if(layer||!selection3D.ground||!map.hidden||span()>880)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=ray.intersectObject(city,false)[0]
 if(!hit||hit.faceIndex<firstFace)return
 const i=buildings.pick(hit.faceIndex),b=D.buildings[i],card=$('#localInfo')
 const names=shops.filter(s=>s.index===i).map(s=>s.name)
 neighborhoodUI.clear();neighborhoodUI.update()
 card.replaceChildren()
 const putText=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;card.append(el);return el}
 const dismiss=putText('button','×');dismiss.id='dismiss';dismiss.ariaLabel='닫기';dismiss.onclick=()=>{card.hidden=true;neighborhoodUI.update()}
 putText('b',names.join(' · ')||b[5]||b[4]||'건물 정보')
 putText('span',heightText(b));putText('small',b[2]||'구조 미상')
 putText('small',provenance(b))
 const a=putText('a',b[7]?'주거동 자료와 추정 기준':b[3]?'서울시 건축물대장':'서울도시공간포털 · 외곽선')
 a.href=b[7]?'https://github.com/yoophi/seoul-tour/blob/main/docs/APARTMENTS.md':b[3]?'https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do':'https://urban.seoul.go.kr/view/map/main.html'
 a.target='_blank';card.hidden=false
 const [lat,lon]=coordinates(hit.point.x,hit.point.z).map(n=>n.toFixed(6))
 const pin=putText('a','선택 위치 · '+lat+', '+lon)
 pin.target='_blank';pin.rel='noopener';pin.href='https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=19/'+lat+'/'+lon
 neighborhoodUI.update()
}
cv.onpointerup=e=>{
 const p=pointers.get(e.pointerId);pointers.delete(e.pointerId)
 if(p&&!p.moved&&!p.pan&&!pointers.size)describe(e)
 if(p&&!p.moved&&e.pointerType==='touch'){const now=performance.now()
 if(lastTap&&now-lastTap.t<330&&hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<26){inspect(e);lastTap=null}
 else lastTap={x:e.clientX,y:e.clientY,t:now}}
}
cv.onpointercancel=e=>pointers.delete(e.pointerId)
function inspect(e){
 stop(true);shift(e.clientX-innerWidth/2,e.clientY-innerHeight/2);fly([...view.slice(0,5),max(12,span()*.37)])
}
cv.ondblclick=e=>{if(!spaceHeld()&&!e.sourceCapabilities?.firesTouchEvents)inspect(e)}
onkeydown=e=>{
 if(e.defaultPrevented||dlg.open||!mapKey(e))return
 if(e.code==='KeyT')$('#dayPlay').click()
 if(e.key==='Home'||e.key==='0')go(0)
 if(e.key==='Escape'){if(layer)toggleLayer(layer);else if(!map.hidden)$('#roads').click();else if(!$('#localInfo').hidden)$('#dismiss')?.click();else stop(true)}
 if('+=-'.includes(e.key))zoom(e.key==='-'?1.28:.78)
 if(e.key.startsWith('Arrow')){stop(true);shift(({ArrowLeft:-30,ArrowRight:30})[e.key]||0,({ArrowUp:-30,ArrowDown:30})[e.key]||0)}
}
$('#save').onclick=()=>{
 render()
 const mode=layer==='plane'?'평면':layer==='land'?'용지':layer==='height'?'지형':!map.hidden?'도로':!selection3D.ground?'평면도로':views[id]?.[0]||'산책'
 saveScene(cv,'망원역-'+seasons[environment.quarter]+'-'+mode,[map,$('#profilePoints')],!layer&&map.hidden&&selection3D.ground)
}
$('#tour').onclick=()=>{
 panel.innerHTML='<h2>건축 산책</h2><p>역에서 시장 골목을 지나 한강까지</p><div id="district"><button>역과 시장</button><button>강변과 공원</button><button>동네 전경</button></div><div id="places"></div>'
 const more=[...exitStops(guide),['시장 아케이드',244,-82,100,.23],['포은로',106,-140,180,-.45],['망원유수지',-555,-298,410,-.55],['망원초록길',-106,448,280,.1],['성미산',745,-735,530,-.65],['합정역 일대',846,635,540,-.7]]
 more.push(['한강 수변',-465,304,370,-.67],['강변북로',-228,365,335,-.75],['망원로',-120,-176,300,-.38],['월드컵로',418,-317,295,1.3],nadulmok)
 const tabs=[...document.querySelectorAll('#district button')]
 tabs.forEach((btn,k)=>btn.onclick=()=>{
  tabs.forEach((b,j)=>press(b,k===j));$('#places').replaceChildren()
  for(const j of [[0,1,2,3],[4,5,8,9,12],[6,7,10,11]][k]){
   const [n,x,z,w,a]=more[j]
   const b=button('#places',n,()=>{dlg.close();neighborhoodUI.clear();go(-1,marker(x,z,a,j<2?.9:1.04,tourSpan(w,innerWidth,innerHeight)))},'spot'+j)
   b.insertAdjacentHTML('beforeend','<small>표고 약 '+round(h(x,z))+' m</small>')
  }
 })
 tabs[0].click();dlg.showModal()
}
$('#about').onclick=()=>{
 panel.innerHTML=`<h2>망원역 · 골목과 한강</h2><p>마포구 망원동 일대의 동서 2 km, 남북 2 km를 담았습니다. 월드컵로의 6호선 망원역에서 서쪽으로 이어지는 시장과 포은로, 한강변을 둘러보세요.</p>
 <h3>조작법</h3><p>드래그로 회전하고 휠이나 두 손가락으로 확대합니다. 스페이스바를 누른 채 드래그하거나 우클릭 드래그로 화면을 이동합니다. 터치 화면에서는 두 손가락으로 이동합니다. 두 번 누르면 그 지점을 확대합니다. 0 키는 전경으로 돌아갑니다. 평면을 누르면 높이 0 m인 지도에서 정사영을 확인할 수 있습니다. 마주 보는 변의 화면 길이를 픽셀 단위로 표시합니다.</p>
 <p>상단의 서울 시각과 타임랩스(T)는 햇빛을 바꿉니다. 왼쪽 아래 재생(스페이스)은 차량과 보행자를 제어합니다. 버스와 택시를 선택한 후 따라가기를 누르세요. Esc로 추적을 끝냅니다.</p>
 <h3>레이어</h3><p>건물과 나무를 보려면 지형을 켜세요. 도로만 선택하면 높이 0 m 평면에 도로망을 표시합니다. 주택은 단독·공동주택, 상업·업무 건물은 근린생활·판매·업무·숙박시설과 시장 아케이드입니다. 나머지 용도와 미상 건물, 지하철 출구는 기타 건물에 포함됩니다.</p>
 <h3>제작 기준</h3><p><a href="https://urban.seoul.go.kr/view/map/main.html" target="_blank">서울시 건물 외곽선</a> 5,811개를 <a href="https://www.data.go.kr/data/15162460/fileData.do" target="_blank">마포구 지적도</a>와 비교했습니다. 3,180개는 <a href="https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do" target="_blank">건축물대장</a> 높이입니다. 나머지는 층당 3.18 m에 0.5 m를 더했고 층수 미상 209개는 2층을 가정했습니다. 확대 후 건물을 누르면 확인할 수 있습니다. 표고는 약 15.6 m 간격의 보간값입니다. 출구와 아케이드의 형태, 공원 수목, 교통과 일조는 모형을 위한 재구성입니다. 가게 표시는 출처에 기재된 주소를 기준으로 하며 건물 외관·높이와 출입구는 실제와 다를 수 있습니다.</p>
 <h3>가로수와 동네 가게</h3><p><a href="https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do" target="_blank">2026 서울시 가로수 위치정보</a>에서 공분 17개를 제외한 2,405개 지점의 수종과 좌표를 반영했습니다. 나무의 크기와 형태는 추정했습니다. 건물에 겹치는 7개 지점은 수관을 생략했습니다. 가게 목록의 개별 출처에서 주소를 확인할 수 있습니다. 동네 정보에서 가게나 가로수를 선택하고 공원에서 위치와 안내를 확인하세요. 용지 색은 지도에 기록된 토지 이용을 나타내며 법정 용도지역과 다를 수 있습니다.</p>
 <p><a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap 기여자</a> · <a href="https://overturemaps.org/attribution/" target="_blank">Overture Maps</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank">AWS Terrain Tiles</a> · <a href="map.json" download>가공 지도 데이터(ODbL)</a></p>`
 dlg.showModal()
}
$('#close').onclick=()=>dlg.close()
dlg.onclick=e=>{const b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dlg.close()}
let prev=0,lastLight=0,waterTime=0,wetView=false
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function frame(t){
 if(t-prev<30&&!travel&&!dirty)return requestAnimationFrame(frame)
 const dt=min(.15,(t-prev)/1000);prev=t
 if(environment.day&&!layer){timeline.advance(dt,duration);if(t-lastLight>95){lighting();lastLight=t}}
 if(!paused&&!layer&&!reduced.matches&&wetView){waterTime+=dt;dirty=true}
 if(!paused&&!layer&&selection3D.traffic){animate(dt*speed);dirty=true}else if(dirty||travel)animate(0)
 if(travel){
  let {from,v,end,start}=travel,q=clamp((t-start)/740,0,1);q=q*q*(3-2*q)
  view=v.map((x,i)=>mix(from[i],x,q))
  if(q===1){view[5]=end;travel=null}
  dirty=true
 }else if(follow&&targets[id]){
  const [x,z]=targets[id];view[0]=x;view[2]=z;view[1]=h(x,z)+2;dirty=true
 }
 if(dirty){render();dirty=false}
 requestAnimationFrame(frame)
}
addEventListener('resize',()=>{if(!map.hidden||id===7)view=top();dirty=true})
// Moving vehicles share a road curve and a distance along it. Positions are in metres.
 const actors=new T.Scene()
 const glowMat=new T.MeshBasicMaterial({color:0xffc476,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const lightCanvas=document.createElement('canvas');lightCanvas.width=lightCanvas.height=64
 const pen=lightCanvas.getContext('2d'),grad=pen.createRadialGradient(32,32,0,32,32,31)
 grad.addColorStop(0,'#ffefcd');grad.addColorStop(1,'#ffcd8200');pen.fillStyle=grad;pen.fillRect(0,0,64,64)
 glowMat.map=new T.CanvasTexture(lightCanvas)
 const warmPools=inst(new T.PlaneGeometry(1,1).rotateX(-PI/2),glowMat,1800,false)
 for(let [p,w] of D.roads){
   if(w<7)continue
   const route=path(p)
   for(let t=10;t<route.length;t+=31){
    const [x,z]=route.at(t,w*.26)
    put(warmPools,x,h(x,z)+.41,z,16,1,16,0xffffff)
   }
 }
 actors.add(warmPools)
const fill=new T.HemisphereLight(),beam=new T.DirectionalLight()
actors.add(fill,beam)
seed=11317 // Changing roofs or trees must not change the traffic sample.
const traffic=[],walkers=[]
const center=path([[386.8,-372.1],[426.1,-317.5],[592.54,-83.99],[603.12,-69.2],[727.6,103.6]])
const paints=[0xfaf7ed,0x39434c,0xdddfe3,0xf2f3f1,0x94a5ab,0x435d76,0xc74f38]
const coats=[0x246b6b,0xf49949,0x965961,0x313b48,0xe3d7ac,0xf5d5be,0x4893bb]
$('#volume').onclick=()=>{
 if(environment.day)timeline.play(false)
 const hour=Math.floor(environment.minutes/60)
 panel.innerHTML='<h2>'+hour+'시 교통량</h2><p>'+flow.period+' 서울시 TOPIS · 양방향 시간당 평균</p><h3>모형 차량 수 · 시각 선택</h3><div id="hours"></div><h3>지점별 관측값</h3>'+
 Object.entries(flow.stations).map(([k,d])=>'<p><b>'+d.name+'</b>　'+d.rate[hour].toLocaleString()+'대/시간 · '+d.samples[hour]+'일</p>').join('')+
 '<p>강변북로는 난지 지점, 서부간선로·선유로는 성산대교, 농수산시장로는 월드컵대교, 월드컵로 등은 성산로의 시간별 패턴을 빌렸습니다. 시각을 바꾸면 각 지점의 최대 교통량 대비 비율로 차량 수가 달라집니다. 추적용 버스와 택시는 유지합니다.</p><p>화면의 대수는 전체 모형에 배치된 수입니다. 실시간 차량 수나 골목별 관측값과 다릅니다.</p><a target="_blank" href="'+flow.source+'">서울시 교통량 조사자료</a>'
 demandByHour(traffic,flow.stations).forEach((total,i)=>{
  const btn=button('#hours',i+'시',()=>{timeline.setTime(i*60);dlg.close()},'hour'+i)
  btn.insertAdjacentHTML('beforeend','<small>'+total+'대</small>');press(btn,i===hour)
 })
 dlg.showModal()
}
function vehicle(line,t,v,lane,key=0,name='월드컵로',link,level,portals){
 traffic.push({line,t,v,lane,key,link,level,portals,fraction:(t*.61803398875)%1,station:sensor(name),rank:(traffic.length*.61803398875+.31)%1,c:key===5?0x2374cc:key===6?0xf89024:pick(paints)})
}
const stationD=hypot(426.1-386.8,317.5-372.1)+hypot(592.54-426.1,83.99-317.5)
for(let k=0;k<4;k++){
 const dir=k<2?1:-1
 for(let j=0;j<14;j++)vehicle(center,(stationD+[0,-17,6,21][k]+j*center.length/14)%center.length,dir*(7+k%2*2),dir*(k%2?1.6:4.72),!j&&k===0?5:!j&&k===2?6:0)
}
const stationCars=traffic.slice()
for(const [p,w,n,one,,,,info,level,portals] of travelRoads(D)){
 if(w<7||isStationSegment(p,n))continue
 const road=path(p);if(road.length<46)continue
 for(let j=15;j<road.length-9;j+=34+rand()*38){
  let dir=one||rand()>.5?1:-1
  vehicle(road,j,(w>=11?13:6)*dir,laneOffset(info,w,dir,one?(rand()-.5)*w*.6:dir*w*.25,(j*.61803398875)%1),0,n,info?.[dir>0?2:3],level,portals)
 }
}
function person(line,t,lane){walkers.push({line,t,v:rand()>.5?1.12:-1.27,lane,c:pick(coats)})}
for(const [kind,points] of walking){
 const line=path(points),direct=kind==='station'||kind==='market'
 const spacing=kind==='station'?9:kind==='market'?4:kind==='edge'?105:37
 for(let t=rand()*spacing;t<line.length;t+=spacing*(.75+rand()*.5)){
  person(line,t,(rand()-.5)*(kind==='market'?2.8:direct?.45:.25))
 }
}
let appliedSeason
const timeline=clockControls(({quarter})=>{
 if(appliedSeason!==quarter)season(appliedSeason=quarter)
 lighting();playback()
})
const environment=timeline.state
appliedSeason=environment.quarter
season(appliedSeason)
setDemand(traffic,flow.stations,environment.minutes)
let seconds=0
const motion=actorModel(actors,model,h,traffic,walkers)
animate=dt=>{
 seconds+=dt
 const amber=seconds%28>15&&seconds%28<=18,red=seconds%28>18,range=span()*.85
 motion.begin()
 for(const car of traffic){
  if(!car.active)continue
  const {line,v,lane,key,c}=car,dir=Math.sign(v),bus=key===5
  const stop=stationD+8-dir*(bus?9:6)
  const step=line===center?stationStep(car,stationCars,stop,red,dt):trafficSpeed(car.link,v)*dt
  if(follow&&id===key&&(car.t+step>=line.length-4||car.t+step<=4)){
   follow=false;group()
   $('#tip span').textContent='구간 끝 · '+views[id][0]
  }
  car.t=(car.t+step+line.length)%line.length
  const pose=vehiclePose(car,car.t)
  if(!pose)continue
  let [x,z,a]=pose;if(key)targets[key]=[x,z]
  if(dir<0)a+=PI
  if(hypot(x-view[0],z-view[2])>range+60&&range>250&&innerWidth>=innerHeight)continue
  if(span()<300&&hypot(x-view[0],z-view[2])>max(200,span()*2))continue
  motion.vehicle(x,z,a,c,key,range,car.level)
 }
 for(const ped of walkers){
  advanceWalker(ped,dt)
  const [x,z,a]=ped.line.at(ped.t,ped.lane)
  if(range<390&&hypot(x-view[0],z-view[2])>max(150,span()*2))continue
  motion.pedestrian(x,z,a,ped,seconds)
 }
 for(const [x,z] of signal)for(let k=-1;k<=1;k++)motion.lamp(x,z,axis)(k*.57,0,5.58,.34,.34,.46,k===(red?-1:amber?0:1)?(red?0xff452a:amber?0xffc43c:0x4af78c):0x192426)
 motion.finish()
}
animate(0)
// Reuse the depth and colour of the neighbourhood between camera or lighting changes.
const cache=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2})
const emptyScene=new T.Scene(),backdrop=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,2)
const copy=new T.ShaderMaterial({
 uniforms:{base:{value:cache.texture},depth:{value:cache.depthTexture}},
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D base,depth; varying vec2 p;
 void main(){
 gl_FragDepth=texture2D(depth,p).r;
 gl_FragColor=texture2D(base,p);
 #include <colorspace_fragment>
 }`
})
const updateRiver=riverCopy(copy)
backdrop.add(new T.Mesh(new T.PlaneGeometry(2,2),copy))
let stamp='',shadowZone=null
render=()=>{
 updateCamera()
 const W=cv.width,H=cv.height,stamp2=[layer,...view,W,H,environment.quarter,environment.minutes|0].join('/')
 const size=span()<280?210:span()<940?750:1500
 if(!shadowZone||shadowZone.size!==size||size<1500&&hypot(shadowZone.x-view[0],shadowZone.z-view[2])>size*.38){
  shadowZone={x:view[0],z:view[2],size}
  Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=size<300?-.000012:-.000085
  sun.position.sub(sun.target.position)
  sun.target.position.set(size===1500?0:view[0],15,size===1500?0:view[2])
  sun.position.add(sun.target.position);r.shadowMap.needsUpdate=true
 }
 if(model.update(selection3D,view[0],view[2],span(),environment.quarter))r.shadowMap.needsUpdate=true
 if(stamp!==stamp2||r.shadowMap.needsUpdate){
  const [x,y,z,a,e]=view
  railSurface(null,{x,y,z,a,e,span:span()},false,bikes.network)
  const display=selection3D.ground?scene:selection3D.roads?surfaces.flat:emptyScene
  const active=layer==='plane'?planeScene:layer==='land'?landScene:layer==='height'?reliefScene:display
  cache.setSize(W,H);r.setRenderTarget(cache);r.render(active,camera);r.setRenderTarget(null)
  copy.uniforms.depth.value=cache.depthTexture
  stamp=stamp2;sync()
 }
 warmPools.visible=night.value>.03;glowMat.opacity=night.value*.59;fill.color.copy(sky.color);fill.intensity=sky.intensity;beam.color.copy(sun.color);beam.position.copy(sun.position);beam.intensity=sun.intensity
 riverFrame(environment.minutes,environment.dec,waterTime,selection3D.ground&&!layer)
 updateRiver(camera)
 wetView=riverVisible(camera)
 r.render(backdrop,screen);if(layer||!selection3D.traffic)return;r.autoClear=false;r.render(actors,camera);r.autoClear=true
}

if(matchMedia('(pointer:coarse)').matches)$('#hint').textContent='한 손가락으로 회전 · 두 손가락으로 확대 및 이동'
const neighborhoodUI=neighborhood({selection3D,buildingTypes,$,shops,guide,street,canopy,D,go,marker,dlg,panel,h,camera,T:{Vector3:T.Vector3},span})
function applyLayers(){
 if(!selection3D.traffic)follow=false
 body.classList.toggle('noGround',!selection3D.ground)
 body.classList.toggle('noTraffic',!selection3D.traffic)
 model.select(selection3D)
 season(environment.quarter);lighting();group()
 neighborhoodUI.clear(id)
 stamp='';dirty=true
}
layerPanel($,selection3D,applyLayers,surfaces.prepare,waves)
for(const mat of [...surfaces.materials,surfaces.flat.children[0].material])railMaterial(mat)
const bikes=bikeControl($,()=>{stamp='';dirty=true})
if(Object.values(selection3D).includes(false)){
 await surfaces.prepare()
 applyLayers()
}
function openScene(){
 if(location.hash==='#mangwon-deck'){
  const [,x,z,w,a]=nadulmok
  go(-1,marker(x,z,a,1.04,tourSpan(w,innerWidth,innerHeight)))
 }
 if(location.hash==='#plane'&&layer!=='plane')toggleLayer('plane')
 if(location.hash==='#timelapse')timeline.play(true,true)
}
addEventListener('hashchange',openScene);openScene()
group();lighting();playback();render();$('#poster').hidden=true;$('#loading').hidden=true;requestAnimationFrame(frame)
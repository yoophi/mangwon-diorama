import {driveDemo} from './metro-drive.js'
import {educationControl,paintEducation} from './education-layer.js'
import {metroLayers} from './metro-layers.js'
import {updateCompass} from './map-ui.js'
import {loadHydro} from './ngii-water.js'
import {ngiiRoads} from './ngii-roads.js'
import {gpsOverlayFor} from './gps-direction.js'
import {deckAt} from './elevated.js'
import {lockPageZoom} from './page-zoom.js'
import {olympicGround} from './olympic-ground.js'
import {bikeControl} from './bike-roads.js'
import {riverCruise} from './metro-cruise.js'
import {railMaterial,railSurface} from './rail-surface.js'
import {treePlaces} from './protected-places.js'
import {mapMenu} from './metro-menu.js'
import {waterSurface} from './metro-water.js'
import {riverMaterial,riverFrame,riverVisible,loadRiver,waves} from './han-water.js'
import {campuses,campusGround} from './campuses.js'
import {renderDistrict} from './building-shadows.js'
import {trainRide} from './train-ride.js'
import {subwayOverlay} from './metro-subway.js'
import {stations,nonStation,stationLabel} from './subway.js'
import {floorHeight} from './walk-camera.js'
import {walking} from './metro-walk.js'
import {boundaryOverlay,labelRegions} from './metro-labels.js'
import {promptPanel} from './building-prompt.js'
import {debugPanel} from './metro-debug.js'
import {makeRelief} from './relief.js'
import {panoramaTour} from './metro-panorama.js'
import {solarDay} from './seoul-clock.js'
import {timeline,applyLighting} from './metro-time.js'
import {streaming} from './metro-stream.js'
import {navigation} from './metro-nav.js'
import * as T from 'three'
import {dataVersion,width,depth,left,north,cx,cz,fit,clamp,zoomLevel} from './metro-grid.js'
import {layerSelection,layerPanel,preset} from './model-layers.js'
lockPageZoom(window)
const $=q=>document.querySelector(q)
const canvas=$('#scene'),status=$('#status'),layers=layerSelection(true)
const showDebug=debugPanel(update),prompts=promptPanel($)
let boundaries,wetView=false
if(NGII_ASSETS.roads&&new URLSearchParams(location.search).get('roads')==='ngii')Object.assign(layers,preset('roads'),{ngii:true,rivers:false})
const driving=NGII_ASSETS.drive&&new URLSearchParams(location.search).get('drive')==='mangwon-gangnam'
let driveFrame
if(driving)Object.assign(layers,preset('all'),{ngii:true,traffic:false,rivers:true})
const onlyRivers=!driving&&new URLSearchParams(location.search).get('rivers')==='only'
let hydro
const ngii=ngiiRoads(update,paint)
let nav,stream,environment,walk,ride,cruise,panorama
const view={y:0,x:cx,z:cz,a:0,e:.79,span:fit(innerWidth,innerHeight)}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,170000)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
const sun=new T.DirectionalLight(0xfff6e8,1.65)
sun.position.set(-1,1.7,.5)
const sky=new T.HemisphereLight(0xffffff,0xffe7cc,1.85)
scene.add(sun,sky)
const load=async path=>{
 const r=await fetch(path)
 if(!r.ok)throw Error(path)
 return r
}
const colors={trees:'#407b48',homes:'#844d3e',business:'#a35430',other:'#465863',roads:'#fffefa'}
const keys=Object.keys(colors)
const textureCanvas=document.createElement('canvas'),ctx=textureCanvas.getContext('2d')
const texture=new T.CanvasTexture(textureCanvas)
texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
let controls,bikes,map,heights,base,pending=false
const project=(x,y,z)=>{
 const p=new T.Vector3(x,y,z).project(camera)
 return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
}
function height(x,z){
 const u=clamp((x-left)/125,0,width/125-.00001),v=clamp((z-north)/125,0,depth/125-.00001)
 const i=Math.floor(u),j=Math.floor(v),stride=width/125+1
 const sample=row=>heights[row*stride+i]*(1-u+i)+heights[row*stride+i+1]*(u-i)
 return (sample(j)*(1-v+j)+sample(j+1)*(v-j))/10
}
const loadImage=k=>load(k==='seoul'?'seoul.webp?v=3':k+'.webp').then(r=>r.blob()).then(b=>createImageBitmap(b))
function mask(k,image){
 const c=document.createElement('canvas')
 c.width=base.width;c.height=base.height
 const m=c.getContext('2d')
 m.drawImage(image,0,0);m.globalCompositeOperation='source-in';m.fillStyle=colors[k];m.fillRect(0,0,c.width,c.height)
 image.close()
 return c
}
let loadingRoads=false
function paint(){
 if(!layers.ngii&&layers.roads&&!map.roads&&!loadingRoads){
  loadingRoads=true
  loadImage('seoul-roads').then(image=>{map.roads=mask('roads',image);paint()})
   .catch(()=>{loadingRoads=false;status.hidden=false;status.textContent='기존 도로 자료를 불러올 수 없습니다.'})
 }
 ngii.activate(!!(layers.ngii&&layers.roads&&!elevation),NGII_ASSETS.details&&layers.facilities!==false)
 const roads=layers.ngii?ngii.overview:map.roads
 const w=textureCanvas.width,h=textureCanvas.height
 ctx.fillStyle='#f4f0e7';ctx.fillRect(0,0,w,h)
 if(layers.ground){
  ctx.drawImage(base,0,0)
  ctx.save();ctx.scale(w/width,h/depth);ctx.translate(-left,-north)
  olympicGround(ctx)
  campusGround(ctx,{x:0,z:0},null,Math.max(width,depth),left,north,environment?.campus)
  ctx.restore()
 }
 if(hydro&&(layers.ground||layers.roads&&!layers.ngii)){
  ctx.save();ctx.scale(w/width,h/depth);ctx.translate(-left,-north)
  hydro.paint(ctx,null,layers.rivers,layers.ground,width/w)
  ctx.restore()
 }
 for(const k of keys)if(layers[k]){
  ctx.globalAlpha=k==='roads'?1:k==='trees'?.38:.32
  if(k!=='roads')ctx.drawImage(map[k],0,0)
  else if(roads&&(!layers.ngii||layers.ground))ctx.drawImage(roads,0,0,w,h)
 }
 ctx.globalAlpha=1
 if(layers.ground&&layers.education){
  ctx.save();ctx.scale(w/width,h/depth);ctx.translate(-left,-north)
  paintEducation(ctx)
  ctx.restore()
 }
 // Reserve the upper half of the opaque floor's unused alpha channel for
 // road coverage. Keep the map colours for the fallback.
 if(layers.ground){
  ctx.save()
  ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=.5
  if(layers.roads&&roads)ctx.drawImage(roads,0,0,w,h)
  ctx.restore()
 }
 water.show(!hydro&&layers.ground)
 texture.needsUpdate=true
 ground.scale.y=layers.ground||elevation?1:0
 ground.visible=elevation||layers.ground||layers.roads
 update()
}
const ground=new T.Mesh(new T.PlaneGeometry(width,depth,width/125,depth/125).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:texture}))
ground.position.set(cx,0,cz)
scene.add(ground)
const water=waterSurface(ground.material)
riverMaterial(ground.material)
const normal=ground.material,relief=makeRelief(T,ground.geometry,[0,820]).material
railMaterial(normal);railMaterial(relief)
let elevation=false
function toggleRelief(){
 elevation=!elevation
 ground.material=elevation?relief:normal
 $('#relief').setAttribute('aria-pressed',elevation)
 $('#explain').hidden=!elevation
 $('#emptyModel').hidden=elevation||layers.ground||layers.roads||layers.rivers
 paint()
}
const subway=subwayOverlay($,update)
const labelSettings={map:false,subway:true}
const labelMode=()=>subway.enabled?'subway':'map'
function drawLabels(){
 const pins=labelSettings[labelMode()]
 const rail=subway.render(project,ground.scale.y?height:()=>0,1000*innerWidth/view.span,ground.visible&&!walk?.editing)
 const root=$('#labels');root.replaceChildren()
 const hospital=!rail&&!elevation&&layers.ground&&view.span<=750&&nav.hospital
 if(!ground.visible||!pins&&!controls.hasMarkers&&!hospital)return
 const used=[]
 const universities=!elevation&&layers.ground&&view.span<4500?campuses:[]
 const local=view.span<2600?(stream?.labels()||[]).filter(q=>{
  if(!nonStation(q))return false
  if(q.site?.hospital)return view.span<=600||q.site.hospital===hospital
  return !(q.site?.commercial||q.site?.large)||view.span<=600
 }):[]
 if(!rail&&!elevation&&layers.trees&&view.span<700)local.unshift(...treePlaces)
 const zoom=zoomLevel(view.span,innerWidth,innerHeight)
 const compact=zoom>=1.25&&zoom<3
 const area=labelRegions(zoom,nav.selected)
 const mobile=innerWidth<=680
 const browsing=!$('#resultNav').hidden
 const railOffset=browsing&&innerWidth<=700?66:0
 const stops=rail?.labels||(zoom>=3&&!elevation?stations:[])
 const marks=walk?.editing?[]:controls.markers(q=>project(q.x,ground.scale.y?(q.ground??height(q.x,q.z))+(q.height||0):0,q.z),view.span>2400)
 const labels=pins&&(rail||elevation||layers.ground)?(rail?stops:[...stops,...universities,...local,...area]):[]
 const legend=$('#mapLegend').getBoundingClientRect()
 let placed=0
 const wards=hospital?local.filter(q=>q.site?.hospital===hospital):[]
 for(const q of [...wards,...marks,...labels]){
  const [x,y]=q.point?[q.x,q.y]:project(q.x,ground.scale.y?(q.y??height(q.x,q.z)):0,q.z),w=13+q.name.length*6+(q.lines?.reduce((n,l)=>n+7+l.badge.length*3,0)||0)
  if(x<w+12||x>innerWidth-w-12||y<42||y>innerHeight-14)continue
  if(legend.width&&x-w<legend.right+8&&y<legend.bottom+42)continue
  if(browsing&&y<125&&Math.abs(x-innerWidth/2)<w+220)continue
  if(y<110+railOffset&&x+w>innerWidth-140)continue
  if(subway.enabled&&y<160+railOffset&&x+w>innerWidth-420)continue
  if(y>innerHeight-100&&x-w<300)continue
  if(used.some(([u,v,b])=>Math.abs(x-u)<w+b+9&&Math.abs(y-v)<43))continue
  const el=document.createElement('button')
  if(q.lines)stationLabel(el,q)
  else el.textContent=q.name
  el.style.left=x+'px';el.style.top=y+'px'
  if(q.point){
   el.dataset.facility=q.k
   el.title=q.count>1?'시설 주변 확대':q.point.address||q.name
  }
  if(q.rings&&q.code&&!nav.grid)el.disabled=true
  else el.onclick=()=>nav.focus(q.point?{...q.point,poi:true}:q)
  el.classList.toggle('selected',nav.selected===q||nav.campus===q)
  root.append(el);used.push([x,y,w])
  if(q.point)continue
  placed++
  if(rail?placed>=rail.limit:compact&&placed>=(mobile?6:10))break
 }
}
function positionCamera(pose=view){
 const {x,z,a,e,span}=pose,h=span*innerHeight/innerWidth
 Object.assign(camera,{left:-span/2,right:span/2,top:h/2,bottom:-h/2})
 const y=elevation||layers.ground?pose.y:0
 camera.position.set(x+80000*Math.cos(e)*Math.sin(a),y+80000*Math.sin(e),z+80000*Math.cos(e)*Math.cos(a))
 camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function update(){
 if(pending||!base)return
 pending=true
 requestAnimationFrame(now=>{
  pending=false
  if(driving||driveFrame){
   if(driveFrame){
    riverFrame(sun.position,environment.elapsed,layers.ground&&(!hydro||layers.rivers))
    driveFrame(now)
   }
   return
  }
  const campus=layers.ground&&!elevation&&!subway.enabled&&!walk?.editing&&!walk?.tour.active()&&!panorama?.active()&&view.span<10000?nav.campus:null
  if(environment.campus!==campus){
   environment.campus=campus
   paint()
  }
  if(panorama?.active()||walk?.tour.active()||ride?.active()||cruise?.active())hydro?.flat(view,false)
  if(panorama?.active()){
   railSurface(null)
   const preview=panorama.minutes
   const env=preview?{...environment,minutes:+preview}:environment
   if(preview)applyLighting(sun,sky,env)
   try{
    riverFrame(sun.position,env.elapsed,!hydro||layers.rivers)
    const lens=panorama.frame(now,layers,env)
    if(lens)renderer.render(scene,lens)
   }finally{if(preview)applyLighting(sun,sky,environment)}
   return
  }
  riverFrame(sun.position,environment.elapsed,layers.ground&&!elevation&&(!hydro||layers.rivers))
  if(walk?.tour.active()){
   railSurface(null)
   const lens=walk.tour.frame(now,layers,environment)
   if(lens)walk.tour.render(renderer,sun,lens)
   return
  }
  if(ride?.active()||cruise?.active()){
   const sailing=cruise?.active()
   const pose=sailing?cruise.frame(now,environment.dark):ride.frame(now)
   positionCamera(pose)
   stream.sync(camera,pose,layers,false,environment,false)
   stream.animate(layers,pose,environment)
   railSurface(sailing?null:ride.surface,pose,true)
   if(!sailing)ride.draw(pose)
   renderDistrict(renderer,scene,camera,sun,pose,layers)
   return
  }
  nav.follow(now)
  const {x,z,a,e,span}=view
  positionCamera()
  const theme=controls?.theme
  const state=stream?.sync(camera,view,theme?{...layers,theme}:layers,false,environment,elevation)
  $('#retry').textContent=state?.missing?'일부 재시도 중':''
  wetView=layers.ground&&!elevation&&riverVisible(camera)
  showDebug(view,state,layers,nav.grid,labelSettings[labelMode()],environment,renderer,wetView)
  boundaries(view,nav.selected,nav.grid,!!ground.scale.y)
  stream?.animate(layers,view,environment)
  const lines=ground.visible&&!walk?.editing
  railSurface(lines?subway.surface:null,view,subway.single,lines&&!layers.ngii?bikes?.network:null,{
   walks:lines?controls.walks:null,overview:state?.level===0?theme?.overviewFor(layers):null})
  renderDistrict(renderer,scene,camera,sun,view,layers)
  prompts.draw(project)
  const riverOnly=layers.rivers&&!layers.ground&&!layers.roads&&!elevation
  hydro?.flat(view,riverOnly,false)
  ngii.flat(view,layers.ngii&&layers.roads&&!layers.ground&&!elevation,false,layers.rivers?hydro:null)
  ngii.trim()
  nav.sync()
  $('#pins').setAttribute('aria-pressed',labelSettings[labelMode()])
  controls.sync(state?.level)
  drawLabels();walk?.draw()
  const m=span/innerWidth,n=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000].filter(n=>n/m<(innerWidth<650?80:125)).pop()||1
  $('#elevation').textContent=elevation||layers.ground?'표고 '+Math.round(height(x,z))+' m':''
  $('#distance').textContent=n>=1000?n/1000+' km':n+' m'
  $('#bar').style.width=n/m+'px'
  updateCompass(a,e)
  $('#top').setAttribute('aria-pressed',e>1.56)
  $('#home').setAttribute('aria-pressed',x===cx&&z===cz&&span===fit(innerWidth,innerHeight))
  document.body.dataset.ready='true'
 })
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight,false)
 if(view.span>=30000){
  const pivot=location.hash.startsWith('#city=')?view:undefined
  view.span=fit(innerWidth,innerHeight,view.a,view.e,pivot)
 }
 update()
}
window.addEventListener('resize',resize)
$('#pins').onclick=()=>{const mode=labelMode();labelSettings[mode]=!labelSettings[mode];update()}
const ray=new T.Raycaster()
function inspectFeature(x,y){
 if($('#debugPanel').hidden||!stream)return false
 if(prompts.roadMode){
  let point,surface
  if(!elevation&&!layers.ground){
   point=pick(x,y);surface='평면 도로'
  }else{
   ray.setFromCamera({x:x/innerWidth*2-1,y:1-2*y/innerHeight},camera)
   const hit=ray.intersectObjects([ground,...stream.roadSurfaces()],false)[0]
   point=hit?.point
   surface=elevation?'표고 모드':hit?.object.name==='elevated-roads'?'고가도로':'지형'
  }
  return prompts.pickRoad({point,surface,ngii:layers.ngii},view,document.body.dataset.lod,project)
 }
 if(elevation||!layers.ground)return false
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-2*y/innerHeight},camera)
 return prompts.pick(stream.pickBuilding(ray),view,document.body.dataset.lod,project)
}
function pick(x,y){
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-2*y/innerHeight},camera)
 if(!elevation&&!layers.ground)return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 return ray.intersectObjects([ground,...(stream?.floors()||[])],false)[0]?.point
}
function anchorRotation(){
 // Flat roads already pivot on the zero plane. Keep the saved terrain height.
 if(!ground.scale.y)return
 if(pending)positionCamera()
 const point=pick(innerWidth/2,innerHeight/2)
 // Moving the target along the orthographic centre ray leaves the image
 // unchanged. If the ray misses at the map edge, retain the current target.
 if(point)Object.assign(view,{x:point.x,y:point.y,z:point.z})
}
async function landscape(){
 // Select the complete dry base + vectors together. A build without local
 // data keeps the original atlas, never a combination of the two sources.
 if(NGII_ASSETS.water)try{
  const [terrain,vectors]=await Promise.all([loadImage('hydro/land'),loadHydro()])
  $('#hydroInfo').hidden=false
  hydro=vectors
  layers.hydro=hydro
  layers.rivers??=layers.ground
  if(onlyRivers)Object.assign(layers,preset('rivers'),{rivers:true})
  document.body.dataset.hydro='vectors'
  return terrain
 }catch(error){
  document.body.dataset.hydro='unavailable'
  console.warn('하천 벡터 자료 누락',error)
 }
 if(NGII_ASSETS.water||onlyRivers){
  $('#hydroInfo').textContent='하천 벡터를 읽지 못해 기존 지도를 표시합니다.'
  $('#hydroInfo').hidden=false
 }
 water.load().then(()=>{water.show(layers.ground);update()})
 delete layers.rivers
 return loadImage('seoul')
}
async function start(){
 const images=keys.filter(k=>!layers.ngii||k!=='roads')
 const [,raw,image,...masks]=await Promise.all([loadRiver(),load('metro-height.bin'+dataVersion).then(r=>r.arrayBuffer()),
  landscape(),...images.map(k=>loadImage('seoul-'+k))])
 heights=new Uint16Array(raw)
 boundaries=boundaryOverlay($('#guLines'),height)
 textureCanvas.width=image.width;textureCanvas.height=image.height
 base=image
 map=Object.fromEntries(images.map((k,i)=>[k,mask(k,masks[i])]))
 const p=ground.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,heights[i]/10)
 ground.geometry.computeVertexNormals()
 if(driving){
  // Dedicated test URL. Leave saved camera, GPS, lighting and layer choices alone.
  environment={quarter:0,minutes:870,solar:solarDay('2026-04-20'),elapsed:0,ngii}
  applyLighting(sun,sky,environment)
  resize();paint()
  const [data,city]=await Promise.all([load('ngii-roads/drive.json').then(r=>r.json()),streaming(scene,ground,height,update,renderer)])
  stream=city
  driveFrame=driveDemo({points:data.points,segments:data.segments,scene,stream,environment,layers,renderer,update,textureCanvas})
  status.hidden=true
  update()
  return
 }
 const setLayers=layerPanel($,layers,()=>elevation?toggleRelief():paint(),undefined,waves,true,NGII_ASSETS)
 bikes=bikeControl($,update)
 controls=metroLayers($,layers,()=>elevation,toggleRelief,update)
 educationControl($('#mark-education'),layers,paint)
 function showBikes(){
  if(!layers.ground&&!layers.roads)setLayers({...layers,roads:true})
  bikes.show(true)
 }
 function showTrees(){
  if(elevation)toggleRelief()
  if(!layers.trees)setLayers({...layers,ground:true,trees:true})
 }
 resize()
 const mapHeight=(x,z,floors=stream?.floors()||[])=>ground.scale.y?(floorHeight(floors,x,z)??height(x,z)):0
 function arrowHeight(p){
  const {x,z,dx,dz,level}=p
  if(!layers.ngii&&p.road&&layers.ground&&layers.roads&&!elevation){
   const deck=deckAt(x,z,dx,dz,0,level)
   if(deck)return deck.y
  }
  return mapHeight(x,z)
 }
 const match=p=>layers.ngii?ngii.direction(p):stream?.gpsDirection(p)
 const gpsOverlay=gpsOverlayFor({marker:$('#gpsPoint'),arrow:$('#gpsArrow'),project,
  ground:mapHeight,match,roadHeight:arrowHeight})
 nav=navigation(view,{update,gpsOverlay,pick,inspectFeature,height,ground:mapHeight,treesVisible:()=>layers.trees&&!elevation,showTrees,anchorRotation,showBikes,revealStation:subway.reveal,places:()=>[...campuses,...stations,...(stream?.places||[]).filter(nonStation)]})
 environment=timeline(sun,sky,update,()=>{
  if(stream&&!pending&&!driveFrame){
   const traffic=!layers.ngii&&layers.traffic&&document.body.dataset.lod==='3'
   if(!traffic&&(!wetView||view.span/innerWidth>=4.2))return
   riverFrame(sun.position,environment.elapsed,layers.ground&&!elevation&&(!hydro||layers.rivers))
   if(walk?.tour.active()||ride?.active()||cruise?.active()||panorama?.active()){update();return}
   if(traffic)stream.animate(layers,view,environment)
   renderDistrict(renderer,scene,camera,sun,view,layers)
  }
 })
 environment.ngii=ngii
 mapMenu($,nav.sync)
 paint();status.hidden=true
 stream=await streaming(scene,ground,height,update,renderer)
 nav.refreshPlaces()
 const drive=NGII_ASSETS.roads&&{
  example:['망원역','강남역'].map(name=>{
   const {x,z}=stations.find(s=>s.name===name)
   return [x,z]
  }),
  prepare:()=>prepareTour({ngii:true}),
  start(trail,initial){
   if(driveFrame)return
   nav.stop()
   railSurface(null)
   driveFrame=driveDemo({points:trail.points,segments:trail.segments,stops:trail.stops,initial,
    scene,stream,environment,layers,renderer,update,textureCanvas,
    onExit:edit=>{
     driveFrame=null
     if(edit)$('#walkStart').focus({preventScroll:true})
     else walk.close()
     update()
    }})
   update()
  }
 }
 walk=walking({view,pick,project,height,ground:mapHeight,nav,update,scene,stream,drive,enabled:()=>layers.ground&&!elevation})
 nav.attachWalk(walk)
 ride=trainRide({nav,update,scene,match,arrowHeight,height:mapHeight,project,visibility:subway.visibility,enabled:()=>layers.ground&&!elevation})
 const enabled=()=>!walk.editing&&!walk.tour.active()&&!ride.active()&&!cruise?.active()&&!panorama?.active()&&!$('dialog').open
 function prepareTour(extra){
  const saved={ngii:false,...layers},wasRelief=elevation
  Object.assign(layers,{ground:true,roads:true,other:true,traffic:false,...(hydro?{rivers:true}:{})},extra)
  if(wasRelief)toggleRelief()
  else paint()
  return ()=>{
   Object.assign(layers,saved)
   if(wasRelief)toggleRelief()
   else paint()
  }
 }
 cruise=riverCruise({scene,nav,update,height:mapHeight,enabled,prepare:prepareTour})
 panorama=panoramaTour({scene,stream,height,nav,update,enabled,prepare:()=>prepareTour({business:true,homes:true,trees:true})})
 update()
}
start().catch(error=>{status.textContent='불러오기 실패 · 다시 시도';status.onclick=()=>location.reload();console.error(error)})

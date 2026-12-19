import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {lockPageZoom} from './page-zoom.js'
import {spacePan} from './space-pan.js'
import {boroughs,boroughLink,boroughPose,boroughAt,boroughView,contains} from './boroughs.js'
import {neighborMap} from './borough-neighbors.js'
import {regions} from './regions.js'
import {dataVersion,width,depth,left,north,cx,cz,clamp,minMapElevation,cityLink} from './metro-grid.js'
import {boroughScene} from './borough-scene.js'
import {streaming} from './metro-stream.js'
import {waterSurface} from './metro-water.js'
import {clockControls} from './clock-ui.js'
import {updateCompass} from './map-ui.js'
import {applyLighting} from './metro-time.js'
import {renderDistrict} from './building-shadows.js'
import {loadRiver,riverMaterial,riverFrame} from './han-water.js'
import {educationControl,paintEducation} from './education-layer.js'
import {preset} from './model-layers.js'

const $=s=>document.querySelector(s)
const params=new URLSearchParams(location.search)
const old=regions.find(t=>t.id===location.hash.slice(1))
const gu=boroughs.find(q=>q.code===params.get('gu'))||
 (params.has('gangnam')?boroughs.find(q=>q.name==='강남구'):old&&boroughAt(old.x,old.z))
if(!gu)location.replace('./seoul.html')
else start().catch(error=>{
 console.error(error)
 $('#status').hidden=false
 $('#status').textContent='지도를 불러오지 못했습니다 · 새로고침해 주세요'
})

async function start(){
 lockPageZoom(window)
 let current=boroughView(params)
 history.replaceState(null,'',boroughLink(gu,current))
 document.title=gu.name+' 디오라마 · 서울 가상 투어'
 document.body.dataset.gu=gu.code
 $('h1').textContent=gu.name
 $('#table').href=boroughLink(null,current)+'#'+gu.code
 for(const q of boroughs)$('#gu').add(new Option(q.name,q.code,false,q===gu))
 $('#gu').onchange=e=>location.assign(boroughLink(boroughs.find(q=>q.code===e.target.value),current))
 window.addEventListener('pageshow',()=>{$('#gu').value=gu.code})
 window.addEventListener('pagehide',()=>history.replaceState(null,'',boroughLink(gu,current)))
 const canvas=$('#scene')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,170000)
 const sun=new T.DirectionalLight(0xfff6e8),sky=new T.HemisphereLight(0xffffff,0xffe7cc)
 scene.add(sun,sky)
 const layers={...preset('all'),traffic:false}
 const terrain=new T.PlaneGeometry(width,depth,width/125,depth/125).rotateX(-Math.PI/2)
 const material=new T.MeshLambertMaterial()
 const ground=new T.Mesh(terrain,material)
 ground.position.set(cx,0,cz)
 scene.add(ground)
 const water=waterSurface(material)
 riverMaterial(material)
 async function get(url){
  const r=await fetch(url)
  if(!r.ok)throw Error(url)
  return r
 }
 const [heights,owners,land,roads]=await Promise.all([
  get('metro-height.bin'+dataVersion).then(r=>r.arrayBuffer()).then(b=>new Uint16Array(b)),
  get('metro-data/boroughs.bin'+dataVersion).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()),
  ...['seoul','seoul-roads'].map(k=>get(k+'.webp').then(r=>r.blob()).then(b=>createImageBitmap(b))),
  water.load(),loadRiver()
 ])
 water.show(true)
 const texture=document.createElement('canvas'),ctx=texture.getContext('2d')
 texture.width=land.width;texture.height=land.height
 ctx.drawImage(land,0,0)
 const mask=document.createElement('canvas')
 mask.width=texture.width;mask.height=texture.height
 const ink=mask.getContext('2d')
 ink.drawImage(roads,0,0,mask.width,mask.height)
 ink.globalCompositeOperation='source-in';ink.fillStyle='#808786';ink.fillRect(0,0,mask.width,mask.height)
 ctx.drawImage(mask,0,0)
 ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=.5
 ctx.drawImage(roads,0,0,land.width,land.height)
 land.close();roads.close()
 material.map=new T.CanvasTexture(texture);material.map.colorSpace=T.SRGBColorSpace
 let clean
 function paint(){
  ctx.save()
  ctx.globalAlpha=1
  if(layers.education){
   clean=document.createElement('canvas')
   clean.width=texture.width;clean.height=texture.height
   clean.getContext('2d').drawImage(texture,0,0)
   // Preserve the road mask encoded in the alpha channel.
   ctx.globalCompositeOperation='source-atop'
   ctx.scale(texture.width/width,texture.height/depth);ctx.translate(-left,-north)
   paintEducation(ctx)
  }else if(clean){
   ctx.globalCompositeOperation='copy'
   ctx.drawImage(clean,0,0)
   clean=null
  }
  ctx.restore()
  material.map.needsUpdate=true
  update()
 }
 const p=terrain.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,heights[i]/10)
 terrain.computeVertexNormals()
 function height(x,z){
  const u=clamp((x-left)/125,0,width/125-.00001),v=clamp((z-north)/125,0,depth/125-.00001)
  const i=Math.floor(u),j=Math.floor(v)
  const row=k=>heights[k]*(1-u+i)+heights[k+1]*(u-i)
  const stride=width/125+1
  return (row(j*stride+i)*(1-v+j)+row((j+1)*stride+i)*(v-j))/10
 }
 const borough=boroughScene(gu,owners,scene,height)
 const stream=await streaming(scene,ground,height,update,renderer,borough)
 const orbit=new OrbitControls(camera,canvas)
 orbit.minPolarAngle=.0001;orbit.maxPolarAngle=Math.PI/2-minMapElevation
 orbit.screenSpacePanning=false;orbit.zoomSpeed=1.3
 const panning=spacePan(canvas,{open:false},{change:held=>orbit.mouseButtons.LEFT=held?T.MOUSE.PAN:T.MOUSE.ROTATE})
 const neighbors=neighborMap(gu,canvas,$('#neighbors'),$('#neighborLinks'),panning,height)
 let pending=false
 function update(){
  if(pending)return
  pending=true
  requestAnimationFrame(()=>{
   pending=false
   camera.updateMatrixWorld()
   const {x,y,z}=orbit.target,span=innerWidth/camera.zoom
   const view={x,y,z,span,zoom:camera.zoom,a:orbit.getAzimuthalAngle(),e:Math.PI/2-orbit.getPolarAngle()}
   $('#city').href=cityLink(view)
   if(!current||view.a!==current.a||view.e!==current.e||view.zoom!==current.zoom){
    current=view
    $('#table').href=boroughLink(null,current)+'#'+gu.code
   }
   updateCompass(view.a,view.e)
   neighbors(view,borough.bottom)
   const state=stream.sync(camera,view,layers,false,env,false)
   borough.clip()
   renderDistrict(renderer,scene,camera,sun,view,layers)
   const n=[1,2,5,10,20,50,100,200,500,1000,2000,5000].filter(n=>n*camera.zoom<100).pop()||1
   $('#distance').textContent=n>=1000?n/1000+' km':n+' m'
   $('#scale').style.width=n*camera.zoom+'px'
   $('#status').hidden=!state.missing&&(!state.wanted||state.visible>0)
   if(state.missing)$('#status').textContent='일부 지역을 다시 불러오는 중'
   document.body.dataset.ready=String(state.visible===state.wanted&&!state.missing)
  })
 }
 function frame(view,center){
  const pose=boroughPose(gu,innerWidth,innerHeight)
  const fit=innerWidth/(pose.span*1.16)
  const {a,e}=view||pose
  // A bounding-box centre can lie outside a concave borough (Jongno).
  const {x,z}=center??(view&&!contains(gu,pose.x,pose.z)?gu:pose)
  const y=center?.y??(view?height(x,z):pose.y)
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight)
  orbit.maxZoom=innerWidth/60
  const zoom=Math.min(view?.zoom??fit,orbit.maxZoom)
  orbit.minZoom=Math.min(fit*.73,zoom)
  Object.assign(camera,{left:-innerWidth/2,right:innerWidth/2,top:innerHeight/2,bottom:-innerHeight/2,zoom})
  orbit.target.set(x,y,z)
  camera.position.setFromSphericalCoords(80000,Math.PI/2-e,a).add(orbit.target)
  camera.updateProjectionMatrix();orbit.update();update()
 }
 const clock=clockControls(lighting),env=clock.state
 $('#clockSettings').append($('#timeTools'))
 env.elapsed=0
 function lighting(){
  $('#dayPlay').textContent=env.day?'정지':'재생'
  applyLighting(sun,sky,env)
  riverFrame(sun.position,0,true)
  document.body.classList.toggle('night',env.dark>.5)
  $('#night').setAttribute('aria-pressed',env.dark>.5)
  update()
 }
 $('#night').onclick=()=>clock.setTime(env.dark>.5?870:1290)
 setInterval(()=>{
  if(env.day&&!document.hidden){clock.advance(.1,120);lighting()}
 },100)
 $('#layers').onclick=()=>{
  layers.homes=layers.business=layers.other=!layers.homes
  $('#layers').setAttribute('aria-pressed',layers.homes)
  update()
 }
 educationControl($('#education'),layers,paint)
 $('#home').onclick=()=>frame()
 $('#north').onclick=()=>orbit.rotateLeft(orbit.getAzimuthalAngle())
 $('#top').onclick=()=>{camera.position.copy(orbit.target).add(new T.Vector3(0,80000,1));orbit.update()}
 for(const [id,f] of [['in',1.6],['out',1/1.6]])$('#'+id).onclick=()=>{
  camera.zoom=clamp(camera.zoom*f,orbit.minZoom,orbit.maxZoom)
  camera.updateProjectionMatrix();update()
 }
 orbit.addEventListener('change',update)
 window.addEventListener('resize',()=>frame(current,orbit.target))
 frame(current);lighting()
}

import {layerPanel,layerSelection} from './model-layers.js'
import {path} from './path.js'

// Each mask is north-up, at the same 128 samples per cell as the terrain.
// Keep cell hit targets independent of the visible layers.
export function seoulLayers($,map,cols,rows){
 const layers=layerSelection(),masks={}
 const surface=document.createElement('div')
 surface.id='surfaces'
 map.append(surface)
 for(const key of ['trees','homes','business','other','roads']){
  const mask=document.createElement('div')
  mask.style.maskImage='url(./seoul-'+key+'.webp)'
  mask.className=key
  surface.append(mask);masks[key]=mask
 }
 const traffic=document.createElement('canvas')
 traffic.width=cols*128;traffic.height=rows*128
 surface.append(traffic)
 const ctx=traffic.getContext('2d')
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches
 let zoomed=false,trips,timer
 function draw(){
  const time=performance.now()/1000
  ctx.clearRect(0,0,traffic.width,traffic.height)
  for(const {line,car,start} of trips){
   const [x,z]=line.at((start+time*(car?3:.7))%line.length)
   ctx.fillStyle=car?'#b64e23':'#274b74'
   ctx.beginPath();ctx.arc(x,z,car?2.6:1.9,0,2*Math.PI);ctx.fill()
  }
 }
 function motion(){
  clearInterval(timer)
  traffic.hidden=!zoomed||!layers.traffic
  if(traffic.hidden||document.hidden)return
  if(!trips){
   trips=[]
   fetch('./seoul-trips.json').then(r=>r.json()).then(data=>{
    trips=data.map(([kind,points],i)=>{
     const line=path(points)
     return {line,car:kind==='car',start:(i*.618%1)*line.length}
    }).filter(t=>t.line.length)
    motion()
   }).catch(()=>{trips=null;traffic.hidden=true})
   return
  }
  draw()
  if(!still)timer=setInterval(draw,125)
 }
 function apply(){
  for(const [key,mask] of Object.entries(masks))mask.hidden=!layers[key]
  map.classList.toggle('noGround',!layers.ground)
  $('#water').hidden=!layers.ground
  $('#boundary').hidden=!layers.ground
  motion()
 }
 layerPanel($,layers,apply,undefined,null,false)
 $('#modelNote').insertAdjacentHTML('afterend','<p class="detailNote">건물·나무는 분포로, 차량·보행자는 확대 시 대표 경로의 점으로 표시합니다. 선택한 레이어는 3D 지도에도 적용됩니다.</p>')
 document.addEventListener('visibilitychange',motion)
 apply()
 return level=>{
  if(zoomed===(level>0))return
  zoomed=level>0;motion()
 }
}

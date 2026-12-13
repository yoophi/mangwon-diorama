import * as T from 'three'
import {makeRelief} from './relief.js'
import {projectedSquare,drawGrid} from './overview.js'
import {inside,landAt} from './geography.js'
import {buildingLayer} from './model-layers.js'

const $=s=>document.querySelector(s)
const classes=[
 ['주택','#efcc84'],['상업·업무','#e79a83'],['기타 건물','#c4b2a1'],
 ['녹지','#94bf84'],['물','#83baca'],['학교','#c8a7da'],['체육·놀이','#b6c581'],['도로','#faf9f5']
]
const building={homes:0,business:1,other:2}
const area={water:4,swimming_pool:4,school:5,kindergarten:5,college:5,university:5,
 pitch:6,sports_centre:6,stadium:6,fitness_station:6,playground:6, cemetery:3}
export function landShapes(data){
 // The expanded districts have building footprints and mapped areas, not cadastral lots.
 return [...data.areas.map(([p,k])=>[area[k]??3,p]),
  ...data.roads.map(([p,w])=>[7,p,w]),
  ...data.buildings.map(row=>[building[buildingLayer(row)],row[0]])]
}
function onRoad([x,z],p,width){
 return p.some(([a,b],i)=>{
  if(!i)return false
  const dx=p[i-1][0]-a,dz=p[i-1][1]-b
  const k=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-a-k*dx,z-b-k*dz)<=width/2
 })
}
export function useAt(point,shapes){
 return shapes.findLast(([,p,w])=>w?onRoad(point,p,w):inside(point,p))?.[0]
}
function paint(draw){
 const c=document.createElement('canvas')
 c.width=c.height=2048
 const ctx=c.getContext('2d')
 ctx.translate(1024,1024);ctx.scale(1.024,1.024);ctx.lineCap=ctx.lineJoin='round'
 function path(p){
  ctx.beginPath()
  for(const [x,z] of p)ctx.lineTo(x,z)
 }
 draw(ctx,path)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
function landMap(data){
 const shapes=landShapes(data)
 const map=paint((ctx,path)=>{
  ctx.fillStyle='#e6e3da';ctx.fillRect(-1000,-1000,2000,2000)
  for(const [id,p,w] of shapes){
   path(p)
   if(w){ctx.lineWidth=w;ctx.strokeStyle=classes[id][1];ctx.stroke()}
   else{
    ctx.fillStyle=classes[id][1];ctx.fill();ctx.closePath()
    ctx.lineWidth=.7;ctx.strokeStyle='#39464450';ctx.stroke()
   }
  }
 })
 return {map,classes,info:q=>classes[useAt(q,shapes)]?.[0]||'이용 미분류'}
}
async function coreLand(){
 const read=async name=>{
  const response=await fetch('./'+name+'.json')
  if(!response.ok)throw Error(name)
  return response.json()
 }
 const [land,parcels]=await Promise.all([read('land'),read('parcels')])
 const map=await new T.TextureLoader().loadAsync('./land.webp')
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return {map,classes:land.classes,info:q=>{
  const {name,lot,source}=landAt(q,land,parcels)
  return name+' · '+lot+' · '+source
 }}
}
function network(data){
 return paint((ctx,path)=>{
  ctx.fillStyle='#254344';ctx.fillRect(-1000,-1000,2000,2000)
  for(const [p,k] of data.areas){
   ctx.fillStyle=k==='water'?'#225b70':'#385947';path(p);ctx.fill()
  }
  for(const [p,w,,,k] of [...data.roads].sort((a,b)=>a[1]-b[1])){
   const trail=['cycleway','path','footway','pedestrian','steps'].includes(k)
   ctx.strokeStyle=trail?'#b7db76':w>=7?'#93d6d4':'#678585'
   ctx.lineWidth=trail?2:Math.max(2,w*.7)
   path(p);ctx.stroke()
  }
  ctx.setLineDash([14,9]);ctx.lineWidth=5;ctx.strokeStyle='#ffaf49';path(data.rail);ctx.stroke()
 })
}
export function atlasMaps(tile){
 const {D,x,z,plane,tex}=tile,scene=new T.Scene()
 const overlay=$('#profilePoints'),ray=new T.Raycaster()
 const meshes=new Map()
 let land,loading,disposed=false
 function add(mode,mesh){
  mesh.position.set(x,0,z);scene.add(mesh);meshes.set(mode,mesh)
 }
 function surface(mode,map,flat=false){
  const geometry=flat?new T.PlaneGeometry(2000,2000).rotateX(-Math.PI/2):plane
  add(mode,new T.Mesh(geometry,new T.MeshBasicMaterial({map,side:T.DoubleSide})))
 }
 async function prepare(mode){
  if(meshes.has(mode))return
  if(mode==='plane')surface(mode,tex,true)
  if(mode==='height'){
   const values=D.terrain.flat()
   const lo=Math.floor(Math.min(...values)/10)*10,hi=Math.max(lo+30,Math.ceil(Math.max(...values)/10)*10)
   add(mode,makeRelief(T,plane,[lo,hi]))
   $('#reliefKey small').textContent=lo+' m　　~　　'+hi+' m'
  }
  if(mode==='roads'){
   surface(mode,network(D),true)
   $('#legend strong').textContent=tile.name+' 도로망'
   const rail=$('#legend span:nth-of-type(2)')
   rail.hidden=!D.rail.length;rail.lastChild.textContent=tile.id==='c'?'지하 6호선':'지하철 일부'
   $('#legend span:last-child').lastChild.textContent='자전거·보행로'
  }
  if(mode==='land'){
   if(!loading)loading=tile.id==='c'?coreLand():Promise.resolve(landMap(D))
   try{land=await loading}catch(error){loading=null;throw error}
   if(meshes.has(mode))return
   if(disposed){land.map.dispose();return}
   surface(mode,land.map)
   const list=$('#landList');list.replaceChildren()
   for(const [name,color] of land.classes){
    const item=document.createElement('span'),swatch=document.createElement('i')
    swatch.style.backgroundColor=color;item.append(swatch,name);list.append(item)
   }
   $('#lotInfo').textContent='지도를 눌러 이용 현황 확인'
   $('#landKey small').textContent=tile.id==='c'?'필지와 지도 경계 기준 · 법정 용도지역과 다를 수 있습니다.':'지도 경계와 건물 용도 기준 · 필지 자료 없음'
  }
 }
 function inspect(e,camera){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  const hit=ray.intersectObject(meshes.get('land'))[0]
  if(hit)$('#lotInfo').textContent=land.info([hit.point.x-x,hit.point.z-z])
 }
 function draw(mode,camera,canvas){
  for(const [key,mesh] of meshes)mesh.visible=mode===key
  if(overlay.hidden)return
  overlay.width=canvas.width;overlay.height=canvas.height
  const ctx=overlay.getContext('2d')
  ctx.scale(canvas.width/innerWidth,canvas.height/innerHeight)
  if(mode==='plane'){
   const square=projectedSquare(camera,innerWidth,innerHeight,tile)
   drawGrid(ctx,square)
   const [n,e,s,w]=square.lengths.map(v=>v.toFixed(1))
   $('#nsLength').textContent=n+' / '+s+' px';$('#ewLength').textContent=e+' / '+w+' px'
   return
  }
  const used=[]
  ctx.font='bold 13px sans-serif';ctx.textAlign='center'
  function mark(name,u,v){
   const h=mode==='height'?tile.h(u,v):0
   const p=new T.Vector3(x+u,h,z+v).project(camera)
   const a=(p.x+1)*innerWidth/2,b=(1-p.y)*innerHeight/2
   const text=mode==='height'?name+' · '+Math.round(h)+' m':name,w=ctx.measureText(text).width+16
   if(a<w/2||a>innerWidth-w/2||b<105||b>innerHeight-110||used.some(([i,j,l])=>Math.abs(i-a)<(l+w)/2+4&&Math.abs(j-b)<32))return
   used.push([a,b,w]);ctx.fillStyle='#163932e6';ctx.beginPath();ctx.roundRect(a-w/2,b-13,w,26,8);ctx.fill()
   ctx.fillStyle='#fff';ctx.fillText(text,a,b+4)
  }
  for(const [k,n,u,v] of D.guide)if(k==='주요 명소'||k==='교통'||k==='공원')mark(n,u,v)
  if(mode==='roads'){
   const names=new Set()
   for(const [p,w,n] of D.roads)if(w>=7&&n&&!names.has(n)){
    const count=used.length
    mark(n,...p[Math.floor(p.length/2)])
    if(used.length>count)names.add(n)
   }
  }
 }
 function dispose(){
  disposed=true
  for(const mesh of meshes.values()){
   if(mesh.geometry!==plane)mesh.geometry.dispose()
   if(mesh.material.map!==tex)mesh.material.map?.dispose()
   mesh.material.dispose()
  }
 }
 return {scene,prepare,draw,inspect,dispose}
}

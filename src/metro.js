import {streaming} from './metro-stream.js'
import {navigation} from './metro-nav.js'
import * as T from 'three'
import {regions} from './regions.js'
import {width,depth,left,north,cx,cz,fit,clamp} from './metro-grid.js'
import {layerSelection,layerPanel} from './model-layers.js'
const $=q=>document.querySelector(q)
const canvas=$('#scene'),status=$('#status'),layers=layerSelection()
let nav,stream
const view={y:0,x:cx,z:cz,a:0,e:.79,span:fit(innerWidth,innerHeight)}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,170000)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
const sun=new T.DirectionalLight(0xfff6e8,1.65)
sun.position.set(-1,1.7,.5)
scene.add(sun,new T.HemisphereLight(0xffffff,0xffe7cc,1.85))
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
let map,heights,base,grid=false,pins=true,pending=false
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
function paint(){
 const w=textureCanvas.width,h=textureCanvas.height
 ctx.fillStyle='#f4f0e7';ctx.fillRect(0,0,w,h)
 if(layers.ground)ctx.drawImage(base,0,0)
 for(const k of keys)if(layers[k]){
  ctx.globalAlpha=k==='roads'?1:k==='trees'?.38:.32
  ctx.drawImage(map[k],0,0)
 }
 ctx.globalAlpha=1
 if(grid){
  ctx.strokeStyle='#1d4d5088';ctx.lineWidth=2
  for(let x=0;x<=w;x+=128)for(let y=0;y<=h;y+=128)ctx.strokeRect(x,y,128,128)
 }
 texture.needsUpdate=true
 ground.scale.y=layers.ground?1:0
 ground.visible=layers.ground||layers.roads
 update()
}
const ground=new T.Mesh(new T.PlaneGeometry(width,depth,width/125,depth/125).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:texture}))
ground.position.set(cx,0,cz)
scene.add(ground)
const important=['c','x4z0','x9z2','x6z3','x-5z0','x7z-6','x-5z-5','x3z6','x10z-3','x3z-1','se','x-2z3']
function drawLabels(){
 const root=$('#labels');root.replaceChildren()
 if(!pins||!layers.ground)return
 const used=[]
 for(const id of view.span<18000?[...new Set([...important,...regions.map(q=>q.id)])]:important){
  const q=regions.find(q=>q.id===id)
  const [x,y]=project(q.x,height(q.x,q.z),q.z),w=13+q.name.length*6
  if(x<w+12||x>innerWidth-w-52||y<105||y>innerHeight-73||used.some(([u,v,b])=>Math.abs(x-u)<w+b+9&&Math.abs(y-v)<43))continue
  const el=document.createElement('button');el.textContent=q.name
  el.style.left=x+'px';el.style.top=y+'px'
  el.onclick=()=>nav.focus(q);el.classList.toggle('selected',nav.selected===q)
  root.append(el);used.push([x,y,w])
 }
}
function update(){
 if(pending||!base)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false
  const {x,z,a,e,span}=view,h=span*innerHeight/innerWidth
  Object.assign(camera,{left:-span/2,right:span/2,top:h/2,bottom:-h/2})
  const y=layers.ground?view.y:0
  camera.position.set(x+80000*Math.cos(e)*Math.sin(a),y+80000*Math.sin(e),z+80000*Math.cos(e)*Math.cos(a))
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  stream?.sync(camera,view,layers,grid)
  renderer.render(scene,camera)
  nav.sync();drawLabels()
  const m=span/innerWidth,n=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000].filter(n=>n/m<(innerWidth<650?80:125)).pop()||1
  $('#scale span').textContent=n>=1000?n/1000+' km':n+' m'
  $('#bar').style.width=n/m+'px'
  $('#north svg').style.transform='rotate('+Math.atan2(Math.sin(a),Math.cos(a)*Math.sin(e))+'rad)'
  $('#top').setAttribute('aria-pressed',e>1.56)
  $('#home').setAttribute('aria-pressed',span===fit(innerWidth,innerHeight))
  document.body.dataset.ready='true'
 })
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight,false)
 if(view.span>=30000)view.span=fit(innerWidth,innerHeight,view.a,view.e)
 update()
}
window.addEventListener('resize',resize)
$('#pins').onclick=e=>{pins=!pins;e.currentTarget.setAttribute('aria-pressed',pins);update()}
$('#grid').onclick=e=>{grid=!grid;e.currentTarget.setAttribute('aria-pressed',grid);paint()}
const ray=new T.Raycaster()
function pick(x,y){
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-2*y/innerHeight},camera)
 if(!layers.ground)return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 return ray.intersectObjects([ground,...(stream?.floors()||[])],false)[0]?.point
}
async function start(){
 const [raw,image,...masks]=await Promise.all([load('metro-height.bin').then(r=>r.arrayBuffer()),...['seoul',...keys.map(k=>'seoul-'+k)].map(k=>load(k+'.webp').then(r=>r.blob()).then(b=>createImageBitmap(b)))])
 heights=new Uint16Array(raw)
 textureCanvas.width=image.width;textureCanvas.height=image.height
 map={}
 keys.forEach((k,i)=>{
  const c=document.createElement('canvas')
  c.width=image.width;c.height=image.height
  const m=c.getContext('2d');m.drawImage(masks[i],0,0);m.globalCompositeOperation='source-in';m.fillStyle=colors[k];m.fillRect(0,0,c.width,c.height)
  masks[i].close();map[k]=c
 })
 const p=ground.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,heights[i]/10)
 ground.geometry.computeVertexNormals()
 base=image;layerPanel($,layers,paint);resize();nav=navigation(view,update,pick,height);paint();status.hidden=true
 stream=await streaming(scene,ground,height,update,renderer);update()
}
start().catch(error=>{status.textContent='불러오기 실패 · 다시 시도';status.onclick=()=>location.reload();console.error(error)})

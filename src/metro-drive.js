import {tourControls,playLabel} from './tour-controls.js'
import * as T from 'three'
import {advanceDrive,drivingLine} from './drive-route.js'
import {birdPosition,chaseOffset,driveCameraControls} from './drive-camera.js'
import {driveCar,dispose} from './metro-detail.js'
import {metres} from './walk-courses.js'
import {floorHeight} from './walk-camera.js'
import {at,left,north,width,depth} from './metro-grid.js'

// Keep ordinary tree instances out of the driving corridor for this view only.
function roadClearance(points,segments){
 const bins=new Map(),tests=new Map()
 const key=(x,z)=>Math.floor(x/32)*10000+Math.floor(z/32)
 let n=0
 for(const {end,width} of segments){
  const radius=Math.min(32,width/2)
  for(;n<end;n++){
   const [x,z]=points[n],[u,v]=points[n+1]
   const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/3))
   for(let k=0;k<=steps;k++){
    const p={x:x+(u-x)*k/steps,z:z+(v-z)*k/steps,r2:radius**2}
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const id=key(p.x+i*32,p.z+j*32)
     if(!bins.has(id))bins.set(id,[])
     bins.get(id).push(p)
    }
   }
  }
 }
 return q=>{
  if(!tests.has(q))tests.set(q,(x,z)=>{
   const a=x+q.x,b=z+q.z
   return bins.get(key(a,b))?.some(p=>(a-p.x)**2+(b-p.z)**2<p.r2)
  })
  return tests.get(q)
 }
}

// All lenses and the route overlay share one heading and position.
export function driveDemo({points,segments,stops,initial,onExit,scene,stream,environment,layers,renderer,update,textureCanvas}){
 const events=new AbortController(),{signal}=events
 const background=scene.background,previousFog=scene.fog
 const line=drivingLine(points),lens=new T.PerspectiveCamera(68,1,.08,435)
 const area=new T.OrthographicCamera(-380,380,380,-380,1,3000)
 const car=driveCar()
 scene.add(car)
 const clearance=roadClearance(points,segments)
 const sky=new T.Color(0xdce9eb),fog=new T.Fog(0xdce9eb,145,415)
 scene.background=sky
 const hud=document.createElement('section')
 hud.id='driveHud'
 hud.innerHTML=`
 <div class="tourBadge glass">드라이브<span>큰길 우선</span></div>
 <button class="driveMap" aria-label="진행 방향 지도 확대"><canvas></canvas><b><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff8465" d="M12 1 5 14 12 11 19 14Z"/><path fill="white" d="M5 14 12 11 19 14 12 23Z"/></svg></b><span>지도 확대</span></button>
 <div id="driveWait" role="status">도로를 불러오는 중…</div>
 <div class="driveHood"></div>
 <div class="driveDock tourDock glass">
  <div class="tourStatus"><strong id="driveGoal"></strong><small id="driveLeft"></small></div>
  <input class="tourSeek" type="range" min="0" step="any" value="0" aria-label="주행 위치">
  <div class="tourActions"><button id="drivePlay"></button><button id="driveRate" aria-label="재생 배속">32×</button></div>
  <div class="tourCamera" hidden>
  <div class="tourLenses" role="group" aria-label="주행 시점">
   <button data-lens="cockpit" title="운전석 (1)">운전석</button>
   <button data-lens="chase" title="3D 추적 (2)">3D</button>
   <button data-lens="map" title="수직 지도 (3)">90°</button>
   <button data-lens="bird" title="버드뷰 (4)">버드뷰</button>
  </div>
  <label>줌<input id="driveZoom" type="range" step="0.01" aria-label="시점 줌"><output id="driveMagnification" for="driveZoom"></output></label>
  <label hidden>각도<input id="driveTilt" type="range" step="1" aria-label="내려다보는 각도"><output id="driveAngle" for="driveTilt"></output></label>
   <button id="driveReset">시점 초기화</button>
  </div>
  <div class="tourRoute" hidden>
   <small>큰길 우선 · 40 km/h · 모의 주행</small>
   <div class="tourRow"><button id="driveView">지도</button><button id="driveEdit">경로 편집</button></div>
  </div>
 </div>`
 document.body.append(hud)
 const $=q=>hud.querySelector(q)
 const canvas=$('canvas'),ctx=canvas.getContext('2d'),needle=$('b')
 const play=$('#drivePlay'),rate=$('#driveRate'),seek=$('.driveDock input'),wait=$('#driveWait')
 const path=new Path2D()
 for(const [x,z] of points)path.lineTo(x,z)
 let distance=0,last,ready=false,playing=true,speed=32
 const controls=tourControls(hud,finish,'drive',update,signal)
 const camera=driveCameraControls(hud,update,signal,initial,controls)
 const goal=$('#driveGoal')
 goal.textContent='망원역 → 강남역'
 function finish(edit=false){
  if(!onExit){location.replace('./');return}
  events.abort()
  scene.background=background;scene.fog=previousFog
  dispose({root:car})
  hud.remove()
  onExit(edit)
 }
 $('#driveView').addEventListener('click',()=>controls.close())
 $('#driveEdit').hidden=!onExit
 $('#driveEdit').onclick=()=>finish(true)
 if(onExit)window.addEventListener('popstate',()=>finish(),{signal})
 hud.tabIndex=-1
 hud.focus({preventScroll:true})
 seek.max=line.length
 function toggle(){
  if(distance>=line.length)distance=0
  playing=!playing;last=undefined;update()
 }
 play.onclick=toggle
 rate.onclick=()=>{speed=speed===32?1:speed*2;rate.textContent=speed+'×';last=undefined;update()}
 seek.oninput=()=>{distance=+seek.value;last=undefined;ready=false;update()}
 document.addEventListener('visibilitychange',()=>{last=undefined;update()},{signal})
 window.addEventListener('keydown',e=>{
  if(onExit)e.stopPropagation()
  if(e.repeat)return
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();toggle()}
 },{signal,capture:true})
 const streets=new WeakMap()
 let nearby=[]
 function roadCell({x,z}){
  const q=at(x,z)
  const cell=environment.ngii.cell(q,{x:Math.floor((x-q.x)/500)*500,z:Math.floor((z-q.z)/500)*500})
  if(cell&&!streets.has(cell)){
   const lines=new Path2D()
   for(const [points,w] of cell.roads){
    if(w<12)continue
    lines.moveTo(...points[0])
    for(let i=1;i<points.length;i++)lines.lineTo(...points[i])
   }
   streets.set(cell,lines)
  }
  return cell
 }
 function drawMap({x,z,rotation},scale,overhead){
  const w=canvas.clientWidth,h=canvas.clientHeight,res=Math.min(2,devicePixelRatio)
  if(canvas.width!==Math.round(w*res)||canvas.height!==Math.round(h*res)){
   canvas.width=Math.round(w*res);canvas.height=Math.round(h*res)
  }
  ctx.setTransform(res,0,0,res,0,0);ctx.clearRect(0,0,w,h)
  ctx.translate(w/2,h*(overhead?.5:.6))
  ctx.save()
  ctx.scale(scale,scale);ctx.rotate(rotation);ctx.translate(-x,-z)
  if(!overhead){
   ctx.drawImage(textureCanvas,left,north,width,depth)
   ctx.fillStyle='#fffbec55';ctx.fillRect(x-900,z-900,1800,1800)
   ctx.lineWidth=2/scale;ctx.strokeStyle='#40536a9c'
   for(const [q,cell] of nearby){
    ctx.save();ctx.translate(q.x,q.z)
    ctx.stroke(streets.get(cell));ctx.restore()
   }
  }
  ctx.lineJoin=ctx.lineCap='round'
  ctx.strokeStyle='#fff';ctx.lineWidth=7/scale;ctx.stroke(path)
  ctx.strokeStyle='#117273';ctx.lineWidth=4/scale;ctx.stroke(path)
  ctx.restore()
  if(stops){
   const cos=Math.cos(rotation),sin=Math.sin(rotation)
   ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
   for(let i=1;i<stops.length;i++){
    if(stops[i]<distance)continue
    const point=line.sample(stops[i]),u=(point.x-x)*scale,v=(point.z-z)*scale
    const a=u*cos-v*sin,b=u*sin+v*cos
    if(Math.hypot(a,b)<20)continue
    ctx.beginPath();ctx.arc(a,b,10,0,Math.PI*2)
    ctx.fillStyle=i===stops.length-1?'#ad472d':'#165789'
    ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke()
    ctx.fillStyle='white';ctx.fillText(i+1,a,b)
   }
  }
  ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(10,11);ctx.lineTo(0,7);ctx.lineTo(-10,11);ctx.closePath()
  ctx.lineWidth=3;ctx.strokeStyle='white';ctx.stroke();ctx.fillStyle='#e35025';ctx.fill()
  needle.style.transform='rotate('+rotation+'rad)'
 }
 return now=>{
  if(playing&&!controls.editing&&ready&&last!==undefined&&!document.hidden){
   distance=advanceDrive(distance,Math.min((now-last)/1000,.25),speed,line.length)
  }
  last=now
  if(distance>=line.length)playing=false
  const p=line.sample(distance),{x,z,heading}=p,dx=Math.cos(heading),dz=Math.sin(heading)
  const aspect=innerWidth/innerHeight
  const {mode,zoom,tilt}=camera,overhead=mode==='map',bird=mode==='bird',chase=mode==='chase'||bird
  const scale=Math.min(innerWidth,innerHeight)*zoom/540
  const rx=overhead?innerWidth/scale/2:360,rz=overhead?innerHeight/scale/2:360
  Object.assign(area,{left:-rx,right:rx,top:rz,bottom:-rz})
  area.up.set(dx,0,dz)
  const lead=overhead?0:chase?45:110
  area.position.set(x+dx*lead,1800,z+dz*lead)
  area.lookAt(area.position.x,0,area.position.z)
  area.updateProjectionMatrix();area.updateMatrixWorld()
  const view={x,z,span:overhead?2*rx:120,walking:true,clearance}
  const state=stream.sync(area,view,layers,false,environment,false)
  const floors=stream.floors(),y=floorHeight(floors,x,z)
  const cell=roadCell(p)
  roadCell(line.sample(distance+500))
  nearby=[]
  if(!overhead){
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const tile={x:x+500*i,z:z+500*j},part=roadCell(tile)
    if(part)nearby.push([at(tile.x,tile.z),part])
   }
  }
  const eye=bird&&birdPosition(p,tilt,(u,v)=>floorHeight(floors,u,v))
  ready=y!==undefined&&!!cell&&(!bird||!!eye)
  wait.hidden=ready
  if(!ready){
   if(state.missing||document.body.dataset.ngii==='error')wait.textContent='도로 자료가 없습니다. 새로고침해 주세요.'
   return
  }
  car.visible=chase
  if(chase){
   const front=floorHeight(floors,x+dx*2,z+dz*2)??y
   const rear=floorHeight(floors,x-dx*2,z-dz*2)??y
   car.position.set(x,y,z)
   car.rotation.set(0,-heading,Math.atan2(front-rear,4),'YXZ')
   if(bird)lens.position.copy(eye)
   else{
    const offset=chaseOffset(heading,tilt,zoom)
    lens.position.set(x+offset.x,y+1+offset.y,z+offset.z)
   }
   lens.lookAt(x,y+1,z)
  }else if(!overhead){
   const forward=floorHeight(floors,x+dx*20,z+dz*20)??y
   lens.position.set(x,y+1.3,z)
   lens.lookAt(x+dx*20,forward+1.3,z+dz*20)
  }
  lens.fov=bird?62:chase?50:68
  // Leave room around the car for the route and controls on portrait screens.
  const framing=bird?Math.max(.6,Math.min(1,aspect)):1
  lens.zoom=mode==='chase'?1:zoom*framing
  lens.aspect=aspect;lens.updateProjectionMatrix()
  scene.fog=overhead?null:fog
  renderer.render(scene,overhead?area:lens)
  if(overhead||!hud.classList.contains('tourClean'))drawMap(p,overhead?scale:canvas.clientWidth/1100,overhead)
  const done=distance>=line.length
  if(stops){
   const next=stops.findIndex(d=>d>distance)
   goal.textContent=done?'주행 완료':next===stops.length-1?'목적지 방면':(next+1)+'번까지'
   if(!done&&next!==stops.length-1)goal.textContent+=' '+metres(stops[next]-distance)
  }
  $('#driveLeft').textContent=done?(stops?'목적지 도착':'강남역 도착'):metres(line.length-distance)+' 남음'
  playLabel(play,done?'다시 주행':playing?'일시 정지':'계속 주행')
  seek.value=distance
  document.body.dataset.ready='true'
  if(playing&&!controls.editing)update()
 }
}

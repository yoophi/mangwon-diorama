import {walkPlanner} from './walk-plan.js'
import {byCourse,metres} from './walk-courses.js'
import {coursePreview} from './course-preview.js'
import {walkCatalog} from './walk-catalog.js'
import {floorHeight} from './walk-camera.js'
import {playback} from './walk-playback.js'
import {marketWalk,route,segmentAt} from './walk-route.js'
import {left,right,north,south,encodePose} from './metro-grid.js'

const $=id=>document.getElementById(id)
export function walking({view,pick,project,height,ground,nav,update,scene,stream,enabled,drive}){
 const button=$('walk'),editor=$('routeEditor'),marks=$('walkMarks'),line=$('walkLine')
 const tour=playback({scene,stream,update,nav,edit:()=>setEdit(true)})
 const preview=coursePreview($)
 $('courseStart').onclick=()=>{
  if(!nav.course)return
  nav.settle()
  startCourse(nav.course)
 }
 function startCourse(course){
  const url=new URL(location.href)
  if(editing)setEdit(false)
  url.searchParams.set('walk',course.id)
  history.replaceState(null,'',url)
  tour.start(course.trail,course)
 }
 const markers=[],handles=[]
 const foot={points:[],insertions:[],planner:walkPlanner()}
 const motor={points:[],insertions:[],planner:walkPlanner(true)}
 let {points,insertions,planner}=foot,driving=false,restoreLayers
 let coords=[],pending=false,problem=''
 const midpoint=i=>trail.sample((trail.stops[i-1]+trail.stops[i])/2)
 let editing=false,trail=route(points)
 const valid=p=>p&&p.x>=left&&p.x<right&&p.z>=north&&p.z<south
 const apart=(p,i)=>!points[i]||Math.hypot(p.x-points[i][0],p.z-points[i][1])>=1
 function refresh(){
  coords=[]
  trail=route(points)
  problem=''
  pending=points.length>1
  $('walkStart').disabled=true
  $('walkStart').textContent='출발'
  if(!pending)planner.cancel()
  else planner.plan(points,{
   height:+$('walkSize').value,passThrough:!driving&&$('walkPass').checked,delay:driving?180:100
  },(error,corrected)=>{
   pending=false
   problem=error||''
   if(corrected)trail=corrected
   coords=[]
   update()
  })
  $('walkUndo').disabled=$('walkClear').disabled=!points.length
  const count=Math.max(0,points.length-1)
  while(handles.length>count)handles.pop().remove()
  while(handles.length<count){
   const i=handles.length+1,b=document.createElement('button')
   b.hidden=true;b.textContent='＋'
   b.title=i+'번과 '+(i+1)+'번 사이에 경유지 추가'
   b.setAttribute('aria-label',b.title)
   b.onclick=()=>insert(i,midpoint(i))
   $('walkInserts').append(b);handles.push(b)
  }
  while(markers.length>points.length)markers.pop().remove()
  while(markers.length<points.length){
   const i=markers.length,b=document.createElement('button')
   b.hidden=true;b.textContent=i+1
   b.setAttribute('aria-label','경유지 '+(i+1)+' 이동')
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);e.preventDefault()}
   b.onpointermove=e=>{
    if(!b.hasPointerCapture(e.pointerId))return
    const p=pick(e.clientX,e.clientY)
    if(!valid(p)||!apart(p,i-1)||!apart(p,i+1))return
    points[i]=[p.x,p.z];refresh()
   }
   marks.append(b);markers.push(b)
  }
  update()
 }
 function setEdit(open){
  editing=open
  if(open&&driving)restoreLayers=drive.prepare()
  if(!open&&restoreLayers){restoreLayers();restoreLayers=null}
  editor.classList.toggle('motor',driving)
  marks.classList.toggle('motor',driving)
  editor.querySelector('strong').textContent=driving?'드라이브 경로':'산책 경로'
  editor.setAttribute('aria-label',driving?'도로 주행 경로 편집':'산책 경로 편집')
  $('walkDone').setAttribute('aria-label',driving?'도로 주행 닫기':'걷기 닫기')
  $('walkExample').textContent=driving?'망원 → 강남':'망원시장 예시'
  $('courseBrowse').hidden=editor.querySelector('.walkerSize').hidden=driving
  $('driveOptions').hidden=!driving
  nav.stop()
  $('cancel').click()
  if(!$('modelPanel').hidden)$('modelClose').click()
  document.body.classList.toggle('editingWalk',open)
  button.setAttribute('aria-pressed',open&&!driving)
  $('drive').setAttribute('aria-pressed',open&&driving)
  editor.hidden=marks.hidden=!open
  if(open)refresh()
  else{planner.cancel();update()}
 }
 function insert(i,p){
  if(!p||!apart(p,i-1)||!apart(p,i))return
  points.splice(i,0,[p.x,p.z]);insertions.push(i);refresh()
 }
 function add(x,y){
  if(!coords.length&&points.length)draw()
  const hit=segmentAt(coords,x,y)
  if(hit){
   const [x,z]=trail.points[hit.i-1],[u,v]=trail.points[hit.i]
   insert(trail.marks.findIndex(n=>n>=hit.i),{x:x+(u-x)*hit.t,z:z+(v-z)*hit.t})
   return
  }
  const p=pick(x,y)
  if(!valid(p)||!apart(p,points.length-1))return
  insertions.push(points.length)
  points.push([p.x,p.z]);refresh()
 }
 function draw(){
  const course=editing?null:nav.course
  $('walkQuick').hidden=editing||!!course||view.span<30000
  const surfaces=course&&stream.floors()
  preview(course,(x,z)=>project(x,ground(x,z,surfaces),z))
  if(!editing)return
  const unresolved=driving&&(pending||problem)
  marks.classList.toggle('pending',!!unresolved)
  $('routeStats').textContent=points.length<2?points.length?'다음 지점을 찍으세요':'지도에 출발점을 찍으세요':
   points.length+'개 지점'+(unresolved?'':' · '+metres(trail.length))
  $('walkStart').disabled=pending||!trail.length||!enabled()
  $('walkStart').textContent=problem?'다시 시도':'출발'
  if(driving){
   const gap=trail.gaps?Math.ceil(Math.max(...trail.gaps)):0
   $('walkNote').textContent=pending?'도로를 연결하고 건물과의 겹침을 확인하는 중…':
    problem||(trail.gaps?'도로까지 최대 '+gap+' m 보정 · 선 또는 ＋로 경유지 추가 · 번호 드래그':
     '출발지와 도착지를 차례로 찍으세요. 마지막 점이 도착지가 됩니다. 가까운 도로로 최대 250 m 이동합니다.')
  }else $('walkNote').textContent=!enabled()?'표고 모드를 끄고 지형 레이어를 켜세요':pending?'건물 확인 중…':
   problem||(trail.adjusted?'건물 우회 적용 · 선 또는 ＋로 중간점 삽입 · 번호 드래그':'지도 클릭으로 추가 · 선 또는 ＋로 중간점 삽입 · 번호 드래그')

  const floors=stream.floors()
  const screen=(x,z)=>project(x,floorHeight(floors,x,z)??height(x,z),z)
  coords=trail.points.map(([x,z])=>screen(x,z))
  markers.forEach((b,i)=>{
   const [u,v]=coords[trail.marks[i]]
   if(driving){
    const name=!i?'출발지':i===points.length-1?'도착지':'경유지 '+i
    b.title=name+(trail.gaps?' · 도로까지 '+metres(trail.gaps[i])+' 보정':'')
    b.setAttribute('aria-label',name+' 이동')
   }else{
    b.title=''
    b.setAttribute('aria-label','경유지 '+(i+1)+' 이동')
   }
   b.style.left=u+'px';b.style.top=v+'px'
   b.hidden=u<0||u>innerWidth||v<0||v>innerHeight
  })
  handles.forEach((b,j)=>{
   const [x,y]=coords[trail.marks[j]],[u,v]=coords[trail.marks[j+1]]
   const p=midpoint(j+1)
   if(!p){b.hidden=true;return}
   const [a,c]=screen(p.x,p.z)
   b.hidden=a<0||c<0||a>innerWidth||c>innerHeight||Math.hypot(x-u,y-v)<70||trail.stops[j+1]-trail.stops[j]<2
   if(!b.hidden&&driving){
    b.hidden=trail.marks.some(n=>Math.hypot(a-coords[n][0],c-coords[n][1])<27)
   }
   if(!b.hidden){b.style.left=a+'px';b.style.top=c+'px'}
  })
  line.setAttribute('points',coords.map(p=>p.join()).join(' '))
 }
 function open(car){
  driving=car
  const draft=car?motor:foot
  points=draft.points;insertions=draft.insertions;planner=draft.planner
  setEdit(true)
 }
 button.onclick=()=>open(false)
 if(drive){
  $('drive').hidden=$('drive').disabled=false
  $('drive').onclick=()=>open(true)
 }
 $('walkDone').onclick=()=>setEdit(false)
 // Undo in reverse insertion order. Moving a point preserves its slot.
 $('walkUndo').onclick=()=>{
  if(insertions.length)points.splice(insertions.pop(),1)
  else points.pop()
  refresh()
 }
 $('walkClear').onclick=()=>{points.length=insertions.length=0;refresh()}
 function example(){
  nav.stop()
  insertions.length=0
  if(driving){
   points.splice(0,points.length,...drive.example)
   const span=Math.max(15000,13000*innerWidth/innerHeight)
   Object.assign(view,{x:5800,z:3200+Math.min(span*.13*innerHeight/innerWidth,1900),y:20,a:0,e:1.25,span})
  }else{
   points.splice(0,points.length,...marketWalk)
   Object.assign(view,{x:230,z:-130,y:height(230,-130),a:0,e:1.25,span:Math.max(235,510*innerWidth/innerHeight)})
  }
  history.replaceState(null,'',encodePose(view))
  refresh()
 }
 $('walkExample').onclick=example
 for(const id of ['walkSize','walkPass'])$(id).addEventListener('change',()=>{if(editing)refresh()})
 $('walkStart').onclick=()=>{
  if(!enabled()||pending||!trail.length)return
  if(problem){refresh();return}
  if(driving){
   if(trail.segments)drive.start(trail,$('driveLens').value)
   return
  }
  setEdit(false);tour.start(trail,undefined,points.slice())
 }
 walkCatalog(startCourse)
 button.disabled=false
 const params=new URLSearchParams(location.search)
 const walk=params.get('walk'),course=byCourse(walk)
 if(drive&&params.get('drive')==='edit')open(true)
 else if(walk==='market'){setEdit(true);example()}
 else if(course&&params.get('trip')!=='1')startCourse(course)
 return {tour,get editing(){return editing},draw,add,close:()=>setEdit(false)}
}

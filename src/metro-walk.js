import {floorHeight} from './walk-camera.js'
import {playback} from './walk-playback.js'
import {marketWalk,route} from './walk-route.js'
import {left,right,north,south,encodePose} from './metro-grid.js'

const $=id=>document.getElementById(id)
const metres=m=>m>=1000?(m/1000).toFixed(2)+' km':Math.round(m)+' m'
export function walking({view,pick,project,height,nav,update,scene,stream,enabled}){
 const button=$('walk'),editor=$('routeEditor'),marks=$('walkMarks'),line=$('walkLine')
 const tour=playback({scene,stream,update,nav,edit:()=>setEdit(true)})
 const points=[],markers=[]
 let editing=false,trail=route(points)
 const valid=p=>p&&p.x>=left&&p.x<right&&p.z>=north&&p.z<south
 const apart=(p,i)=>!points[i]||Math.hypot(p.x-points[i][0],p.z-points[i][1])>=1
 function refresh(){
  trail=route(points)
  $('routeStats').textContent=points.length<2?points.length?'다음 지점을 찍으세요':'지도에 출발점을 찍으세요':points.length+'개 지점 · '+metres(trail.length)
  $('walkUndo').disabled=$('walkClear').disabled=!points.length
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
  nav.stop()
  $('cancel').click()
  if(!$('modelPanel').hidden)$('modelClose').click()
  document.body.classList.toggle('editingWalk',open)
  button.setAttribute('aria-pressed',open)
  editor.hidden=marks.hidden=!open
  if(open)refresh()
  else update()
 }
 function add(p){
  if(!valid(p)||!apart(p,points.length-1))return
  points.push([p.x,p.z]);refresh()
 }
 function draw(){
  if(!editing)return
  $('walkStart').disabled=!trail.length||!enabled()
  $('walkNote').textContent=enabled()?'길을 따라 순서대로 클릭 · 번호를 끌어 위치 조정':'표고 모드를 끄고 지형 레이어를 켜세요'

  const floors=stream.floors()
  const coords=points.map(([x,z],i)=>{
   const [u,v]=project(x,floorHeight(floors,x,z)??height(x,z),z)
   const b=markers[i]
   b.style.left=u+'px';b.style.top=v+'px'
   b.hidden=u<0||u>innerWidth||v<0||v>innerHeight
   return [u,v]
  })
  line.setAttribute('points',coords.map(p=>p.join()).join(' '))
 }
 button.onclick=()=>setEdit(!editing)
 $('walkDone').onclick=()=>setEdit(false)
 $('walkUndo').onclick=()=>{points.pop();refresh()}
 $('walkClear').onclick=()=>{points.length=0;refresh()}
 function example(){
  nav.stop()
  points.splice(0,points.length,...marketWalk)
  Object.assign(view,{x:230,z:-130,y:height(230,-130),a:0,e:1.25,span:Math.max(235,510*innerWidth/innerHeight)})
  history.replaceState(null,'',encodePose(view))
  refresh()
 }
 $('walkExample').onclick=example
 $('walkStart').onclick=()=>{
  if(!enabled()||!trail.length)return
  setEdit(false);tour.start(trail)
 }
 button.disabled=false
 if(new URLSearchParams(location.search).get('walk')==='market'){setEdit(true);example()}
 return {tour,get editing(){return editing},draw,add,close:()=>setEdit(false)}
}

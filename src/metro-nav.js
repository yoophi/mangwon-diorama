import {hospitalMatches,hospitalTerms} from './hospital-sites.js'
import {boroughs,boroughAt,boroughLink,boroughPose} from './boroughs.js'
import {civicCategory,civicLabels,civicMatches,civicPoints} from './civic-sites.js'
import {fireMatches,firePoints} from './fire-search.js'
import {streetPose} from './street-facing.js'
import {schoolMatches} from './school-search.js'
import {roseMatch} from './rose-site.js'
import {commercialPlaces,heightSources} from './commercial-sites.js'
import {bikePlaces} from './bike-roads.js'
import {diningPlaces,diningPose,dining} from './river-dining.js'
import {halls} from './campus-sites.js'
import {hallPose,hallHeight} from './borough-sites.js'
import {yeouidoPlaces} from './yeouido-sites.js'
import {campuses,campusCategory,campusMatches,campusPose,duplicateCampus} from './campus-search.js'
import {courseCategory,courseMatches,coursePose} from './course-search.js'
import {courseRow} from './walk-catalog.js'
import {resultNavigation} from './result-nav.js'
import {parkPose} from './park-sites.js'
import {tourPose} from './tour-sites.js'
import {flyovers} from './elevated.js'
import {exitPlaces} from './station-exits.js'
import {locationControl} from './metro-location.js'
import {treePlaces,treePose,treeDetails} from './protected-places.js'
import {stationLabel} from './subway.js'
import {regions} from './regions.js'
import {dataVersion,fit,cx,cz,shift,clamp,minMapElevation,encodePose,readPose,cityOverview,left,north,width,depth} from './metro-grid.js'
import {spacePan} from './space-pan.js'
import {mapKey} from './locations.js'
const $=q=>document.querySelector(q)
export function navigation(view,{update,gpsOverlay,pick,inspectFeature,height,ground,places,treesVisible,showTrees,anchorRotation,showBikes,revealStation}){
 const canvas=$('#scene'),dialog=$('dialog'),field=$('#query'),list=$('#results')
 const results=resultNavigation($,focus,update)
 const polygonsById=new Map(places().filter(q=>q.campus).map(c=>[c.osm,c]))
 // Temporary review bar. Use the same order and framing as the university filter.
 let campusIndex=-1
 function reviewAt({x,z}){
  const index=campuses.findIndex(c=>c.x===x&&c.z===z)
  if(index<0)return
  campusIndex=index
  $('#campusCount').textContent=(index+1)+' / '+campuses.length
  $('#campusName').textContent=campuses[index].name
 }
 function stepCampus(delta){
  const start=campusIndex<0&&delta<0?0:campusIndex
  focus(campuses[(start+delta+campuses.length)%campuses.length])
 }
 $('#campusCount').textContent=campuses.length+'곳'
 $('#campusPrev').onclick=()=>stepCampus(-1)
 $('#campusNext').onclick=()=>stepCampus(1)
 $('#campusReview').hidden=new URLSearchParams(location.search).get('campusReview')!=='1'

 const pan=spacePan(canvas,dialog,{
  tap:()=>$('#play')?.click(),
  change:held=>document.body.classList.toggle('panning',held)
 })
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const historyStack=[],pointers=new Map()
 let walk,treePlace
 const card=$('#treeInfo')
 function showTree(q){
  treePlace=q
  card.hidden=!q
  if(!q)return
  const fields=treeDetails(q)
  card.querySelectorAll('[data-field]').forEach((el,i)=>el.textContent=fields[i])
  $('#treeEnable').hidden=treesVisible()
 }
 $('#treeClose').onclick=()=>{showTree();if(!localView)history.replaceState(null,'',encodePose(view))}
 $('#treeEnable').onclick=showTrees
 let frame,finishFlight,timer,start,lastTap,pinch,selected,activeCampus
 // A GPS-derived centre must never enter a share link or the back stack.
 // Resume URL updates only once a new destination has actually been reached.
 let localView=false
 const gps=locationControl(view,{update,gpsOverlay,ground,reduced,begin(){
  results.clear()
  cancelFlight()
  if(!localView)rememberView()
  localView=true
  showTree();activeCampus=null;selected=null;$('#selection').hidden=true
 }})
 function rememberView(){
  if(historyStack.length>=30)historyStack.shift()
  historyStack.push({...view})
  $('#back').disabled=false
 }
 const overview=()=>({x:cx,y:0,z:cz,a:0,e:.79,span:fit(innerWidth,innerHeight)})
 const changed=()=>{
  if(treePlace&&(view.span>700||Math.hypot(view.x-treePlace.x,view.z-treePlace.z)>view.span*.4))showTree()
  update();clearTimeout(timer)
  if(!localView)timer=setTimeout(()=>history.replaceState(null,'',encodePose(view)),230)
 }
 function cancelFlight(){
  cancelAnimationFrame(frame);clearTimeout(timer);finishFlight=null
 }
 function stop(){
  cancelFlight();gps.stop()
 }
 function fly(goal,remember=true,destination){
  stop()
  reviewAt(goal)
  const from={...view},end={...view,...goal}
  const hash=destination?.hash||encodePose(end)
  showTree(destination)
  if(remember){
   if(!localView){
    rememberView()
    if(!location.hash.startsWith('#tree='))history.replaceState(null,'',encodePose(from))
   }
   history.pushState(null,'',hash)
  }
  $('#back').disabled=!historyStack.length
  const d=end.a-from.a,arc=Math.atan2(Math.sin(d),Math.cos(d))
  const time=performance.now(),ms=remember&&Math.abs(from.span-end.span)<.01?560:780
  // Walking can start before the map arrives. Keep the destination as the
  // return view instead of cancelling the flight halfway across the city.
  finishFlight=()=>{
   cancelAnimationFrame(frame)
   finishFlight=null
   Object.assign(view,end);localView=false
   history.replaceState(null,'',treePlace?.hash||encodePose(view))
   update()
  }
  function tick(now){
   const t=reduced.matches?1:clamp((now-time)/ms,0,1),f=t*t*(3-2*t)
   if(t===1)return finishFlight()
   for(const k of ['x','y','z','e'])view[k]=from[k]+(end[k]-from[k])*f
   view.a=from.a+arc*f
   view.span=from.span*Math.pow(end.span/from.span,f)
   update()
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 let grid=false
 $('#grid').onclick=e=>{
  grid=!grid
  lastTap=null
  e.currentTarget.setAttribute('aria-pressed',grid)
  if(!grid){
   selectGu(null)
   $('#analysis').hidden=true
   // A saved mixed search can still reach a borough via Next or Random.
   if(results.contains(q=>q.rings&&q.code))results.clear()
  }
  if(dialog.open)search()
  update()
 }
 function selectGu(q){
  selected=grid?q:null
  $('#selection').hidden=!selected||!!results.current
  if(!selected)return
  $('#selected').textContent=q.name
  $('#openTile').href=boroughLink(q)
 }
 function focus(q,animate=true){
  if(q.rings&&q.code&&!grid)return
  if(results.current&&results.current!==q)results.clear()
  if(q.rings&&q.code){
   selectGu(q)
   activeCampus=null
   const pose=boroughPose(q,innerWidth,innerHeight)
   if(animate)fly(pose)
   else Object.assign(view,pose)
   return
  }
  if(q.lines)revealStation(q)
  selected=null;$('#selection').hidden=true
  const goal=q.course?coursePose(q.course,innerWidth,innerHeight,height):
   {x:q.x,y:height(q.x,q.z),z:q.z,span:Math.max(2350,2250*innerWidth/innerHeight)}
  if(q.poi||q.kind){
   const rise=({'롯데월드타워':230,'남산서울타워':105,'63빌딩':105})[q.name]||12
   Object.assign(goal,{y:goal.y+rise,e:.68,span:Math.max(520,(rise*2+245)*innerWidth/innerHeight)})
  }
  activeCampus=q.campus?polygonsById.get(q.osm):null
  const hall=q.poi&&halls.find(h=>h.name===q.name)
  if(hall){
   const [a,e,span]={
    gate:[.8,.34,180],ecc:[-.47,.72,370],underwood:[.15,.47,174],
    korea:[.6,.48,210],portico:[.4,.48,212],hall:[-1.25,.56,175]
   }[hall.kind]
   Object.assign(goal,{a,e,span:Math.max(span,span*.6*innerWidth/innerHeight),y:height(q.x,q.z)+(hall.kind==='gate'?21:10)})
  }
  if(q.campus)Object.assign(goal,campusPose(campuses.find(c=>c.osm===q.osm),innerWidth/innerHeight))
  if(q.grade!=null)Object.assign(goal,{a:-.18,e:.85,span:Math.max(300,240*innerWidth/innerHeight)})
  if(q.viaduct)Object.assign(goal,{y:q.y,e:.48,span:Math.max(300,215*innerWidth/innerHeight)})
  if(q.exit){
   const a=q.angle*Math.PI/180
   Object.assign(goal,{a:Math.PI/2-a+.48,e:.76,span:Math.max(42,32*innerWidth/innerHeight),y:goal.y+3})
  }
  if(q.bike){
   showBikes()
   Object.assign(goal,{a:0,e:1.18,span:Math.max(930,620*innerWidth/innerHeight)})
  }
  if(q.residence)Object.assign(goal,{y:q.y+q.h*.46,span:Math.max(255,(q.h+55)*innerWidth/innerHeight*1.4),a:.36,e:.57})
  if(q.dining||q.site?.floating)Object.assign(goal,diningPose(q,innerWidth/innerHeight))
  else if(q.hospital)Object.assign(goal,{a:-.61,e:.7,y:q.y,span:Math.max(q.span*1.36,(q.span*.84+q.site.height)*1.25*innerWidth/innerHeight)})
  else if(q.site?.fire||q.site?.civic)Object.assign(goal,streetPose(q.site,innerWidth/innerHeight))
  else if(q.site?.tour)Object.assign(goal,tourPose(q.site,innerWidth/innerHeight))
  else if(q.site?.hall)Object.assign(goal,hallPose(q.site,innerWidth/innerHeight))
  else if(q.site?.park)Object.assign(goal,parkPose(q.site,innerWidth/innerHeight))
  else if(q.site?.id==='seocho-gallery')Object.assign(goal,{x:q.x+6,z:q.z+19,a:3.76,e:.62,y:q.site.ground+8,span:Math.max(140,95*innerWidth/innerHeight)})
  else if(q.site?.id==='kcc-annex')Object.assign(goal,{a:2.26,e:.57,y:q.site.ground+3,span:Math.max(76,55*innerWidth/innerHeight)})
  else if(q.site?.id==='samseong-167')Object.assign(goal,{a:2.48,e:.75,y:q.site.ground+3,span:Math.max(138,94*innerWidth/innerHeight)})
  else if(q.site?.id==='baekwoo')Object.assign(goal,{a:3.8,e:.84,y:q.site.ground+8,span:Math.max(78,52*innerWidth/innerHeight)})
  else if(q.site?.id==='samjung-hotel')Object.assign(goal,{a:3.69,e:.51,y:q.site.ground+15,span:Math.max(131,89*innerWidth/innerHeight)})
  else if(q.site?.id==='meridien-seoul')Object.assign(goal,{a:3.82,e:.82,y:q.site.ground+2,span:Math.max(232,155*innerWidth/innerHeight)})
  else if(q.site?.id==='lion-factory')Object.assign(goal,{a:2.35,e:.77,y:q.site.ground+4,span:Math.max(94,66*innerWidth/innerHeight)})
  else if(q.site?.id==='leaders-one')Object.assign(goal,{a:-2.1,e:.58,y:q.site.ground+13,span:Math.max(110,77*innerWidth/innerHeight)})
  else if(q.site?.id==='rainbow-seocho')Object.assign(goal,{a:.69,e:.68,y:q.site.ground+10,span:Math.max(98,68*innerWidth/innerHeight)})
  else if(q.site?.id==='sporex-seocho')Object.assign(goal,{a:2.52,e:.61,y:q.site.ground+14,span:Math.max(128,90*innerWidth/innerHeight)})
  else if(q.id==='B000008347'||q.site?.id==='seoun-main')Object.assign(goal,{a:.367,e:.95,y:29,span:Math.max(205,140*innerWidth/innerHeight)})
  else if(q.site){
   const {ground,height,frame:width=q.site.width,id,angle}=q.site
   // Approach gates from their open side and keep the whole tower in frame.
   const bearing={kukkiwon:-.16,seochoA:1,seochoB:1,seochoC:1,jyp:.44,yg:.31,station:1.57,ddp:.89,lotte:1.08,peace:1.96,parc:.35,parc2:.35}
   goal.a=bearing[id]??(-angle*Math.PI/180+.08)
   Object.assign(goal,{y:ground+height*.46,e:id==="kukkiwon"?.48:id==="station"?.86:height>200?.46:.66,span:Math.max(width*1.65,(height+width*.6)*1.55*innerWidth/innerHeight)})
  }
  if(q.site?.structure){
   const s=q.site
   Object.assign(goal,{a:-s.line.at(s.line.length/2)[2],e:.49,span:s.line.length*1.22,y:s.altitude(s.line.length/2)+(s.top||20)*.38})
  }
  const destination=q.tree?q:undefined
  if(q.tree)Object.assign(goal,treePose(q.tree,innerWidth/innerHeight))
  if(animate)fly(goal,true,destination)
  else{showTree(destination);Object.assign(view,goal)}
 }
 function home(){results.clear();activeCampus=null;selected=null;$('#selection').hidden=true;fly(overview())}
 $('#home').onclick=home
 $('#back').onclick=()=>{if(historyStack.length){results.clear();fly(historyStack.pop(),false)}}
 function align(angles){
  if(localView||gps.active){cancelFlight();Object.assign(view,angles);changed();return}
  anchorRotation()
  fly(angles)
 }
 $('#top').onclick=()=>align({e:1.5707})
 $('#north').onclick=()=>align({a:0})
 $('#fit').onclick=()=>{if(!grid)return;const q=selected||boroughAt(view.x,view.z);if(q)focus(q);else home()}
 function zoom(f,x=innerWidth/2,y=innerHeight/2){
  cancelFlight();gps.zoom()
  const span=clamp(view.span*f,55,Math.max(view.span,58000,fit(innerWidth,innerHeight,view.a,view.e)*1.25))
  if(gps.active)view.span=span
  else Object.assign(view,shift(view,x-innerWidth/2,y-innerHeight/2,(view.span-span)/innerWidth),{span})
  changed()
 }
 $('#plus').onclick=()=>zoom(.68)
 $('#minus').onclick=()=>zoom(1/.68)
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-190,190)*.002),e.clientX,e.clientY)}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId))
 function center(x,y){
  const point=pick(x,y)
  if(!point||point.x<left||point.x>left+width||point.z<north||point.z>north+depth)return
  selected=null;$('#selection').hidden=true
  results.clear()
  fly({x:point.x,y:point.y,z:point.z})
 }
 function select(x,y){
  activeCampus=null
  if(walk?.editing){walk.add(x,y);return}
  if(treePlace)$('#treeClose').click()
  if(inspectFeature(x,y)||!grid){
   selected=null;$('#selection').hidden=true;update();return
  }
  const point=pick(x,y)
  if(!point){selected=null;$('#selection').hidden=true;update();return}
  selectGu(boroughAt(point.x,point.z))
  update()
 }
 $('#go').onclick=()=>{if(selected)focus(selected)}
 $('#cancel').onclick=()=>{if(treePlace)$('#treeClose').click();activeCampus=null;selected=null;$('#selection').hidden=true;update()}
 canvas.ondblclick=e=>{if(!walk?.editing&&!start?.moved&&!start?.pan&&!pan()&&!e.sourceCapabilities?.firesTouchEvents)center(e.clientX,e.clientY)}
 const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  cancelFlight();canvas.focus();canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===1)start={x:e.clientX,y:e.clientY,pan:pan()||e.button!==0||e.shiftKey,moved:false,
   dismiss:!$('#mapMenu').hidden||!$('#timeline').hidden||!$('#modelPanel').hidden}
  else{pinch=distance();start.moved=true;start.rotating=false}
 }
 // A secondary drag may start over a place label. Keep ordinary label clicks intact.
 $('#labels').onpointerdown=e=>{if(e.button===2)canvas.onpointerdown(e)}
 $('#labels').oncontextmenu=e=>e.preventDefault()
 canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev)return
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y
  if(!start.moved&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<4)return
  start.moved=true;prev.x=e.clientX;prev.y=e.clientY
  if(pointers.size===2){
   const [a,b]=pointers.values(),d=Math.max(2,distance())
   zoom(pinch/d,(a.x+b.x)/2,(a.y+b.y)/2);pinch=d
   if(!gps.active)Object.assign(view,shift(view,-dx/2,-dy/2,view.span/innerWidth))
  }else if(start.pan){
   gps.stop()
   Object.assign(view,shift(view,-dx,-dy,view.span/innerWidth))
  }else{
   // Hold this pivot until release, even if finer terrain loads mid-drag.
   if(!start.rotating&&!gps.active){anchorRotation();start.rotating=true}
   view.a-=dx*.006;view.e=clamp(view.e+dy*.005,minMapElevation,1.5707)
  }
  changed()
 }
 canvas.onpointercancel=e=>pointers.delete(e.pointerId)
 canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(!start||start.moved||start.pan||start.dismiss)return
  const x=e.clientX,y=e.clientY,time=performance.now()
  if(!walk?.editing&&e.pointerType==='touch'){
   if(lastTap&&time-lastTap.time<360&&Math.hypot(x-lastTap.x,y-lastTap.y)<25){
    lastTap=null;center(x,y);return
   }
   lastTap={x,y,time}
  }
  select(x,y)
 }
 let residences,loadingResidences=false
 function loadResidences(){
  if(residences||loadingResidences)return
  loadingResidences=true
  fetch('metro-data/residences.json'+dataVersion).then(r=>{
   if(!r.ok)throw Error(String(r.status))
   return r.json()
  }).then(rows=>{
   residences=rows.map(([name,x,z,y,h,f,id,region,source])=>({
    name,x,z,y,id,h,poi:true,residence:true,alias:'아파트 공동주택 고층주택 15층이상주거 '+f+'층 '+region,
    region:region+' · '+f+'층 · '+heightSources[source]+' '+h+' m'
   }))
   if(dialog.open&&!category&&field.value.trim())search()
  }).catch(()=>{loadingResidences=false})
 }
 let category='',fireFilter='all',patrolFilter=''
 const civicButtons=document.querySelectorAll('[data-civic]')
 const patrolTabs=$('#patrolTabs')
 for(const tab of patrolTabs.querySelectorAll('button'))tab.onclick=()=>{
  if(!category){category='patrol';field.value=''}
  patrolFilter=tab.dataset.patrol
  search()
 }
 const fireTabs=$('#fireTabs')
 for(const tab of fireTabs.querySelectorAll('button'))tab.onclick=()=>{
  if(!category){category='fire';field.value=''}
  fireFilter=tab.dataset.fire
  search()
 }
 const allHint=field.placeholder
 function search(){
  const query=field.value.trim()
  const campusOnly=category==='campuses'||!category&&campusCategory(query)
  const coursesOnly=category==='walks'||!category&&courseCategory(query)
  const text=query.replace(/\s/g,'').toLowerCase()
  const commercialOnly=category==='commercial'||!category&&['고층상업','고층상업건물','상업건물','15층이상','서울고층'].includes(text)
  const schoolsOnly=category==='schools'||!category&&['초등학교','중학교','고등학교','초중고','초·중·고'].includes(text)
  $('#findSchools').setAttribute('aria-pressed',String(schoolsOnly))
  const civic=category?(Object.hasOwn(civicLabels,category)?category:''):civicCategory(text)
  for(const btn of civicButtons)btn.setAttribute('aria-pressed',String(btn.dataset.civic===civic))
  patrolTabs.hidden=civic!=='patrol'
  const hospitalOnly=category==='hospitals'||!category&&hospitalTerms.includes(text)
  $('#findHospitals').setAttribute('aria-pressed',String(hospitalOnly))
  const fireOnly=category==='fire'||!category&&['소방서','소방관서','119','119안전센터','안전센터'].includes(text)
  $('#findFire').setAttribute('aria-pressed',String(fireOnly))
  fireTabs.hidden=!fireOnly
  if(!fireOnly)fireFilter='all'
  const term=hospitalOnly||civic||fireOnly||schoolsOnly||campusOnly||coursesOnly||commercialOnly?'':text
  $('#findCommercial').setAttribute('aria-pressed',String(commercialOnly))
  list.replaceChildren()
  list.scrollTop=0
  $('#findCampuses').setAttribute('aria-pressed',String(campusOnly))
  $('#findCourses').setAttribute('aria-pressed',String(coursesOnly))
  $('#analysis').hidden=!grid||hospitalOnly||!!civic||fireOnly||schoolsOnly||campusOnly||coursesOnly||commercialOnly
  field.placeholder=hospitalOnly?'병원명, 별칭, 구 또는 주소 검색':civic?'기관명, 시·구 또는 도로명 주소 검색':category==='fire'?'소방서·센터명, 시·구 또는 주소 검색':category==='schools'?'학교명, 학교급 또는 시·구 검색':category==='commercial'?'건물명, 주소 또는 자치구 검색':category==='walks'?'코스명, 자치구, 테마 또는 출발·도착지 검색':
   category==='campuses'?'학교명, 약칭, 캠퍼스 또는 자치구 검색':allHint
  list.classList.toggle('campusList',campusOnly||schoolsOnly)
  const districts=grid?boroughs:[]
  const byDistrict=term==='구별명소'||(!grid&&!text&&!category),guOnly=['자치구','자치구25'].includes(term)
  const yeouidoOnly=term==='여의도고층'
  const bikesOnly=['자전거','자전거길','자전거도로','서울자전거길','서울자전거도로','한강자전거길','한강자전거도로'].includes(term)
  $('#findBikes').setAttribute('aria-pressed',String(bikesOnly))
  const diningOnly=['선상','선상식당·카페','선상식당카페','선상식당','선상카페','선상레스토랑','한강카페','한강식당','한강선상카페'].includes(term)
  $('#findDining').setAttribute('aria-pressed',String(diningOnly))
  const hallsOnly=['구청','구청사','구청25','자치구청사'].includes(term)
  $('#findHalls').setAttribute('aria-pressed',String(hallsOnly))
  const parksOnly=['공원·광장','공원시설','공원광장'].includes(term)
  $('#findParks').setAttribute('aria-pressed',String(parksOnly))
  const tourOnly=['건축투어100','건축투어','서울가상투어','투어100'].includes(term)
  $('#findPlaces h2').textContent=coursesOnly?'서울 추천 산책':campusOnly?'서울 소재 대학교':bikesOnly?'서울 주요 자전거길':diningOnly?'한강 선상 식당·카페 '+dining.length+'곳':hallsOnly?'서울 구청 25곳':parksOnly?'공원과 광장 시설':tourOnly?'서울 건축 투어':yeouidoOnly?'여의도 고층 건물':byDistrict?'구별 명소':grid?'서울 25개 자치구':'서울 장소 검색'
  $('#findTour').setAttribute('aria-pressed',String(tourOnly))
  list.classList.toggle('tourList',hospitalOnly||!!civic||fireOnly||commercialOnly||tourOnly||yeouidoOnly||parksOnly||hallsOnly||diningOnly)
  list.classList.toggle('districts',byDistrict)
  $('#findDistricts').setAttribute('aria-pressed',String(term==='구별명소'))
  const sitesOnly=term==='랜드마크',palaces=term==='고궁'||term==='5대궁'
  $('#findPalaces').setAttribute('aria-pressed',String(palaces))
  $('#findSites').setAttribute('aria-pressed',String(sitesOnly))
  const treesOnly=term==='보호수'
  $('#findTrees').setAttribute('aria-pressed',String(treesOnly))
  let items=districts
  const count=$('#campusSummary')
  count.hidden=!hospitalOnly&&!civic&&!fireOnly&&!campusOnly&&!schoolsOnly
  const summary=$('#courseSummary')
  summary.hidden=!coursesOnly
  $('#courseSource').hidden=!coursesOnly
  if(hospitalOnly){
   items=hospitalMatches(places(),text)
   $('#findPlaces h2').textContent='서울 주요 대형 병원'
   count.textContent='병원 '+items.length+'곳'
  }
  else if(civic){
   const typedFilter=['지구대','파출소'].includes(text)?text:''
   const filter=civic==='patrol'?(category?patrolFilter:typedFilter):''
   for(const tab of patrolTabs.querySelectorAll('button'))tab.setAttribute('aria-pressed',String(tab.dataset.patrol===filter))
   items=civicMatches(places(),civic,category?query:'',filter)
   $('#findPlaces h2').textContent=civic==='office'?'주민센터·행정복지센터':civicLabels[civic]
   count.textContent=(filter||civicLabels[civic])+' '+items.length+'곳'
  }
  else if(fireOnly){
   const filter=category?fireFilter:text.endsWith('센터')?'center':'all'
   for(const tab of fireTabs.querySelectorAll('button'))tab.setAttribute('aria-pressed',String(tab.dataset.fire===filter))
   items=fireMatches(places(),category?query:'',filter)
   $('#findPlaces h2').textContent='소방서와 119안전센터'
   const hq=items.filter(q=>q.site?.hq).length
   count.textContent=filter==='hq'?'소방서 본서 '+hq+'곳':filter==='center'?'119안전센터 '+items.length+'곳 · 본서 내 센터 포함':
    '청사 위치 '+items.length+'곳 · 본서 '+hq+'곳 포함'
  }
  else if(schoolsOnly){
   items=schoolMatches(text.replaceAll('·','')==='초중고'?'':query)
   $('#findPlaces h2').textContent='지도 내 초·중·고등학교'
   const counts=[0,0,0]
   for(const q of items)counts[q.grade]++
   count.textContent=items.length.toLocaleString('ko-KR')+'개교 · 초 '+counts[0]+' · 중 '+counts[1]+' · 고 '+counts[2]
  }
  else if(coursesOnly){
   items=courseMatches(query)
   summary.textContent=items.length+'개 코스 · 사람 1배속 기준 · 선택하면 지도에 경로가 표시됩니다.'
  }
  else if(campusOnly){
   items=campusMatches(query)
   count.textContent=new Set(items.map(c=>c.school)).size+'개교 · 캠퍼스 '+items.length+'곳'
  }
  else if(commercialOnly){
   items=commercialPlaces(places()).filter(q=>category!=='commercial'||
    (q.name+q.highrise.address+(q.alias||'')).replace(/\s/g,'').toLowerCase().includes(text))
   $('#findPlaces h2').textContent='15층 이상 상업·업무 '+items.length+'곳'
  }
  else if(byDistrict)items=places().filter(q=>q.site?.district).sort((a,b)=>a.site.district.localeCompare(b.site.district,'ko'))
  else if(yeouidoOnly)items=yeouidoPlaces(places())
  else if(bikesOnly)items=term.startsWith('한강')?bikePlaces.filter(q=>q.name.startsWith('한강 ')):bikePlaces
  else if(diningOnly)items=diningPlaces(places())
  else if(hallsOnly)items=places().filter(q=>q.site?.hall).sort((a,b)=>a.name.localeCompare(b.name,'ko'))
  else if(parksOnly)items=places().filter(q=>q.site?.park)
  else if(tourOnly)items=places().filter(q=>q.site?.tour)
  else if(palaces)items=places().filter(q=>q.site?.royal&&q.alias.includes('고궁'))
  else if(sitesOnly)items=places().filter(q=>q.site&&!q.site.civic&&!q.site.commercial&&!q.site.large)
  else if(treesOnly)items=treePlaces
  else if(guOnly)items=districts
  else if(term){
   const walks=courseMatches(query)
   const named=walks.filter(q=>q.name.replace(/\s/g,'').includes(term))
   loadResidences()
   const all=places()
   const visits=diningPlaces(all).filter(q=>(q.name+q.alias).replace(/\s/g,'').toLowerCase().includes(term))
   // Preserve an exact landmark search, including the full three-island view.
   const hosts=new Set(visits.filter(q=>q.site.name.replace(/\s/g,'').toLowerCase()!==term||q.name===q.site.name).map(q=>q.site))
   const schools=schoolMatches(query)
   const listedSchools=new Set(schools.map(q=>q.id))
   items=[...districts,...campusMatches(query),...schools,...named,...regions,...bikePlaces,...firePoints,...civicPoints,...visits,...all.filter(q=>!duplicateCampus(q)&&!hosts.has(q.site)&&!listedSchools.has(q.site?.schoolId)),...walks.filter(q=>!named.includes(q)),...treePlaces,...flyovers,...(residences||[])]
   if(term.endsWith('병원')||term.endsWith('의료원')){
    // Keep the station available after the institution (e.g. 보라매병원역).
    items.sort((a,b)=>Number(!!b.hospital)-Number(!!a.hospital))
   }
   if(term.endsWith('경찰서')){
    const exact=items.findIndex(q=>(q.civic||q.site?.civic)==='police'&&q.name.endsWith(term))
    if(exact>0)items.unshift(...items.splice(exact,1))
   }
   if(term.endsWith('소방서')){
    const exact=items.findIndex(q=>q.site?.hq&&q.name.startsWith(term))
    if(exact>0)items.unshift(...items.splice(exact,1))
   }
   if(term.endsWith('구청')){
    // Retain nearby station matches, but present an exact office name first.
    const office=items.findIndex(q=>q.site?.hall&&q.name.split(' ')[0]===term)
    if(office>0)items.unshift(...items.splice(office,1))
   }
   if(/출구|출입구|번/.test(term))items=items.concat(exitPlaces)
  }
  const matches=[]
  function append(q,index){
   const b=q.course?courseRow(q.course,true):document.createElement('button')
   b.onclick=()=>{
    if(q.rings&&q.code){dialog.close();focus(q);return}
    results.start(matches,index,reveal)
   }
   list.append(b)
   if(q.course)return
   if(q.lines)stationLabel(b,q)
   else if(q.campus||q.grade!=null){
    b.className='campusResult'
    b.setAttribute('aria-label',q.name)
    b.setAttribute('aria-description',q.gu)
    const name=document.createElement('strong'),district=document.createElement('small')
    name.textContent=q.name
    district.textContent=q.gu
    b.append(name,district)
   }
   else if(q.tree){
    b.className='treeResult'
    const title=document.createElement('strong'),note=document.createElement('small')
    title.textContent=q.title
    note.textContent=q.tree.age+'년 · '+q.status
    b.append(title,note)
   }
   else if(q.hospital||civic||fireOnly){
    b.className='site'
    const meta=document.createElement('small'),address=document.createElement('span')
    meta.textContent=q.detail
    address.textContent=q.address
    b.append(meta,q.name,address)
   }
   else if(q.site||q.highrise){
    b.className='site'
    b.textContent=q.name
    if(q.site?.park==='roses'&&!parksOnly){
     const match=roseMatch(term)
     if(match)b.textContent+=' · '+match
    }
    if(tourOnly||yeouidoOnly||parksOnly||hallsOnly||diningOnly||q.highrise||q.site?.commercial||q.site?.large){
     const data=q.dining||q.highrise||q.site
     if(parksOnly&&q.name.startsWith(data.area+' '))b.textContent=q.name.slice(data.area.length+1)
     const meta=document.createElement('small')
     meta.textContent=data.large?data.area.toLocaleString('ko-KR')+' ㎡ · '+data.height+' m':diningOnly?data.area:hallsOnly?data.address:parksOnly?data.area:((q.highrise||data.commercial)?data.floors+'층':data.area)+' · '+data.height+' m'
     b.setAttribute('aria-label',b.textContent+' · '+meta.textContent)
     const feature=document.createElement('span')
     feature.textContent=data.large?data.address+' · '+heightSources[data.source]:diningOnly?data.feature+' · '+data.address:hallsOnly?data.feature+' · '+hallHeight(data):(q.highrise||data.commercial)?data.address+' · '+heightSources[data.source]:data.feature
     b.setAttribute('aria-description',feature.textContent)
     b.prepend(meta)
     b.append(feature)
    }
    if(byDistrict){
     const district=document.createElement('b')
     district.textContent=q.site.district
     b.prepend(district)
    }
   }
   else b.textContent=q.poi?q.name+' · '+q.region:q.name
  }
  for(const q of items){
   const searchText=(q.name+(q.id||'')+(q.alias||'')+(q.lines?q.region:'')).replace(/\s/g,'').toLowerCase()
   if(!guOnly&&q.grade==null&&!bikesOnly&&!q.course&&!q.campus&&!yeouidoOnly&&!tourOnly&&!treesOnly&&!byDistrict&&!sitesOnly&&!parksOnly&&!hallsOnly&&!diningOnly&&!palaces&&!searchText.includes(term))continue
   matches.push(q)
  }
  // Keep the complete navigation sequence but mount only one page at a time.
  let mounted=0
  function reveal(index){
   while(index>=mounted&&mounted<matches.length)page(mounted)
  }
  function page(start){
   list.querySelector('.showMore')?.remove()
   const end=matches.length>250?Math.min(start+80,matches.length):matches.length
   for(let i=start;i<end;i++)append(matches[i],i)
   mounted=end
   if(end<matches.length){
    const more=document.createElement('button')
    more.className='showMore'
    more.textContent='더 보기 · '+end+' / '+matches.length
    more.onclick=()=>{page(end);list.children[end].focus()}
    list.append(more)
   }
  }
  page(0)
  if(!list.childElementCount)list.textContent=guOnly&&!grid?'지도 메뉴에서 ‘자치구 경계’를 켜면 구를 선택할 수 있습니다.':'일치하는 장소가 없습니다.'
 }
 function openSearch(filter=''){
  category=filter;fireFilter='all';patrolFilter=''
  field.value=''
  search()
  dialog.showModal()
  field.focus()
 }
 $('#search').onclick=()=>results.current?results.resume():openSearch()
 for(const btn of civicButtons)btn.onclick=()=>{
  category=btn.getAttribute('aria-pressed')==='true'?'':btn.dataset.civic
  patrolFilter='';field.value='';search();field.focus()
 }
 for(const [id,filter] of [['#findHospitals','hospitals'],['#findFire','fire'],['#findCommercial','commercial'],['#findCampuses','campuses'],['#findSchools','schools'],['#findCourses','walks']])$(id).onclick=()=>{
  category=$(id).getAttribute('aria-pressed')==='true'?'':filter;fireFilter='all'
  field.value='';search();field.focus()
 }
 for(const [id,term] of [['#findDistricts','구별 명소'],['#findTour','건축 투어 100'],['#findSites','랜드마크'],['#findPalaces','고궁'],['#findHalls','구청'],['#findDining','선상 식당·카페'],['#findParks','공원·광장'],['#findBikes','자전거길'],['#findTrees','보호수']])$(id).onclick=()=>{
  category=''
  field.value=$(id).getAttribute('aria-pressed')==='true'?'':term
  search()
 }
 field.oninput=search
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('button')?.click()}}
 $('#close').onclick=()=>dialog.close()
 window.addEventListener('keydown',e=>{
  if(dialog.open||!mapKey(e)||(!grid&&e.key==='0'))return
  if(walk?.editing&&e.key==='Escape'){walk.close();return}
  if(e.key==='Escape'&&results.current&&!selected&&!treePlace){$('#endResults').click();e.preventDefault();return}
  const actions={Home:home,'0':()=>$('#fit').click(),'+':()=>zoom(.68),'=':()=>zoom(.68),'-':()=>zoom(1/.68),Escape:()=>$('#cancel').click(),'/':()=>$('#search').click()}
  if(Object.hasOwn(actions,e.key))actions[e.key]()
  else if(e.key.startsWith('Arrow')){
   stop()
   Object.assign(view,shift(view,({ArrowLeft:-30,ArrowRight:30})[e.key]||0,({ArrowUp:-30,ArrowDown:30})[e.key]||0,view.span/innerWidth))
   changed()
  }else return
  e.preventDefault()
 })
 function restore(){
  results.clear()
  stop();localView=false;selected=null;$('#selection').hidden=true
  if(['#police','#patrol','#office','#fire','#campuses','#walks','#commercial'].includes(location.hash))openSearch(location.hash.slice(1))
  const tree=treePlaces.find(p=>p.hash===location.hash)
  if(tree){focus(tree,false);update();return}
  showTree()
  const city=cityOverview(location.hash,innerWidth,innerHeight)
  if(city){
   Object.assign(view,city)
   activeCampus=null
   update()
   return city
  }
  const q=boroughs.find(r=>r.id===location.hash.slice(1))||regions.find(r=>r.id===location.hash.slice(1))
  // A diorama return link can position the camera without selecting the area.
  if(q?.rings&&!grid)Object.assign(view,boroughPose(q,innerWidth,innerHeight))
  else if(q)focus(q,false)
  else Object.assign(view,readPose(location.hash)||overview())
  activeCampus=polygonsById.get(campuses.find(c=>c.x===view.x&&c.z===view.z)?.osm)
  reviewAt(view)
  changed()
 }
 window.addEventListener('resize',()=>{
  const course=results.current?.course
  if(!course||walk?.editing)return
  finishFlight?.()
  Object.assign(view,coursePose(course,innerWidth,innerHeight,height))
  changed()
 })
 window.addEventListener('popstate',restore)
 // An explicit return from a diorama takes priority over auto-follow.
 const returningFromDistrict=restore()
 if(!returningFromDistrict)gps.restore()
 const mini=$('#mini')
 mini.onclick=e=>{
  results.clear()
  const r=mini.getBoundingClientRect()
  const x=left+width*(e.clientX-r.left)/r.width,z=north+depth*(e.clientY-r.top)/r.height
  fly({x,z,y:height(x,z)})
 }
 function sync(){
  gps.draw()
  if(treePlace)$('#treeEnable').hidden=treesVisible()
  const q=boroughAt(view.x,view.z)
  const whole=view.span>=30000
  const campus=!whole&&campuses.find(c=>c.x===view.x&&c.z===view.z)
  $('#areaName').textContent=whole?'서울':campus?.name||q?.name||'서울 외곽'
  $('#fit').hidden=$('#focus').hidden=$('#table').hidden=!grid
  const region=selected||(!whole&&q)
  $('#focus').href=$('#openGu').href=boroughLink(region)
  $('#focus').textContent=region?region.name+' 디오라마 ↗':'구 디오라마 ↗'
  $('#table').href='./seoul.html'+(region?'#'+region.code:'')
  $('#analysis strong').textContent=region?.name||'서울'
  $('#openGu').hidden=!grid||!region
  mini.hidden=whole
  if(whole||!$('#mapHelp').open||$('#mapMenu').hidden)return
  const ctx=mini.getContext('2d')
  ctx.clearRect(0,0,mini.width,mini.height);ctx.beginPath()
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const p=shift(view,u*innerWidth/2,v*innerHeight/2,view.span/innerWidth)
   ctx.lineTo((p.x-left)*mini.width/width,(p.z-north)*mini.height/depth)
  }
  ctx.closePath();ctx.fillStyle='#fff8';ctx.fill();ctx.strokeStyle='#783448';ctx.lineWidth=4;ctx.stroke()
  ctx.beginPath();ctx.arc((view.x-left)*mini.width/width,(view.z-north)*mini.height/depth,5,0,Math.PI*2);ctx.fillStyle='#783448';ctx.fill()
 }
 return {focus,sync,stop,get grid(){return grid},refreshPlaces(){if(dialog.open)search()},settle:()=>finishFlight?.(),follow:gps.step,attachWalk(w){walk=w},get hospital(){return results.current?.hospital},get course(){return results.current?.course},get selected(){return selected},get campus(){return activeCampus}}
}

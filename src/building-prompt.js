import {findRoads,nearbyTiles,roadIssues,roadPrompt} from './road-prompt.js'
import {prepareApartments} from './apartment-models.js'
import {prepareCampusBuildings} from './campuses.js'
import {encodePose,dataVersion} from './metro-grid.js'
import {sites} from './landmark-sites.js'
import {heightText} from './heights.js'
import {buildingLayer,layerNames} from './model-layers.js'

export function promptText(target,custom,request){
 const {tile,id,refs,name,info,x,z,pose,lod}=target
 const objective=request.trim()
 if(!custom&&!objective)return ''
 const lines=[
  '서울 가상 투어(seoul-tour)에서 아래 건물을 개선해 주세요.',
  '대상 '+name+(id?' ('+id+')':''),
  '구역 '+tile+' · 월드 좌표 x '+x.toFixed(2)+' m, z '+z.toFixed(2)+' m',
  '선택 화면 LOD '+lod+' · https://yoophi.github.io/seoul-tour/'+pose,
  ...refs.map(([region,rows])=>'원본 '+(region==='c'?'public/map.json':'public/tiles/'+region+'.json')+
   ' · '+rows.map(i=>'buildings['+i+']').join(', ')),
  info,
  id?'기존 전용 모형의 ID와 연결된 원본 행을 확인하고 같은 위치에 두 번 생성하지 마세요.':'원본 윤곽과 주변 도로, 인접 건물을 대조해서 대상을 확인하세요.',
  ''
 ]
 if(custom)lines.push('seoul-building-polygons 스킬을 사용해 '+(id?'기존 전용 모형을 개선':'커스텀 폴리곤으로 교체')+
  '해 주세요. 공개 자료로 높이·외곽선·입면을 확인하고 추정값을 구분해 기록하세요.')
 if(objective)lines.push('요청 사항\n'+objective)
 lines.push('기존 원본 행 순서와 레이어를 유지하고 서울 전역 및 구역 지도에서 확대 단계별 중복과 지면 정합, 주야간 화면을 확인하세요. 빌드와 테스트 결과를 보고해 주세요.')
 return lines.join('\n')
}

export function tileTarget(q,i,data){
 // A row hit from an older chunk must resolve like a hit on its replacement.
 const owner=sites.find(s=>(s.localSite||s.jamsil)&&s.rows[q.id]?.includes(i))
 if(owner)return siteTarget(owner)
 const originalCount=data.buildings.length
 prepareCampusBuildings(q,data)
 prepareApartments(data)
 const target=rowTarget(q,i,data.buildings[i])
 // ECC is appended for rendering and has no row in the municipal source.
 if(i>=originalCount||data.buildings[i][6]?.added)target.refs=[]
 return target
}

export function rowTarget(q,i,row){
 if(!row?.[0]?.length)throw Error('원본 건물 행을 찾지 못했습니다.')
 const [p,,,,use,name]=row
 const x=q.x+p.reduce((v,a)=>v+a[0],0)/p.length,z=q.z+p.reduce((v,a)=>v+a[1],0)/p.length
 const id=row[7]?.id||row[6]?.id
 return {tile:q.id,id,refs:[[q.id,[i]]],name:name||use||'일반 건물',x,z,
  info:[row[6]?.school!=null?'scripts/school-sites.json · src/school-models.js':row[7]?'scripts/apartments.tsv · src/apartment-models.js':id?'src/campus-sites.js · src/campus-models.js':'',use,layerNames[buildingLayer(row)],heightText(row)].filter(Boolean).join(' · ')}
}
function siteTarget(s){
 const {tile,id,name,x,z,rows,height,layer}=s
 const source=s.jamsil==='annex'?'scripts/jamsil.py · src/jamsil-halls.js':
  s.id==='tour-jamsilmain'?'src/tour-sites.js · src/jamsil-stadium.js':
  s.profile==='stands'?'scripts/large-buildings.tsv · src/jamsil-ballpark.js':
  s.jamsil&&s.large?'scripts/large-buildings.tsv · src/jamsil-halls.js':
  s.hospital?'scripts/hospitals.tsv · src/hospital-models.js · '+s.floors+'층 · '+(s.source==='estimate'?'높이 추정':'대장 높이'):
  s.large?'scripts/large-buildings.tsv · '+(s.profile==='station'?'src/yeongdeungpo.js':'src/large-models.js'):
  s.civic?'scripts/civic.tsv · src/civic-models.js':s.fire?'scripts/fire-stations.tsv · src/fire-models.js':s.dangin?'scripts/dangin.py · src/dangin-models.js':s.parish?'scripts/parishes.tsv · src/parish-models.js':s.localSite?'scripts/local-sites.tsv · src/local-models.js':s.yeoksam?'scripts/yeoksam.py · src/yeoksam.js':s.commercial?'scripts/commercial.tsv · src/commercial-models.js · '+s.floors+'층 · '+({register:'대장',osm:'OSM',estimate:'추정'})[s.source]:s.id==='seocho-gallery'?'scripts/seocho_gallery.py · src/seocho-gallery.js · 앞마당과 전시관 · 높이 추정':s.id==='kcc-annex'?'scripts/kcc_annex.py · src/kcc-annex.js · 대장 2층 · 대장 높이':s.id==='samseong-167'?'scripts/samseong_167.py · src/samseong-167.js · 가설시설 · 높이 추정':s.id==='baekwoo'?'scripts/baekwoo.py · src/baekwoo.js · 대장 5층 · 높이 추정':s.id==='samjung-hotel'?'scripts/samjung_hotel.py · src/samjung-hotel.js · 대장 11층 · 대장 높이':s.id==='meridien-seoul'?'scripts/meridien_seoul.py · src/meridien-seoul.js · 철거 부지 · 가림막 높이 추정':s.id==='lion-factory'?'scripts/lion_factory.py · src/lion-factory.js · 대장 2층 · 높이 추정':s.id==='leaders-one'?'scripts/leaders_one.py · src/leaders-one.js · 대장 5층 · 대장 높이':s.id==='rainbow-seocho'?'scripts/rainbow.py · src/rainbow.js · 대장 6층 · 높이 추정':s.id==='sporex-seocho'?'scripts/sporex.py · src/sporex.js · 대장 5층 · 높이 추정':s.id==='seoun-main'?'scripts/seoun.py · src/seoun.js · 본관 대장 4층':s.id==='garden-suite'?'scripts/garden_suite.py · src/garden-suite.js · 대장 23층 2개 동과 4층 중앙동':s.id==='kukkiwon'?'src/kukkiwon.js · 높이 추정':s.floating?'src/river-dining.js · src/dining-models.js':s.hall?'scripts/borough-halls.tsv · src/borough-models.js':'src/landmark-sites.js'
 return {tile,id,name,x,z,refs:Object.entries(rows),info:source+' · '+layerNames[layer]+' · 모형 높이 '+height+' m'+(s.localSite&&s.source==='estimate'?' 추정':'')}
}

// Raycast the currently displayed geometry, including the repacked index
// after layer changes. A foreground terrain triangle blocks a hidden facade.
export function buildingHit(ray,units,models){
 const owners=new Map(),targets=[]
 for(const u of units){
  if(u.floor?.visible)targets.push(u.floor)
  if(u.building?.visible){targets.push(u.building);owners.set(u.building,u)}
 }
 for(const mesh of models)if(mesh.visible)targets.push(mesh)
 const hit=ray.intersectObjects(targets,false)[0]
 if(!hit)return
 const u=owners.get(hit.object)
 if(u){
  const i=u.rowFor(hit)
  if(Number.isInteger(i)&&i>=0)return {q:u.region,i,point:hit.point}
 }else{
  const s=sites.find(s=>s.id===hit.object.parent?.name)
  if(s)return {site:s,point:hit.point}
 }
}

export function promptPanel($){
 const panel=$('#debugPanel'),form=$('#buildingPrompt'),hint=$('#pickHint'),pin=$('#buildingPin')
 const custom=$('#promptCustom'),request=$('#promptRequest'),copy=$('#promptCopy'),text=$('#promptText'),status=$('#promptStatus')
 const buildings=$('#inspectBuildings'),roads=$('#inspectRoads'),choice=$('#roadChoice'),issue=$('#roadIssue')
 const originalHint=hint.textContent,placeholder=request.placeholder
 for(const kind of roadIssues)issue.add(new Option(kind,kind))
 let target,point,serial=0,controller,roadMode=false
 function refresh(){
  status.textContent=''
  if(roadMode&&target){
   target.road=target.candidates[choice.value]
   $('#promptInfo').textContent=target.road?.details||'도로 원본을 지정하지 않고 클릭한 위치로 제보합니다.'
   text.value=roadPrompt(target,issue.value,request.value)
  }else text.value=target?promptText(target,custom.checked,request.value):''
  copy.disabled=!text.value
 }
 function clear(){
  serial++;controller?.abort()
  target=point=null;form.hidden=pin.hidden=true
  hint.textContent=roadMode?'오류가 보이는 도로나 누락된 위치를 클릭하세요.':originalHint
  $('#promptPreview').open=false
  choice.replaceChildren();issue.selectedIndex=0
  request.value='';custom.checked=true;refresh()
 }
 function mode(road){
  if(roadMode===road)return
  roadMode=road
  roads.setAttribute('aria-pressed',road)
  buildings.setAttribute('aria-pressed',!road)
  $('#roadFields').hidden=!road
  custom.parentElement.hidden=road
  request.placeholder=road?'예) 교차로에서 차도가 끊기고 차량이 공중에 떠요.':placeholder
  request.setAttribute('aria-label',road?'도로 오류 설명':'건물 작업 지시사항')
  clear()
 }
 roads.onclick=()=>mode(true)
 buildings.onclick=()=>mode(false)
 choice.onchange=issue.onchange=custom.onchange=request.oninput=refresh
 $('#promptClose').onclick=clear
 $('#debugSwitch').addEventListener('click',()=>{if(panel.hidden){if(roadMode)mode(false);else clear()}})
 copy.onclick=async()=>{
  const value=text.value
  if(!value)return
  try{
   await navigator.clipboard.writeText(value)
   if(value===text.value)status.textContent='클립보드에 복사했습니다.'
  }catch{
   if(value!==text.value)return
   $('#promptPreview').open=true;text.focus();text.select()
   status.textContent='복사가 차단됐습니다. 선택한 내용을 직접 복사하세요.'
  }
 }
 function pickRoad(hit,view,lod,project){
  const p=hit?.point
  if(!p||!nearbyTiles(p).length){
   clear()
   hint.textContent='지도 안의 도로 또는 누락된 위치를 클릭하세요.'
   return true
  }
  const token=++serial,pose=encodePose(view)
  const context=[$('#sunTime').textContent,$('#enabledLayers').textContent].filter(Boolean).join(' · ')
  controller?.abort()
  controller=new AbortController()
  point=p;target=null;form.hidden=true
  hint.textContent='주변 도로 확인 중…'
  refresh();draw(project)
  findRoads(p,view.span/innerWidth,controller.signal,hit.ngii).then(({candidates,incomplete})=>{
   if(token!==serial||panel.hidden)return
   target={point:p,pose,lod,surface:hit.surface,ngii:hit.ngii,context,candidates}
   choice.replaceChildren()
   candidates.forEach((r,i)=>choice.add(new Option(r.option,String(i))))
   choice.add(new Option('위치만 제보','point'))
   hint.textContent=incomplete?'일부 도로 정보를 읽지 못했습니다. 다시 클릭하거나 위치만 제보하세요.':
    candidates.length?'도로 구간과 중심선까지의 거리를 확인하세요.':'주변 도로가 없습니다. 위치만 제보할 수 있습니다.'
   if(incomplete)choice.value='point'
   form.hidden=false;panel.scrollTop=0
   refresh();draw(project)
  })
  return true
 }
 function pick(hit,view,lod,project){
  if(!hit){clear();return false}
  const pose=encodePose(view)
  const token=++serial
  controller?.abort()
  controller=new AbortController()
  target=point=null;pin.hidden=form.hidden=true
  hint.textContent='선택한 건물 확인 중…';refresh()
  async function resolve(){
   if(hit.site)return siteTarget(hit.site)
   const {q,i}=hit
   const res=await fetch((q.id==='c'?'map':'tiles/'+q.id)+'.json'+dataVersion,{signal:controller.signal})
   if(!res.ok)throw Error('원본을 읽지 못했습니다.')
   return tileTarget(q,i,await res.json())
  }
  resolve().then(data=>{
   if(token!==serial||panel.hidden)return
   target={...data,pose,lod};point=hit.point
   hint.textContent=data.name+' · '+data.tile+(data.id?' · '+data.id:' #'+hit.i)
   $('#promptInfo').textContent=data.info
   form.hidden=false;panel.scrollTop=0
   refresh();draw(project)
  }).catch(()=>{if(token===serial)hint.textContent='건물 정보를 불러오지 못했습니다. 다시 선택해 주세요.'})
  return true
 }
 function draw(project){
  pin.hidden=!point||panel.hidden
  if(!pin.hidden){
   const [x,y]=project(point.x,point.y,point.z)
   pin.style.left=x+'px';pin.style.top=y+'px'
  }
 }
 return {pick,draw,pickRoad,get roadMode(){return roadMode}}
}

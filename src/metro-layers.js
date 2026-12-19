import {sites} from './landmark-sites.js'
import {hospitalPlaces} from './hospital-sites.js'
import {courses} from './walk-courses.js'
import {uses,bands,heights,estimates,unknown,loadThemes} from './building-themes.js'
import {firePoints} from './fire-search.js'
import {fireSites} from './fire-sites.js'
import {civicSites,civicPoints,civicLabels} from './civic-sites.js'
import {dataVersion} from './metro-grid.js'

const categories={hospital:'대형 병원',fire:'소방서·119안전센터',...civicLabels}
const colors={hospital:'#117c86',fire:'#b53c32',police:'#275bbc',patrol:'#507ab4',office:'#15715c'}
const subjects={normal:'기본 풍경',use:'건물 용도',height:'건물 높이',relief:'지형 표고'}
const chip=(color,text)=>'<span><i style="background:'+color+'"></i>'+text+'</span>'
const legend={
 use:'<div class="useKey">'+uses.map(([name,color])=>chip(color,name)).join('')+'</div>',
 height:'<div class="heightKey"><b>높이 (m)</b><b>대장</b><b>추정 등</b>'+bands.map((name,i)=>'<span>'+name+'</span>'+chip(heights[i],'')+chip(estimates[i],'')).join('')+'</div>'+chip(unknown,'미상')
}
function inventory(){
 const places={hospital:hospitalPlaces(sites),fire:[...fireSites,...firePoints],police:[],patrol:[],office:[]}
 for(const s of [...civicSites,...civicPoints])places[s.civic].push(s)
 return places
}
// Counts describe points in a screen cell, not jurisdictions or service areas.
export function groupPoints(points,project,w,h,wide){
 const cells=new Map()
 for(const point of points){
  const [x,y]=project(point)
  if(x<0||y<0||x>w||y>h)continue
  const id=wide?Math.floor(x/118)+','+Math.floor(y/78):point
  const cell=cells.get(id)
  if(cell)cell.count++
  else cells.set(id,{point,count:1,x,y})
 }
 return [...cells.values()].sort((a,b)=>b.count-a.count)
}

export function metroLayers($,layers,relief,toggleRelief,update){
 const panel=$('#modelPanel')
 panel.querySelector('strong').textContent='지도 레이어'
 panel.dataset.page='scape'
 $('#modelFields').insertAdjacentHTML('beforebegin',`
  <div id="layerPages" role="group" aria-label="레이어 종류">
   <button data-page="scape" aria-pressed="true">풍경</button>
   <button data-page="theme" aria-pressed="false">주제도</button>
   <button data-page="marks" aria-pressed="false">선과 표식</button>
  </div>
  <section id="mapThemes" hidden>
   <label>색상 기준<select id="subject">${Object.entries(subjects).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label>
   <div id="panelLegend"></div><p id="themeNote" role="status"></p>
  </section>
  <section id="mapMarks" hidden>
   <div id="lineItems">
    <label><span><i style="background:#10ae67"></i>교육기관 영역 표시</span><input id="mark-education" type="checkbox" aria-describedby="educationNote"></label>
    <small id="educationNote">초·중·고와 대학의 경계에 점선과 1 m 벽을 표시합니다. 일부 경계와 입구는 추정이며 누락될 수 있습니다.</small>
    <label><span><i style="background:#c52a71"></i>추천 산책로 · ${courses.length}개</span><input type="checkbox" id="mark-walks"></label></div>
   <strong>생활시설</strong>
   ${Object.entries(categories).map(([k,v])=>'<label>'+chip(colors[k],v)+'<input type="checkbox" id="mark-'+k+'"></label>').join('')}
   <p>숫자는 화면 안에서 묶인 시설 수입니다. 확대하면 이름이 보입니다. 일부 위치는 근사값입니다.</p>
  </section>`)
 document.body.insertAdjacentHTML('beforeend','<aside id="mapLegend" class="glass" hidden><div><strong></strong><button aria-label="기본 풍경 복귀">×</button></div><section></section><small></small></aside>')
 const pages=$('#layerPages'),pick=$('#subject'),box=$('#mapLegend')
 for(const b of pages.children)b.onclick=()=>{
  panel.dataset.page=b.dataset.page
  for(const item of pages.children)item.setAttribute('aria-pressed',item===b)
  $('#mapThemes').hidden=b.dataset.page!=='theme'
  $('#mapMarks').hidden=b.dataset.page!=='marks'
  panel.scrollTop=0
 }
 // Drive the existing controls so keyboard shortcuts and tour state stay in sync.
 const pairs=[]
 for(const [id,name] of [['subway','지하철 노선·역'],['pins','장소 라벨'],['grid','자치구 경계']]){
  const control=$('#'+id)
  const row=document.createElement('label'),check=document.createElement('input')
  check.type='checkbox';check.id='mark-'+id
  check.onchange=()=>control.click()
  row.append(name,check);$('#lineItems').append(row)
  pairs.push([control,check])
 }
 $('#lineItems').prepend($('#show-bikes').parentNode)
 const walks=$('#mark-walks')
 walks.onchange=update
 const active=new Set()
 let places
 for(const k in categories)$('#mark-'+k).onchange=e=>{
  places??=inventory()
  if(e.target.checked)active.add(k)
  else active.delete(k)
  update()
 }
 let mode='normal',theme,factory,request,failed=false,last
 function choose(value){
  mode=value;theme=undefined;failed=false
  if(relief()!==(mode==='relief'))toggleRelief()
  if(legend[mode]){
   if(factory)theme=factory(mode)
   else if(!request){
    request=loadThemes(dataVersion).then(make=>{
     factory=make
     if(legend[mode])theme=make(mode)
    }).catch(()=>{failed=true;request=null}).finally(update)
   }
  }
  update()
 }
 pick.onchange=()=>choose(pick.value)
 box.querySelector('button').onclick=()=>choose('normal')
 $('#relief').onclick=()=>choose(relief()?'normal':'relief')
 function sync(level){
  for(const [control,check] of pairs)check.checked=control.getAttribute('aria-pressed')==='true'
  if(mode==='relief'&&!relief())mode='normal'
  const education=$('#mark-education')
  education.parentNode.hidden=!layers.ground||relief()
  $('#educationNote').hidden=education.parentNode.hidden
  const value=relief()?'relief':mode
  const off=!layers.ground||!(layers.homes||layers.business||layers.other)
  let note=''
  if(legend[value]){
   if(off)note='풍경에서 지형과 건물을 켜세요.'
   else if(failed)note='자료를 불러오지 못했습니다. 기본 풍경으로 돌아가 다시 선택하세요.'
   else if(!theme)note='분류 자료를 불러오는 중…'
   else if(!level)note='대표 건물의 위치를 표시합니다. 확대하면 개별 모형이 보입니다.'
  }
  const key=[value,note].join()
  if(last===key)return
  last=key
  pick.value=value
  box.hidden=!legend[value]||off
  box.querySelector('strong').textContent=subjects[value]
  box.querySelector('section').innerHTML=$('#panelLegend').innerHTML=legend[value]||''
  box.querySelector('small').textContent=note
  $('#themeNote').textContent=legend[value]?note||(value==='use'?'건물 주용도와 확인된 시설 기준입니다. 법정 용도지역과 다릅니다.':'건물 자체 높이입니다. 추정 등에는 층수 환산과 OSM 값이 포함됩니다. 경계값은 더 높은 구간에 포함됩니다.'):
   value==='relief'?'해발 표고를 0~820 m로 표시합니다.':'풍경에서 켠 건물에 한 가지 색상 기준을 적용합니다. 투어 중에는 기본 색을 사용합니다.'
 }
 function markers(project,wide){
  const items=[]
  for(const k of active){
   for(const cell of groupPoints(places[k],project,innerWidth,innerHeight,wide)){
    const {point,count}=cell
    items.push({...cell,k,name:count>1?(k==='fire'?'소방':categories[k])+' '+count:point.name})
   }
  }
  return items.sort((a,b)=>b.count-a.count)
 }
 const initial=new URLSearchParams(location.search).get('theme')
 if(initial==='use'||initial==='height')choose(initial)
 return {
  sync,markers,
  get hasMarkers(){return active.size>0},
  get walks(){return walks.checked?courses:null},
  get theme(){return layers.ground&&!relief()?theme:undefined}
 }
}

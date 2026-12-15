// Separate the contents of the 3D model from the thematic map views.
export const layerNames={
 ground:'지형 · 땅',roads:'도로',homes:'주택',business:'상업·업무 건물',
 other:'기타 건물',trees:'나무',traffic:'차량·보행자'
}
export const keys=Object.keys(layerNames)
export function buildingLayer([,,,,use,,campus]){
 if(campus)return 'other'
 if(use==='단독주택'||use==='공동주택')return 'homes'
 if(use?.includes('근린생활')||['판매시설','업무시설','숙박시설'].includes(use))return 'business'
 return 'other'
}
export function allowed(selection,key){
 if(key==='roads'||key==='ground')return true
 return selection.ground&&(key!=='traffic'||selection.roads)
}
export function preset(name){
 return Object.fromEntries(keys.map(key=>[key,name==='all'||key===name]))
}
export function toggle(selection,key){
 if(!allowed(selection,key))return selection
 const next={...selection,[key]:!selection[key]}
 for(const id of keys)if(!allowed(next,id))next[id]=false
 return next
}

// Repack visible triangles only on a layer change. The first triangles form
// the terrain skirt. Retain the original building indices for picking and shops.
export function filterBuildings(geometry,firstFace,ends,types){
 const index=geometry.index,original=index.array.slice()
 const visibleEnds=ends.slice()
 return {
  apply(selection){
   let cursor=firstFace
   for(let i=0;i<ends.length;i++){
    const start=i?ends[i-1]:firstFace
    if(selection[types[i]]){
     index.array.set(original.subarray(start*3,ends[i]*3),cursor*3)
     cursor+=ends[i]-start
    }
    visibleEnds[i]=cursor
   }
   geometry.setDrawRange(0,cursor*3)
   index.needsUpdate=true
  },
  pick(face){
   return face<firstFace?-1:visibleEnds.findIndex(end=>face<end)
  }
 }
}

const storageKey='seoul-3d-layers'
export function layerSelection(){
 const state=preset('all')
 try{
  const saved=JSON.parse(sessionStorage.getItem(storageKey))
  if(saved&&keys.every(k=>typeof saved[k]==='boolean'&&(!saved[k]||allowed(saved,k)))){
   for(const k of keys)state[k]=saved[k]
   if(saved.underground)state.underground=true
  }
 }catch{}
 return state
}

export function layerPanel($,selection,apply,prepare=()=>{},waves,hasTunnels=true){
 document.body.insertAdjacentHTML('beforeend',`<section id="modelPanel" class="glass" aria-label="모형 레이어" hidden>
 <div class="title"><strong>모형 레이어</strong><button id="modelClose" aria-label="레이어 닫기">×</button></div>
 <fieldset id="modelFields" disabled>
  <div class="presets"><button data-preset="all">전체 켜기</button><button data-preset="ground">지형만</button><button data-preset="roads">도로만</button></div>
  <div id="modelList"></div>
 </fieldset>
 <p id="modelNote" role="status"></p>
</section>
<div id="emptyModel" class="glass" hidden>레이어에서 지형이나 도로를 켜세요</div>`)

 const button=$('#modelLayers'),panel=$('#modelPanel'),list=$('#modelList')
 button.setAttribute('aria-expanded','false')
 button.setAttribute('aria-controls','modelPanel')
 const label=button.querySelector('[data-layer-label]')||button
 const rows=keys.map(key=>{
  const row=document.createElement('label')
  const input=document.createElement('input')
  input.type='checkbox';input.id='show-'+key
  input.onchange=()=>change(toggle(selection,key))
  row.append(layerNames[key],input);list.append(row)
  return [key,input]
 })
 let water
 const underground=document.createElement('input')
 underground.id='show-underground';underground.type='checkbox'
 underground.onchange=()=>change({...selection,underground:underground.checked})
 const option=document.createElement('label')
 option.append('지하도·터널 점선',underground)
 if(hasTunnels)list.append(option)
 if(waves){
  const row=document.createElement('label')
  water=document.createElement('input');water.id='show-waves';water.type='checkbox'
  water.onchange=()=>{waves.enabled=water.checked;apply()}
  row.append('한강 물결 효과',water);list.append(row)
 }
 function reflect(){
  option.hidden=selection.ground||!selection.roads
  underground.checked=!!selection.underground
  if(water){
   water.disabled=!selection.ground||!waves.available()
   water.checked=!water.disabled&&waves.enabled
  }
  for(const [key,input] of rows){
   input.checked=selection[key]
   input.disabled=!allowed(selection,key)
  }
  panel.querySelector('[data-preset="all"]').disabled=!selection.ground
  $('#emptyModel').hidden=selection.ground||selection.roads
  const count=keys.filter(key=>selection[key]).length
  label.textContent=count===keys.length?'레이어':'레이어 '+count
  $('#modelNote').textContent=!selection.ground
   ? (selection.roads?(hasTunnels&&selection.underground?'보라색은 차량 통로, 청록색은 보행·자전거 통로입니다.':'도로를 높이 0 m 평면에 표시합니다.'):'표시 중인 레이어가 없습니다.')+' 건물과 나무를 보려면 지형을 켜세요.'
   : !selection.roads?'차량과 보행자를 보려면 도로를 켜세요.':'지형을 끄면 건물과 나무도 꺼집니다.'
 }
 function change(next){
  selection.underground=!!next.underground
  Object.assign(selection,next)
  try{sessionStorage.setItem(storageKey,JSON.stringify(selection))}catch{}
  reflect()
  apply()
 }
 async function open(show){
  panel.hidden=!show;button.setAttribute('aria-expanded',String(show))
  if(!show||!$('#modelFields').disabled)return
  $('#modelNote').textContent='지표와 도로를 준비하고 있습니다.'
  try{
   await prepare()
   $('#modelFields').disabled=false
   reflect()
  }catch{
   $('#modelNote').textContent='자료를 불러오지 못했습니다. 닫았다 다시 열어 주세요.'
  }
 }
 button.onclick=()=>open(panel.hidden)
 $('#modelClose').onclick=()=>open(false)
 for(const b of panel.querySelectorAll('[data-preset]'))b.onclick=()=>change(preset(b.dataset.preset))
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!button.contains(e.target)&&!panel.contains(e.target))open(false)
 })
 document.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape'){e.preventDefault();open(false);button.focus()}
 })
 // The browser may restore an old map from its back/forward cache.
 window.addEventListener('pageshow',async event=>{
  if(!event.persisted)return
  const next=layerSelection()
  if(keys.every(k=>next[k]===selection[k])&&!!selection.underground===!!next.underground)return
  try{await prepare()}catch{return}
  selection.underground=!!next.underground
  Object.assign(selection,next)
  reflect()
  apply()
 })
 reflect()
 return change
}

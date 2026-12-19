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
  eachRow(visit){
   for(let i=0;i<ends.length;i++)visit(i,original,(i?ends[i-1]:firstFace)*3,ends[i]*3)
  },
  pick(face){
   return face<firstFace?-1:visibleEnds.findIndex(end=>face<end)
  }
 }
}

const storageKey='seoul-3d-layers'
export function layerSelection(withRivers=false){
 const state=preset('all')
 try{
  const saved=JSON.parse(sessionStorage.getItem(storageKey))
  if(saved&&keys.every(k=>typeof saved[k]==='boolean'&&(!saved[k]||allowed(saved,k)))){
   for(const k of keys)state[k]=saved[k]
   if(saved.underground)state.underground=true
   if(withRivers&&typeof saved.rivers==='boolean')state.rivers=saved.rivers
  }
 }catch{}
 return state
}

export function layerPanel($,selection,apply,prepare=()=>{},waves,hasTunnels=true,roadSources={}){
 document.body.insertAdjacentHTML('beforeend',`<section id="modelPanel" class="glass" aria-label="모형 레이어" hidden>
 <div class="title"><strong>모형 레이어</strong><button id="modelClose" aria-label="레이어 닫기">×</button></div>
 <fieldset id="modelFields" disabled>
  <div class="presets"><button data-preset="all">전체 켜기</button><button data-preset="ground">지형만</button><button data-preset="roads">도로만</button></div>
  ${roadSources.roads?'<label class="roadSource">도로 자료<select id="roadSource"><option value="default">기존 지도</option><option value="ngii">국토지리정보원 · 단독</option></select></label>':''}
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
 let rivers
 if(selection.hydro){
  const button=document.createElement('button')
  button.dataset.preset='rivers';button.textContent='하천만'
  panel.querySelector('.presets').append(button)
  const row=document.createElement('label')
  rivers=document.createElement('input')
  rivers.type='checkbox';rivers.id='show-rivers'
  rivers.onchange=()=>change({...selection,rivers:rivers.checked})
  row.append('하천',rivers)
  rows[0][1].parentNode.after(row)
  panel.insertAdjacentHTML('beforeend','<small id="hydroCredit"><a href="https://www.vworld.kr/" target="_blank" rel="noopener">브이월드 · 국토지리정보원</a> · CC BY<br>실폭하천 면과 하천중심선을 지도에 맞춰 가공했습니다. 가는 선은 실제 폭과 다릅니다.</small>')
 }
 const facilities=document.createElement('input'),facilityRow=document.createElement('label')
 if(roadSources.details){
  facilities.type='checkbox';facilities.id='show-facilities'
  facilities.onchange=()=>change({...selection,facilities:facilities.checked})
  facilityRow.append('차선·횡단보도·신호등',facilities)
  rows.find(([k])=>k==='roads')[1].parentNode.after(facilityRow)
 }
 const source=roadSources.roads&&$('#roadSource')
 let restore,previous
 if(roadSources.roads!==undefined){
  const group=panel.querySelector('.presets')
  group.insertAdjacentHTML('beforeend','<button data-preset="homes">주택만</button><button id="restoreScape" disabled>이전 풍경</button>')
  restore=$('#restoreScape')
  restore.onclick=()=>{
   const snapshot=previous
   previous=null;restore.disabled=true
   change(snapshot)
  }
 }
 if(source)source.onchange=()=>change({...selection,roads:true,ngii:source.value==='ngii'})
 function reflect(){
  if(rivers)rivers.checked=selection.rivers
  facilityRow.hidden=!selection.ngii
  facilities.disabled=!selection.roads
  facilities.checked=selection.roads&&selection.facilities!==false
  if(source)source.value=selection.ngii?'ngii':'default'
  option.hidden=selection.ngii||selection.ground||!selection.roads
  underground.checked=!!selection.underground
  if(water){
   water.disabled=!selection.ground||!!rivers&&!selection.rivers||!waves.available()
   water.checked=!water.disabled&&waves.enabled
  }
  for(const [key,input] of rows){
   input.disabled=!allowed(selection,key)||key==='traffic'&&!!selection.ngii
   input.checked=selection[key]&&!input.disabled
  }
  panel.querySelector('[data-preset="all"]').disabled=!selection.ground&&!selection.rivers
  $('#emptyModel').hidden=selection.ground||selection.roads||!!selection.rivers
  const count=keys.filter(key=>selection[key]&&!(selection.ngii&&key==='traffic')).length
  label.textContent=count===keys.length&&(!rivers||selection.rivers)?'레이어':'레이어 '+(count+Number(!!selection.rivers))
  $('#modelNote').textContent=selection.rivers&&!selection.ground&&!selection.roads?'하천만 표시 중입니다. 지형을 켜면 호수와 주변 지형을 함께 볼 수 있습니다.':selection.ngii&&selection.roads&&!roadSources.details?'도로중심선만 표시합니다. 부가 시설 자료가 없습니다.':selection.ngii&&selection.roads?'확대하면 서울시 횡단보도와 신호등이 보입니다. 고가·지하 구분과 차량 이동은 제공하지 않습니다.':!selection.ground
   ? (selection.roads?(hasTunnels&&selection.underground?'보라색은 차량 통로, 청록색은 보행·자전거 통로입니다.':'도로를 높이 0 m 평면에 표시합니다.'):'표시 중인 레이어가 없습니다.')+' 건물과 나무를 보려면 지형을 켜세요.'
   : !selection.roads?'차량과 보행자를 보려면 도로를 켜세요.':'지형을 끄면 건물과 나무도 꺼집니다.'
 }
 function change(next){
  selection.underground=!!next.underground
  Object.assign(selection,next)
  if(rivers){
   const url=new URL(location.href)
   if(selection.rivers&&!selection.ground&&!selection.roads)url.searchParams.set('rivers','only')
   else url.searchParams.delete('rivers')
   if(url.href!==location.href)history.replaceState(history.state,'',url)
  }
  if(!selection.ngii&&!(selection.rivers&&!selection.ground&&!selection.roads))try{
   const {hydro,...saved}=selection
   sessionStorage.setItem(storageKey,JSON.stringify(saved))
  }catch{}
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
 for(const b of panel.querySelectorAll('[data-preset]'))b.onclick=()=>{
  const name=b.dataset.preset
  if(restore){
   previous={ngii:false,facilities:true,...selection}
   restore.disabled=false
  }
  change({...preset(name),...(name==='homes'?{ground:true}:{}),...(rivers?{rivers:name==='all'||name==='rivers'}:{})})
 }
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!button.contains(e.target)&&!panel.contains(e.target))open(false)
 })
 document.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape'){e.preventDefault();open(false);button.focus()}
 })
 // The browser may restore an old map from its back/forward cache.
 window.addEventListener('pageshow',async event=>{
  if(!event.persisted||selection.ngii||selection.rivers&&!selection.ground&&!selection.roads)return
  const next=layerSelection(!!rivers)
  if(keys.every(k=>next[k]===selection[k])&&!!selection.underground===!!next.underground&&(!rivers||next.rivers===selection.rivers))return
  try{await prepare()}catch{return}
  selection.underground=!!next.underground
  Object.assign(selection,next)
  reflect()
  apply()
 })
 reflect()
 return change
}

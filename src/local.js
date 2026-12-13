import {fromStation,byStation,tourSpan} from './locations.js'
import {species,streetIndex,seasonalSwatches} from './botany.js'
import {meters,heightText} from './heights.js'
import {parks} from './parks.js'
// b is the CSS anchor, 15 px below the bottom edge of the label.
export function lineHitsLabel([a,b,,u,t],[x,y,w]){
 const start=b-(t<b?45:15),dy=t-start
 const near=(y-50-start)/dy,far=(y-11-start)/dy
 const lo=Math.max(0,Math.min(near,far)),hi=Math.min(1,Math.max(near,far))
 if(lo>hi)return false
 const left=a+(u-a)*lo,right=a+(u-a)*hi
 return Math.min(left,right)<x+w/2+4&&Math.max(left,right)>x-w/2-4
}
const direct=[[0,0]]
const alternatives=[...direct,[-96,-19],[96,-19],[0,66],[0,-48],[-55,-36],[55,-36],[-55,-69],[55,-69],[0,-98],[-100,-92],[100,-92]]

export function neighborhood({selection3D,buildingTypes,$,shops,guide,street,canopy,D,go,marker,dlg,panel,h,camera,T,span}){
 let selected=null,mode='shops'
 const treeIndex=streetIndex(street,canopy)
 const groups=['주요 명소','동네 가게','공원','가로수','화장실','편의점','교통','자전거','공공시설']
 const storageKey='mangwon-labels-v1'
 let saved
 try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
 const enabled=new Set(Array.isArray(saved)?groups.filter(g=>saved.includes(g)):groups.slice(0,3))
 const bread=shops.filter(s=>s.tourOrder).sort((a,b)=>a.tourOrder-b.tourOrder)
 function reset(){selected=null;panelInfo.hidden=true}
 const parkButton=$('#parks')
 function visit(p){
  dlg.close();mode='parks';enabled.add('공원');selected=p
  go(-1,marker(p.x,p.z,-.57,.86,tourSpan(p.w,innerWidth,innerHeight)))
  panelInfo.hidden=false
  panelInfo.innerHTML='<button aria-label="닫기" id="dismiss">×</button><b>'+p.name+'</b><span>'+p.desc+'</span><small>표시 지점 표고 약 '+Math.round(h(p.x,p.z))+' m</small><a target="_blank" rel="noopener" href="'+p.source+'">'+p.by+' 안내</a>'
  $('#dismiss').onclick=()=>{panelInfo.hidden=true;selected=null;update()}
 }
 parkButton.onclick=()=>{
  panel.innerHTML='<h2>공원과 녹지</h2><p>한강변에서 성미산까지, 모형 안의 공원과 생활체육 공간입니다.</p><div id="parkList"></div>'
  parks.forEach((p,i)=>{
   const b=document.createElement('button');b.id='park'+i
   b.innerHTML='<strong>'+p.name+'</strong><span>망원역에서 표시점까지 직선 약 '+Math.round(fromStation(p.x,p.z))+' m · '+p.desc+'</span>'
   b.onclick=()=>visit(p);$('#parkList').append(b)
  });dlg.showModal()
 }
 const parkPins=parks.map(p=>{
  const b=document.createElement('button');b.textContent=p.name;b.className='parkPin';b.hidden=true;b.onclick=()=>visit(p);$('#labels').append(b);return b
 })
 const colors={'먹거리':'#ae462a','빵집':'#a16821','셀프사진관':'#6951a0','빈티지 의류':'#125d67','카페':'#924954','빈티지 소품':'#a25042'}
 const treeUrl='https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do'
 const labels=$('#labels'),panelInfo=$('#localInfo')
 function choose(s,tour=false){
  dlg.close();selected=s;enabled.add('동네 가게');mode=tour?'bread':'shops'
  go(-1,marker(s.x,s.z,-.43,1.13,innerWidth<620?83:125,7))
  panelInfo.hidden=false
  panelInfo.innerHTML='<button aria-label="닫기" id="dismiss">×</button><small>'+s.kind+'</small><b>'+s.name+'</b>서울 마포구 '+s.addr+'<small>지면 약 '+Math.round(h(s.x,s.z))+' m · '+heightText(D.buildings[s.index])+'</small><a target="_blank" rel="noopener" href="'+s.source+'">상호와 주소 출처</a>'
  $('#dismiss').onclick=()=>{mode='shops';reset();update()}
  if(s.tip){const tip=document.createElement('span');tip.textContent=s.tip;panelInfo.querySelector('b').after(tip)}
  if(tour){
   const j=bread.indexOf(s),next=document.createElement('button')
   next.id='nextBread';next.textContent=(j+1)+' / '+bread.length+'　'+(j===bread.length-1?'빵지도 다시 보기':'다음 빵집 →')
   next.onclick=()=>j===bread.length-1?breadMap():choose(bread[j+1],true)
   if(j)action(panelInfo,'← 이전 빵집',()=>choose(bread[j-1],true),'prevBread')
   panelInfo.append(next)
  }
 }
 const pins=shops.map(s=>{
  const el=document.createElement('button');el.textContent=s.name;el.style.setProperty('--pin',colors[s.kind]);el.onclick=()=>choose(s,mode==='bread');el.hidden=true;labels.append(el);return el
 })
 function action(parent,text,click,id){
  const b=document.createElement('button');b.textContent=text;b.onclick=click
  if(id)b.id=id
  parent.append(b);return b
 }
 function breadMap(){
  dlg.close();reset();mode='bread';enabled.add('동네 가게')
  go(-1,marker(innerWidth<620?35:-55,innerWidth<620?158:45,0,1.42,innerWidth<620?1090:Math.max(990,innerWidth/innerHeight*760)))
  panelInfo.hidden=false
  panelInfo.innerHTML='<button id="dismiss" aria-label="닫기">×</button><b>망원 빵지도</b><span>브릭베이글에서 코토베이커리까지 다섯 곳을 차례로 둘러보세요.</span>'
  $('#dismiss').onclick=()=>{mode='shops';reset();update()}
  action(panelInfo,'빵집 투어 시작 →',()=>choose(bread[0],true),'startBread')
 }
 function menu(){
  panel.innerHTML='<h2>동네 정보</h2><p>시장 먹거리와 포은로의 가게를 골랐습니다. 상호를 누르면 주소에 해당하는 건물로 이동합니다. 영업 여부와 재고는 방문 전에 확인하세요.</p><div class="quick"></div><section id="shopList"></section><h3>서울 가로수</h3><p><a href="'+treeUrl+'" target="_blank">서울시 위치정보</a>에 수록된 2,405개 지점입니다. 수관과 계절색은 수종을 구별하기 위한 표현입니다. 겨울에는 수종이 확인된 나무의 가지만 남습니다. 색상은 왼쪽부터 봄·여름·가을·겨울 순입니다.</p><div id="botany"></div>'
  const bar=$('.quick')
  action(bar,'망원 빵지도',breadMap,'breadMap')
  action(bar,'생활시설',()=>directory('화장실'),'facilities')
  action(bar,'가로수 보기',()=>{dlg.close();reset();enabled.add('가로수');mode='tree';go(-1,marker(587,-90,1.12,1.25,113))},'showTree')
  const field=document.createElement('input')
  field.type='search';field.id='shopSearch';field.placeholder='상호 · 업종 · 도로명 검색';field.ariaLabel=field.placeholder
  const result=document.createElement('small');result.setAttribute('role','status')
  $('#shopList').before(field,result)
  field.oninput=()=>{
   const term=field.value.replace(/\s/g,'')
   let count=0
   shops.forEach((s,i)=>{
    const match=[s.name,s.addr,s.kind].some(v=>v.replace(/\s/g,'').includes(term))
    $('#shop'+i).hidden=!match
    if(match)count++
   })
   result.textContent=count?'검색 결과 '+count+'곳':'일치하는 가게가 없습니다.'
  }
  for(const s of [shops[0],...bread,...shops.filter((q,i)=>i&&!bread.includes(q))]){
   const b=action($('#shopList'),'',()=>choose(s),'shop'+shops.indexOf(s))
   b.innerHTML='<small style="color:'+colors[s.kind]+'">'+s.kind+'</small><b>'+s.name+'</b><span>'+s.addr+'</span>'
  }
  for(const [name,[desc]] of Object.entries(species)){
   const {count,candidates:[tree]}=treeIndex.get(name)
   if(tree){const button=action($('#botany'),name+' '+count+'곳 · '+desc,()=>{dlg.close();reset();enabled.add('가로수');mode='tree';go(-1,marker(tree[0],tree[1],-.5,.89,70,5))})
    const row=document.createElement('span');row.className='swatches';row.ariaHidden='true'
    for(const color of seasonalSwatches(name)){
     const dot=document.createElement('i');dot.style.background=color;row.append(dot)
    }
    button.append(row)
   }
  }
  if(!dlg.open)dlg.showModal()
 }
 $('#near').onclick=menu
 function showFacility(row){
  const [kind,name,x,z,addr,detail,url]=row
  dlg.close();enabled.add(kind);selected=row;mode='guide'
  go(-1,marker(x,z,-.43,1.28,145,7))
  panelInfo.hidden=false;panelInfo.replaceChildren()
  action(panelInfo,'×',()=>{reset();update()},'dismiss').ariaLabel='닫기'
  for(const [tag,t] of [['small',kind],['b',name],['span',addr],['span',detail],['a','자료 출처']]){
   if(!t)continue
   const el=document.createElement(tag);el.textContent=t
   if(tag==='a'){el.target='_blank';el.rel='noopener';el.href=url}
   panelInfo.append(el)
  }
  action(panelInfo,'목록으로',()=>directory(kind),'returnList')
 }
 function directory(kind){
  panel.innerHTML='<h2>생활시설</h2><p>서울시 공중·개방화장실과 OpenStreetMap 등록 지점입니다. 개방시간은 등록 기준이며 현장 상황에 따라 달라집니다. 망원역 표시점에서 직선거리 순입니다.</p><div class="quick"></div><div id="guideRows"></div>'
  for(const cat of groups.slice(4)){
   const rows=guide.filter(r=>r[0]===cat)
   action($('.quick'),cat+' '+rows.length,()=>directory(cat),'group'+groups.indexOf(cat)).setAttribute('aria-pressed',cat===kind)
  }
  const rows=guide.filter(r=>r[0]===kind).sort(byStation)
  action($('#guideRows'),kind+' 지도에서 보기',()=>{dlg.close();reset();mode='guide';enabled.add(kind);go(-1,marker(130,-20,0,1.43,innerWidth<620?940:1520))},'allPoints')
  rows.forEach((r,i)=>{
   const b=action($('#guideRows'),r[1],()=>showFacility(r),'point'+i)
   const note=document.createElement('small');note.textContent='약 '+Math.round(fromStation(r[2],r[3]))+' m · '+(r[4]||r[0]);b.append(note)
  })
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
 }
 $('#layers').onclick=()=>{
  panel.innerHTML='<h2>지도 라벨</h2><p>표시할 항목을 선택하세요. 확대하면 겹쳐 있던 이름과 가로수 수종이 더 보입니다.</p><div id="switches"></div><div class="quick"></div>'
  const controls=groups.map((kind,i)=>action($('#switches'),kind,()=>{
   if(enabled.has(kind))enabled.delete(kind)
   else enabled.add(kind)
   reset();mode='shops';persist()
  },'layer'+i))
 function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify([...enabled]))}catch{}
  reflect()
 }

  function reflect(){
   controls.forEach((b,i)=>{b.setAttribute('aria-pressed',enabled.has(groups[i]));b.textContent=groups[i]+(enabled.has(groups[i])?' ✓':'')})
   update()
  }
  action($('.quick'),'모두 끄기',()=>{enabled.clear();reset();mode='shops';persist()},'none')
  action($('.quick'),'기본값',()=>{enabled.clear();groups.slice(0,3).forEach(k=>enabled.add(k));reset();mode='shops';persist()},'defaults')
  action($('.quick'),'지도 보기',()=>dlg.close(),'apply')
  reflect();dlg.showModal()
 }
 const landmarks=[['⑥ 망원역',585,-86,1,'other'],['망원시장',229,-128,2,'business'],['망리단길',147,48,3,'roads']].map(([name,x,z,id,key])=>{
  const b=action(labels,name,()=>go(id));b.style.setProperty('--pin',id===1?'#a45120':'#7d4637');b.hidden=true;return {b,x,z,key}
 })
 const badges=Array.from({length:18},()=>{const b=document.createElement('span');labels.append(b);return b})
 const facilities=guide.map(r=>{
  const b=action(labels,r[0]==='화장실'?'화장실 · '+r[1]:r[0]==='자전거'?'대여소 · '+r[1]:r[1],()=>showFacility(r))
  b.style.setProperty('--pin',r[0]==='화장실'?'#1d577e':'#1d706d');return b
 })
 const all=[...landmarks.map(q=>q.b),...pins,...badges,...parkPins,...facilities]
 function update(){
  const width=innerWidth,height=innerHeight,used=[],scale=span()
  const rail=$('.rail').getBoundingClientRect()
  for(const el of all)el.hidden=true
  if(!selection3D.ground||!$('#map').hidden)return
  function place(el,x,z,y,w,priority=false){
   const v=new T.Vector3(x,h(x,z)+y,z).project(camera),u=(1+v.x)*width/2,t=(1-v.y)*height/2
   if(u<0||u>width||t<120||t>height-85)return false
   for(const [shift,offset] of priority?alternatives:direct){
    const a=Math.max(w/2+7,Math.min(width-w/2-7,u+shift)),b=t+offset
    if(Math.abs(a-u)>105||b<165||b>height-(width<610?166:108)||used.some(([x,y,l])=>Math.abs(x-a)<(l+w)/2+8&&Math.abs(y-b)<44))continue
    if(b<216&&a-w/2<225)continue
    if(a+w/2>rail.left-6&&b>rail.top&&b-50<rail.bottom)continue
    if(!panelInfo.hidden&&width>620&&a-w/2<300&&b>183&&b<425)continue
    const candidate=[a,b,w,u,t]
    if(used.some(other=>lineHitsLabel(other,candidate)||lineHitsLabel(candidate,other)))continue
    used.push(candidate);el.hidden=false;el.style.left=a+'px';el.style.top=b+'px'
    const dx=u-a,dy=t-b+(offset>0?45:15)
    el.style.setProperty('--anchor',offset>0?'0%':'100%')
    el.style.setProperty('--line',Math.hypot(dx,dy)+'px')
    el.style.setProperty('--angle',Math.atan2(-dx,dy)+'rad')
    return true
   }
   return false
  }
  function shopPin(s){
   if(!selection3D[buildingTypes[s.index]])return
   const b=pins[shops.indexOf(s)],f=meters(D.buildings[s.index])
   b.textContent=(mode==='bread'?bread.indexOf(s)+1+' · ':'')+s.name
   place(b,s.x,s.z,f+.5,26+b.textContent.length*13,mode==='bread'||s===selected)
  }
  function guidePin(r){
   const b=facilities[guide.indexOf(r)]
   place(b,r[2],r[3],9,24+b.textContent.length*13,r===selected)
  }
  if(guide.includes(selected)&&enabled.has(selected[0]))guidePin(selected)
  if(shops.includes(selected)&&enabled.has('동네 가게'))shopPin(selected)
  if(mode!=='bread'&&enabled.has('주요 명소')&&scale>260)for(const {b,x,z,key} of landmarks){
   if(selection3D[key])place(b,x,z,14,84,true)
  }
  if(mode!=='bread'&&enabled.has('공원'))parks.forEach((p,i)=>place(parkPins[i],p.x,p.z,10,32+p.name.length*13))
  if(mode!=='bread')for(const r of guide)if(enabled.has(r[0])&&r!==selected)guidePin(r)
  if(selection3D.trees&&mode!=='bread'&&enabled.has('가로수')&&scale<1200){
   let j=0
   for(const [x,z,s] of street){
    const b=badges[j]
    if(place(b,x,z,8,90)){b.textContent=s
     b.style.borderBottom='3px solid '+seasonalSwatches(s)[[0,1,2,3].find(k=>$('#s'+k).getAttribute('aria-pressed')==='true')??0]
     if(++j===badges.length)break}
   }
  }
  if(enabled.has('동네 가게')&&(scale<960||mode==='bread')){
   const list=mode==='bread'?bread:[shops[0],...bread,...shops.filter((q,i)=>i&&!bread.includes(q))]
   for(const s of list)if(s!==selected&&(mode==='bread'||scale<350||s.kind!=='셀프사진관'))shopPin(s)
  }
 }
 return {update,clear(i){mode=i===4?'parks':'shops';reset()}}
}

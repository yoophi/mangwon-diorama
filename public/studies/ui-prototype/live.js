// Prototype only. Compare search, travel and scenery on the same live metro view.
const frame=document.querySelector('iframe'),url=new URL(location.href)
const titles={A:'검색 중심',B:'이동 중심',C:'풍경 중심',O:'기존 화면'}
let key=url.searchParams.get('variant')||'A',doc
if(!Object.keys(titles).includes(key))key='A'
if(url.searchParams.has('clean'))document.body.className='clean'
const shapes={
 search:'<circle cx="10.5" cy="10.5" r="6.9"/><path d="m16 16 5 5"/>',
 layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 walk:'<circle cx="14" cy="3.5" r="1.7"/><path d="m4 12 3-4 5-1 4 5 4 1M12 7l-2 7 5 3 1 5M10 14l-2 5-4 2"/>',
 subway:'<rect x="4" y="2" width="16" height="16" rx="4"/><path d="M4 11h16M10 6h4M8 14.5h.1m7.9 0h.1M8 18l-3 4m11-4 3 4"/>',
 settings:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',up:'<path d="m6 15 6-6 6 6"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 home:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5"/>',
 top:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="3"/>',
 mark:'<g stroke="none"><path fill="#13ac90" d="m1 8 11-6 11 6-11 6z"/><path fill="#087163" d="m1 11 11 6 11-6v5l-11 6-11-6z"/><path fill="#ffcb67" d="m7 8 5-3 5 3-5 3z"/></g>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+shapes[k]+'</svg>'
const btn=(id,text,k='',label=text)=>'<button data-do="'+id+'" aria-label="'+label+'" title="'+label+'">'+(k?icon(k):'')+text+'</button>'
const place='<strong class="place"></strong>'
function VariantA(){
 return '<section class="finder pane">'+btn('home',place,'mark','서울 전체 보기')+btn('search','<span>장소, 지하철역 검색</span><kbd>/</kbd>','search','장소 검색')+btn('menu','','settings','지도 메뉴')+'</section>'
}
function VariantB(){
 return '<section class="area pane">'+icon('pin')+place+'</section><section class="dock pane">'+btn('search','검색','search')+btn('modelLayers','레이어','layers')+btn('walk','걷기','walk')+btn('subway','지하철','subway')+btn('menu','더보기','menu')+'</section>'
}
function VariantC(){
 return '<section class="caption pane">'+btn('menu','<span><small>SEOUL　/　3D</small>'+place+'</span>'+icon('up'),'','현재 구역과 지도 메뉴')+btn('search','','search','장소 검색')+'</section>'
}
const $=selector=>doc.querySelector(selector)
function menu(){
 return '<section class="sheet pane" aria-label="지도 메뉴" hidden><div class="sheetTitle"><b>지도 메뉴</b>'+btn('close','×','','메뉴 닫기')+'</div>'+
 '<div class="tiles">'+(key==='B'?btn('home','서울 전체','home')+btn('top','위에서','top')+btn('timeToggle','시간','sun'):btn('modelLayers','레이어','layers')+btn('walk','걷기','walk')+btn('subway','지하철','subway')+btn('timeToggle','시간','sun'))+'</div>'+
 '<div class="toggles">'+btn('pins','라벨')+btn('grid','구역선')+btn('relief','표고')+'</div>'+
 '<div class="go">'+(key!=='B'?btn('home','서울 전체')+btn('top','위에서'):'')+btn('fit','구역 맞춤')+btn('back','이전 시야')+
 (key==='A'?'':btn('plus','＋ 확대')+btn('minus','− 축소'))+btn('focus','구역 상세 ↗')+btn('table','2D 구역표 ↗')+'</div>'+
 '<details><summary>위치와 조작 도움말</summary><div id="miniBox"></div><p>드래그로 회전하고 휠이나 두 손가락으로 확대하세요. 스페이스를 누른 채 드래그하거나 우클릭 드래그로 이동합니다.</p>'+btn('debugSwitch','디버그 데이터')+'</details></section>'
}
function sync(){
 const root=$('#proto')
 if(!root)return
 for(const el of root.querySelectorAll('.place'))el.textContent=$('h1').textContent
 for(const b of root.querySelectorAll('[data-do]')){
  const id=b.dataset.do,source=$('#'+id)
  if(id==='menu'){b.setAttribute('aria-expanded',!$('.sheet').hidden);continue}
  if(!source||id==='close')continue
  b.disabled=!!source.disabled
  const state=source.getAttribute('aria-pressed')??source.getAttribute('aria-checked')
  if(state!==null)b.setAttribute('aria-pressed',state)
 }
}
function close(){
 if($('.sheet'))$('.sheet').hidden=true
 sync()
}
function action(event){
 const b=event.target.closest('[data-do]')
 if(!b)return
 const id=b.dataset.do
 if(id==='menu'){$('.sheet').hidden=!$('.sheet').hidden;sync();return}
 if(id==='close'){close();$('[data-do=menu]').focus();return}
 if(['walk','subway'].includes(id)&&key==='C'&&id==='subway'&&$('#pins').getAttribute('aria-pressed')==='false')$('#pins').click()
 if(!['pins','relief','grid','plus','minus'].includes(id))close()
 if(['focus','table'].includes(id)){window.open($('#'+id).href,'_blank','noopener');return}
 $('#'+id).click()

 sync()
}
let priorLabels=true
function draw(next){
 if(!doc)return
 if(key==='C'&&next!=='C'&&priorLabels!==($('#pins').getAttribute('aria-pressed')==='true'))$('#pins').click()
 if(next==='C'&&key!=='C')priorLabels=$('#pins').getAttribute('aria-pressed')==='true'
 key=next
 if(key==='C'&&$('#pins').getAttribute('aria-pressed')==='true')$('#pins').click()

 if($('#miniBox'))$('#mapScale').prepend($('#mini'))
 $('#proto')?.remove()
 doc.body.dataset.design=key
 if(key!=='O'){
  const root=doc.createElement('div')
  root.id='proto'
  root.innerHTML=({A:VariantA,B:VariantB,C:VariantC})[key]()+menu()
  doc.body.append(root)
  $('#miniBox').append($('#mini'))
  root.addEventListener('click',action)
  sync()
 }
 document.querySelector('output').textContent=(key==='O'?'':key+'　')+titles[key]
 url.searchParams.set('variant',key)
 history.replaceState(null,'',url)
}
function cycle(dir){
 const keys=Object.keys(titles)
 draw(keys[(keys.indexOf(key)+dir+keys.length)%keys.length])
}
function keys(e){
 if(e.target.closest('input,textarea,select,[contenteditable],dialog')||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='Escape'){close();if(!$('#debugPanel').hidden)$('#debugSwitch').click()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();e.stopImmediatePropagation();cycle(e.key==='ArrowLeft'?-1:1)
 }
}
frame.onload=()=>{
 doc=frame.contentDocument
 const link=doc.createElement('link')
 link.rel='stylesheet';link.href=new URL('design.css',location.href)
 doc.head.append(link)
 const watch=new MutationObserver(sync)
 watch.observe($('h1'),{childList:true})
 for(const el of doc.querySelectorAll('#walk,#subway,#grid,#relief,#pins,#back,#debugSwitch'))watch.observe(el,{attributes:true,attributeFilter:['aria-pressed','aria-checked','disabled']})
 doc.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#proto'))close()
  if(!$('#debugPanel').hidden&&!e.target.closest('#debugPanel'))$('#debugSwitch').click()
 })
 doc.addEventListener('keydown',keys,true)
 draw(key)
}
document.querySelectorAll('aside button').forEach((b,i)=>b.onclick=()=>cycle(i?1:-1))
window.addEventListener('keydown',keys)
const mobile=innerWidth<680
frame.src='../../metro.html'+(url.searchParams.has('overview')?'':'#v=95,15,130,-.51,.74,'+(mobile?868:1950))

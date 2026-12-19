const $=selector=>document.querySelector(selector)
export const seasons=['봄','여름','가을','겨울']
export function updateCompass(angle,elevation){
 const {sin,cos}=Math
 $('#north svg').style.transform='rotate('+Math.atan2(sin(angle),cos(angle)*sin(elevation))+'rad)'
}
export function mapScale(span,angle,elevation){
 updateCompass(angle,elevation)
 const m=span/innerWidth,b=[.5,1,2,5,10,20,50,100,200,500,1000].filter(n=>n/m<(innerWidth<650?73:119)).pop()||.5
 $('#scale span').textContent=b+' m';$('#bar').style.width=b/m+'px'
}

const ico=v=>'<svg viewBox="0 0 20 20"><path d="'+(v?'M4 3H8V17H4ZM12 3H16V17H12Z':'M5 3L17 10L5 17Z')+'"/></svg>'
export function showPlayback(playing,day,speed){
 $('#play').innerHTML=ico(playing);$('#dayPlay').innerHTML=ico(day)
 $('#play').ariaLabel=!playing?'이동 재생':'이동 일시정지';$('#dayPlay').ariaLabel=day?'타임랩스 정지':'타임랩스 재생'
 $('#rate').textContent=speed+'×'
}

export function nextDayDuration(duration){
 const ds=[120,60,30,300,600];duration=ds[(ds.indexOf(duration)+1)%5]
 $('#speed').innerHTML='<span>하루</span>'+(duration<60?'30초':duration/60+'분')
 return duration
}
export function updateTime(time,lat,dec){
 const PI=Math.PI
 const arc=Math.acos(-Math.tan(lat)*Math.tan(dec))*720/PI
 const dawn=(752-arc)/14.4,dusk=(752+arc)/14.4
 $('#time').style.background='linear-gradient(90deg,#23395e,#58698f '+(dawn-4)+'%,#ffb66c '+dawn+'%,#b1d8df '+(dawn+9)+'%,#83c2db 53%,#f9d895 '+(dusk-6)+'%,#ec855b '+dusk+'%,#415277 '+(dusk+5)+'%,#243657)'
 $('#time').setAttribute('aria-valuetext',(time/60|0)+'시 '+(time%60)+'분')
 $('#time').value=time;$('output').value=[time/60|0,time%60].map(a=>String(a).padStart(2,'0')).join(':')
}
export function seasonButtons(change){
 $('#seasons').replaceChildren()
 const buttons=seasons.map((n,k)=>{
  const b=document.createElement('button')
  b.id='s'+k;b.textContent=n
  b.onclick=()=>change(k)
  b.insertAdjacentHTML('afterbegin','<i style="--s:'+['#ef9fb6','#6abb79','#ef883d','#99cbe4'][k]+'"></i>')
  $('#seasons').append(b)
  return b
 })
 return k=>{
  document.body.style.setProperty('--active',['#693d4d','#195340','#873e23','#345679'][k])
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===k))
 }
}

export function saveScene(cv,name,overlays=[],withLabels=true){
 const body=document.body
 const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const ctx=c.getContext('2d')
 const g=ctx.createLinearGradient(0,0,0,c.height);g.addColorStop(0,body.classList.contains('night')?'#101929':'#c6d6d9');g.addColorStop(1,body.classList.contains('night')?'#263551':'#f2eee5');ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height)
 ctx.drawImage(cv,0,0)
 for(const layer of overlays)if(!layer.hidden)ctx.drawImage(layer,0,0)
 if(withLabels){
  ctx.save();ctx.scale(cv.width/innerWidth,cv.height/innerHeight)
  for(const node of document.querySelectorAll('#labels>*:not([hidden])')){
   const b=node.getBoundingClientRect(),style=getComputedStyle(node)
   const len=parseFloat(style.getPropertyValue('--line'))||15,angle=parseFloat(style.getPropertyValue('--angle'))||0
   const cx=b.left+b.width/2,cy=style.getPropertyValue('--anchor').trim()==='0%'?b.top:b.bottom
   ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx-Math.sin(angle)*len,cy+Math.cos(angle)*len)
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
   ctx.fillStyle=getComputedStyle(node).backgroundColor;ctx.beginPath();ctx.roundRect(b.left,b.top,b.width,b.height,8);ctx.fill()
   ctx.fillStyle='white';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(node.textContent,b.left+b.width/2,b.top+b.height/2+4)
  }
  ctx.restore()
 }
 c.toBlob(blob=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name+'-'+$('output').value.replace(':','-')+'.png'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 })
}

export const groups=['주요 명소','동네 가게','공원','가로수','화장실','편의점','교통','자전거','공공시설']
const storageKey='mangwon-labels-v1'
export function labelSelection(){
 let saved
 try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
 return new Set(Array.isArray(saved)?groups.filter(g=>saved.includes(g)):groups.slice(0,3))
}
export function labelDialog(panel,enabled,onChange){
 const dlg=$('dialog')
 const action=(parent,text,fn,id)=>{
  const b=document.createElement('button');b.id=id;b.textContent=text;b.onclick=fn;parent.append(b);return b
 }
 panel.innerHTML='<h2>지도 라벨</h2><p>표시할 항목을 선택하세요. 확대하면 겹쳐 있던 이름과 가로수 수종이 더 보입니다.</p><div id="switches"></div><div class="quick"></div>'
 const controls=groups.map((kind,i)=>action($('#switches'),kind,()=>{
  if(enabled.has(kind))enabled.delete(kind)
  else enabled.add(kind)
  persist()
 },'layer'+i))
 function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify([...enabled]))}catch{}
  reflect();onChange()
 }
 function reflect(){
  controls.forEach((b,i)=>{
   const checked=enabled.has(groups[i])
   b.setAttribute('aria-pressed',checked)
   b.textContent=groups[i]+(checked?' ✓':'')
  })
 }
 action($('.quick'),'모두 끄기',()=>{enabled.clear();persist()},'none')
 action($('.quick'),'기본값',()=>{enabled.clear();groups.slice(0,3).forEach(k=>enabled.add(k));persist()},'defaults')
 action($('.quick'),'지도 보기',()=>dlg.close(),'apply')
 reflect();dlg.showModal()
}

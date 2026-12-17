import {lockPageZoom} from './page-zoom.js'
import {seoulLayers} from './seoul-layers.js'
import {regions,radius,bounds} from './regions.js'

lockPageZoom(window)
const $=q=>document.querySelector(q)
const {cols,rows,west,north}=bounds(radius)
const port=$('#port'),map=$('#map'),field=$('#query'),status=$('#status')
const credits=$('.note').cloneNode(true)
credits.className='credits'
$('main').append(credits)
const current=regions.find(t=>t.id===location.hash.slice(1))||regions.find(t=>t.id==='c')
const ordered=[...regions].sort((a,b)=>a.z-b.z||a.x-b.x)
const route=q=>'./atlas.html#'+q.id
const major=['c','x4z0','x9z2','x-5z0','x7z-6','x-5z-5','x3z6','x6z3','x-2z3','x10z-3']
const labels=new Set([...major,'x-5z-8','x-2z-7','x2z-6','x5z-7','x11z-7','x1z-4','x4z-4','x8z-4','x-3z-2','x3z-1','x6z-2','x12z0','x7z0','x-4z2','se','x3z2','x10z4','x1z4','x-5z5','x-1z6','x7z7','x11z7'])
const shortcuts=['c','x3z-1','x4z0','se','x6z3','x9z2','e','x-5z0']
$('#summary').textContent=regions.length+'개 구역 · 한 칸 2 × 2 km'
$('#back').href=route(current)
$('#back strong').textContent=current.name
map.style.gridTemplateColumns='repeat('+cols+',1fr)'
map.style.gridTemplateRows='repeat('+rows+',1fr)'
const cells=new Map()
let active,notice=''
function highlight(q){
 active?.classList.remove('preview')
 active=cells.get(q?.id)
 active?.classList.add('preview')
 status.textContent=q?q.name+' · 3D 보기 ↗':notice
}
function link(q){
 const a=document.createElement('a')
 a.href=route(q)
 a.dataset.id=q.id
 a.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(q)}
 a.onpointerleave=()=>highlight()
 a.onfocus=()=>highlight(q)
 a.onblur=()=>highlight()
 return a
}
function tabTo(cell){
 map.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1')
 cell.tabIndex=0
 cell.focus()
}
for(const q of ordered){
 const cell=link(q),x=q.x/2000+west,z=q.z/2000+north
 cell.className='cell'
 cell.style.gridArea=(z+1)+' / '+(x+1)
 cell.ariaLabel=q.name+' 3D 보기'
 cell.tabIndex=q===current?0:-1
 if(q===current)cell.setAttribute('aria-current','location')
 if(!z)cell.classList.add('first')
 if(x===0||x===cols-1)cell.classList.add(x?'east':'west')
 if(major.includes(q.id))cell.classList.add('major')
 if(labels.has(q.id))cell.classList.add('label')
 const tag=document.createElement('span');tag.textContent=q.name;cell.append(tag)
 cell.onkeydown=e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
  if(!delta)return
  e.preventDefault()
  const i=x+delta[0],j=z+delta[1]
  if(i>=0&&i<cols&&j>=0&&j<rows)tabTo(map.children[j*cols+i])
 }
 map.append(cell);cells.set(q.id,cell)
}
const zoomLayers=seoulLayers($,map,cols,rows)
const compact=s=>s.replace(/\s/g,'')
function search(){
 const text=compact(field.value)
 const hits=text?ordered.filter(t=>compact(t.name).includes(text)):shortcuts.map(id=>regions.find(t=>t.id===id))
 $('#heading').textContent=text?'검색 결과 '+hits.length+'곳':'주요 구역'
 $('.places').replaceChildren(...hits.map(q=>{
  const a=link(q);a.textContent=q.name;return a
 }))
 for(const q of ordered)cells.get(q.id).classList.toggle('match',!!text&&hits.includes(q))
 notice=text?(hits.length?hits.length+'개 구역 일치':'일치하는 구역 없음'):'칸을 선택해 3D로 이동'
 highlight()
 if(text&&hits.length&&level)center(cells.get(hits[0].id))
}
field.oninput=search
field.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&field.value.trim())$('.places a')?.click()
}

// A single background and grid share the same coordinates at every zoom.
let level=0
function center(cell){
 port.scrollLeft=cell.offsetLeft+cell.offsetWidth/2-port.clientWidth/2
 port.scrollTop=cell.offsetTop+cell.offsetHeight/2-port.clientHeight/2
}
function size(){
 const base=Math.min(port.clientWidth/cols,port.clientHeight/rows)
 const side=level?Math.max(46,base*1.6)*1.55**(level-1):base
 map.style.width=side*cols+'px'
 map.style.height=side*rows+'px'
 zoomLayers(level)
 $('#less').disabled=!level
 $('#more').disabled=level===3
}
function zoom(next,x=port.clientWidth/2,y=port.clientHeight/2){
 if(next<0||next>3)return
 const u=(port.scrollLeft+x-map.offsetLeft)/map.offsetWidth
 const v=(port.scrollTop+y-map.offsetTop)/map.offsetHeight
 level=next;size()
 port.scrollLeft=u*map.offsetWidth+map.offsetLeft-x
 port.scrollTop=v*map.offsetHeight+map.offsetTop-y
}
$('#fit').onclick=()=>zoom(0)
$('#less').onclick=()=>zoom(level-1)
$('#more').onclick=()=>{
 zoom(level+1)
 if(level===1)center(map.querySelector('.match')||cells.get(current.id))
}
new ResizeObserver(size).observe(port)
let lastWheel=-Infinity
port.onwheel=e=>{
 if(e.ctrlKey||e.metaKey||!e.deltaY)return
 e.preventDefault()
 if(e.timeStamp-lastWheel<180)return
 lastWheel=e.timeStamp
 const box=port.getBoundingClientRect()
 zoom(level-Math.sign(e.deltaY),e.clientX-box.left,e.clientY-box.top)
}
let drag
port.oncontextmenu=e=>e.preventDefault()
port.addEventListener('keydown',e=>{if(e.code==='Space')e.preventDefault()})
port.onpointerdown=e=>{
 if(e.pointerType!=='mouse'||![0,2].includes(e.button))return
 drag={x:e.clientX,y:e.clientY,left:port.scrollLeft,top:port.scrollTop,moved:false}
}
port.onpointermove=e=>{
 if(!drag||!(e.buttons&3))return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true;port.setPointerCapture(e.pointerId)
 port.scrollLeft=drag.left-dx;port.scrollTop=drag.top-dy
}
port.ondragstart=e=>e.preventDefault()
port.onpointerup=port.onpointercancel=()=>{drag=null}
search()

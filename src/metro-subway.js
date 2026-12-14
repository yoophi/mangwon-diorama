import {railPath} from './rail-path.js'
import {routes,stations} from './subway.js'

// Draw shared track once, with one parallel stripe per service. Canonical
// endpoint order keeps opposite route directions in the same group.
export function network(routes){
 const links=new Map(),stops=new Set()
 for(const route of routes)for(const path of route.paths){
  for(const [i,q] of path.entries()){
   stops.add(q)
   if(!i)continue
   const p=path[i-1],[a,b]=p.x<q.x||p.x===q.x&&p.z<q.z?[p,q]:[q,p]
   // Only combine services whose tracks actually coincide.
   const {points}=railPath(route,a,b)
   const key=points.map(p=>p.x+','+p.z).join(';')
   if(!links.has(key))links.set(key,{a,b,points,colors:[]})
   links.get(key).colors.push(route.color)
  }
 }
 return {links:[...links.values()],stops:[...stops]}
}

// Both line switches control the same preference. The ride has its own
// station-name setting, independent of the main map's general labels.
function displaySettings(update){
 const visible={pin:true,lines:true,names:true}
 for(const key of Object.keys(visible)){
  const storage='metro.rail.'+key
  const buttons=document.querySelectorAll('[data-rail-toggle="'+key+'"]')
  try{visible[key]=localStorage.getItem(storage)!=='false'}catch{}
  const reflect=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',visible[key]))
  reflect()
  for(const b of buttons)b.onclick=()=>{
   visible[key]=!visible[key]
   try{localStorage.setItem(storage,String(visible[key]))}catch{}
   reflect();update()
  }
 }
 return visible
}

export function subwayOverlay($,update){
 const visibility=displaySettings(update)
 const toggle=$('#subway'),key=$('#lineKey'),summary=$('#lineChoice'),menu=$('#lineMenu')
 const query=new URLSearchParams(location.search)
 let enabled=query.get('subway')==='1',chosen,graph
 const buttons=new Map()
 function select(route,fit=false){
  chosen=route
  graph=network(route?[route]:routes)
  key.open=false
  summary.textContent=route?.name||'전체 노선'
  summary.style.setProperty('--swatch',route?.color||'linear-gradient(90deg,#0052a4 33%,#00a84d 33% 67%,#ef7c1c 67%)')
  for(const [item,b] of buttons)b.setAttribute('aria-pressed',item===route)
  // Keep a closer view if it already contains part of this line.
  if(fit&&route&&!graph.stops.some(q=>visible.has(q)))$('#home').click()
  update()
 }
 const visible=new Set()
 for(const route of [undefined,...routes]){
  const b=document.createElement('button')
  b.textContent=route?.name||'전체 노선'
  if(route)b.style.setProperty('--swatch',route.color)
  b.onclick=()=>{select(route,true);summary.focus()}
  buttons.set(route,b)
  menu.append(b)
 }
 function sync(){
  toggle.setAttribute('aria-pressed',enabled)
  key.hidden=!enabled;key.open=false
  update()
 }
 toggle.onclick=()=>{enabled=!enabled;sync()}
 document.addEventListener('pointerdown',e=>{if(!key.contains(e.target))key.open=false})
 key.onkeydown=e=>{if(e.key==='Escape'){key.open=false;summary.focus()}}
 select(routes.find(r=>r.badge===query.get('line')))
 sync()
 return {
  visibility,
  get enabled(){return enabled},
  get surface(){return enabled&&visibility.lines?graph:null},
  get single(){return !!chosen},
  reveal(q){
   if(enabled&&chosen&&!graph.stops.includes(q))select()
  },
  render(project,height,scale,show){
   if(!enabled||!show)return
   const points=new Map()
   visible.clear()
   const screen=q=>project(q.x,height(q.x,q.z),q.z)
   for(const q of stations){
    const p=screen(q)
    points.set(q,p)
    if(p[0]>=0&&p[0]<=innerWidth&&p[1]>=0&&p[1]<=innerHeight)visible.add(q)
   }
   // Favor large interchanges at city scale. At street scale the station
   // nearest the centre takes precedence, including after a search.
   const score=q=>{
    const [x,y]=points.get(q)
    return Math.hypot(x-innerWidth/2,y-innerHeight/2)-(scale<155?q.lines.length*85:0)
   }
   const labels=graph.stops.filter(q=>visible.has(q)&&(chosen||scale>=70||q.lines.length>=(scale<32?4:2)))
   const limit=scale<35?6:scale<85?11:25
   return {labels:labels.sort((a,b)=>score(a)-score(b)),limit}
  }
 }
}

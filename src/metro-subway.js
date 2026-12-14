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

function draw(ctx,graph,points,scale,single,project){
 const weight=(single?1:0)+Math.min(5,Math.max(2,scale/32))
 ctx.lineCap=ctx.lineJoin='round'
 for(const {points:path,colors} of graph.links){
  const screen=path.map(p=>points.get(p)??project(p))
  // A curve can enter the viewport even when both stations are outside.
  if(screen.every(([x])=>x< -16)||screen.every(([x])=>x>innerWidth+16)||
     screen.every(([,y])=>y< -16)||screen.every(([,y])=>y>innerHeight+16))continue
  function stroke(color,width,offset){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
   for(let i=0;i<screen.length;i++){
    let [x,y]=screen[i]
    if(offset){
     const [u,v]=screen[i-1]||screen[i],[r,s]=screen[i+1]||screen[i]
     const scale=offset/(Math.hypot(r-u,s-v)||1)
     x+=(v-s)*scale;y+=(r-u)*scale
    }
    if(i)ctx.lineTo(x,y)
    else ctx.moveTo(x,y)
   }
   ctx.stroke()
  }
  stroke('#ffffffee',weight*colors.length+2,0)
  colors.forEach((c,i)=>stroke(c,weight,(i-(colors.length-1)/2)*weight))
 }
 for(const q of graph.stops){
  const [x,y]=points.get(q)
  if(x< -10||x>innerWidth+10||y< -10||y>innerHeight+10)continue
  const transfer=q.lines.length>1
  if(scale<16&&!single&&!transfer)continue
  ctx.beginPath()
  ctx.arc(x,y,weight*(transfer?1.24:.87),0,Math.PI*2)
  ctx.fillStyle='white';ctx.fill()
  ctx.strokeStyle=transfer?'#1c363d':q.lines[0].color
  ctx.lineWidth=weight*.45+.55;ctx.stroke()
 }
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
 const canvas=$('#tracks'),ctx=canvas.getContext('2d')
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
  if(!enabled)canvas.hidden=true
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
  reveal(q){
   if(enabled&&chosen&&!graph.stops.includes(q))select()
  },
  render(project,height,scale,show){
   canvas.hidden=!enabled||!show||!visibility.lines
   if(!enabled||!show)return
   const ratio=Math.min(devicePixelRatio,2)
   const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.setTransform(ratio,0,0,ratio,0,0)
   ctx.clearRect(0,0,innerWidth,innerHeight)
   const points=new Map()
   visible.clear()
   const screen=q=>project(q.x,height(q.x,q.z),q.z)
   for(const q of stations){
    const p=screen(q)
    points.set(q,p)
    if(p[0]>=0&&p[0]<=innerWidth&&p[1]>=0&&p[1]<=innerHeight)visible.add(q)
   }
   if(visibility.lines)draw(ctx,graph,points,scale,!!chosen,screen)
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

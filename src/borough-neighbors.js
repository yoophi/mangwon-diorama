import {boroughs,boroughLink} from './boroughs.js'

// Rings in the dissolved boundary file share exact vertices, in reverse order.
// A single common vertex is not a border.
function edges(q,visit){
 for(const ring of q.rings)for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length]
  if(a[0]!==b[0]||a[1]!==b[1])visit([a,b].sort().join('|'),a,b)
 }
}
export function adjacentBoroughs(gu,all=boroughs){
 const border=new Set()
 edges(gu,key=>border.add(key))
 return all.filter(q=>{
  if(q===gu)return false
  let shared=false
  edges(q,key=>{if(border.has(key))shared=true})
  return shared
 })
}

function outline(q,seen){
 const path=new Path2D()
 let last
 edges(q,(key,a,b)=>{
  if(seen.has(key))return
  seen.add(key)
  if(last!==a)path.moveTo(...a)
  path.lineTo(...b)
  last=b
 })
 return path
}

function polygon(q){
 const path=new Path2D()
 for(const ring of q.rings){
  path.moveTo(...ring[0])
  for(const p of ring)path.lineTo(...p)
  path.closePath()
 }
 return path
}

export function neighborMap(gu,canvas,background,labels,panning,height){
 const ctx=background.getContext('2d')
 const hit=document.createElement('canvas').getContext('2d')
 const seen=new Set(),base=polygon(gu)
 const items=adjacentBoroughs(gu).map(q=>{
  const link=document.createElement('a')
  link.textContent=q.name
  link.hidden=true
  link.draggable=false
  let start
  link.addEventListener('pointerdown',e=>{start=e})
  link.addEventListener('click',e=>{
   if(e.detail&&start&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>5)e.preventDefault()
  })
  labels.append(link)
  const item={q,link,area:polygon(q),lines:outline(q,seen)}
  for(const event of ['focus','pointerenter'])link.addEventListener(event,()=>highlight(item))
  for(const event of ['blur','pointerleave'])link.addEventListener(event,()=>highlight(null))
  return item
 })
 let active=null,press,last,front,top,walls
 function draw(){
  const dark=document.body.classList.contains('night')
  ctx.clearRect(0,0,innerWidth,innerHeight)
  ctx.fillStyle=dark?'#daffff0a':'#faffff29'
  for(const item of items)ctx.fill(item.shape,'evenodd')
  ctx.setLineDash([6,5])
  ctx.lineWidth=1.5
  ctx.strokeStyle=dark?'#adced5aa':'#426e70aa'
  for(const item of items)ctx.stroke(item.border)
  if(active){
   ctx.fillStyle=dark?'#65e0cb26':'#19857821'
   ctx.strokeStyle=dark?'#96ffed':'#12665f'
   ctx.lineWidth=2.2
   ctx.fill(active.shape,'evenodd')
   ctx.stroke(active.shape)
  }
 }
 function highlight(item){
  if(item===active)return
  active?.link.classList.remove('active')
  active=item
  active?.link.classList.add('active')
  canvas.classList.toggle('over-neighbor',!!active)
  draw()
 }
 function pick(x,y){
  if(!front||hit.isPointInPath(front,x,y,'evenodd')||hit.isPointInStroke(front,x,y)||
   hit.isPointInPath(top,x,y,'evenodd')||hit.isPointInPath(walls,x,y))return null
  return items.find(i=>hit.isPointInPath(i.shape,x,y,'evenodd'))||
   items.find(i=>hit.isPointInStroke(i.shape,x,y))||null
 }
 const moved=e=>Math.hypot(e.clientX-press.x,e.clientY-press.y)>5
 canvas.addEventListener('pointerdown',e=>{
  press=e.isPrimary&&e.button===0&&!panning()&&!e.ctrlKey&&!e.shiftKey&&!e.metaKey?
   {x:e.clientX,y:e.clientY,item:pick(e.clientX,e.clientY)}:null
 })
 canvas.addEventListener('pointermove',e=>{
  if(press&&moved(e))press=null
  highlight(!e.buttons&&e.pointerType==='mouse'?pick(e.clientX,e.clientY):null)
 })
 canvas.addEventListener('pointerleave',()=>highlight(null))
 canvas.addEventListener('pointercancel',()=>{press=null})
 canvas.addEventListener('click',e=>{
  const item=press?.item
  if(item&&!moved(e)&&!panning()&&item===pick(e.clientX,e.clientY))location.assign(item.link.href)
  press=null
 })
 // Project the flat outlines onto the bottom of the diorama. Reserve the
 // raised top edge too so a click on the terrain cannot select the far side.
 return (view,bottom)=>{
  const {x,y,z,a,e,span}=view,w=innerWidth,h=innerHeight
  const key=[x,y,z,a,e,span,w,h,devicePixelRatio,document.body.classList.contains('night')].join()
  if(key===last)return
  last=key
  const dpr=Math.min(devicePixelRatio,2)
  if(background.width!==Math.round(w*dpr)||background.height!==Math.round(h*dpr)){
   background.width=Math.round(w*dpr);background.height=Math.round(h*dpr)
   ctx.scale(dpr,dpr)
  }
  const k=w/span,c=Math.cos(a),s=Math.sin(a),t=k*Math.sin(e),dy=k*Math.cos(e)
  const matrix=new DOMMatrix([c*k,s*t,-s*k,c*t,w/2-k*(x*c-z*s),h/2-t*(x*s+z*c)+dy*(y-bottom)])
  const project=path=>{
   const shape=new Path2D()
   shape.addPath(path,matrix)
   return shape
  }
  front=project(base)
  hit.lineWidth=12
  top=new Path2D()
  walls=new Path2D()
  for(const ring of gu.rings){
   let prev
   for(const [u,v] of [...ring,ring[0]]){
    const p=matrix.transformPoint({x:u,y:v})
    const high=p.y-dy*(height(u,v)-bottom)
    top.lineTo(p.x,high)
    const next={x:p.x,y:p.y,high}
    if(prev){
     const [l,r]=prev.x<p.x?[prev,next]:[next,prev]
     walls.moveTo(l.x,l.y);walls.lineTo(l.x,l.high)
     walls.lineTo(r.x,r.high);walls.lineTo(r.x,r.y);walls.closePath()
    }
    prev=next
   }
   top.closePath()
  }
  const occupied=[]
  for(const item of items){
   const {q,link}=item
   link.href=boroughLink(q,view)
   item.shape=project(item.area)
   item.border=project(item.lines)
   const center=matrix.transformPoint({x:q.x,y:q.z})
   const point=labelPoint(w,h,center,q,matrix,(x,y)=>hit.isPointInPath(item.shape,x,y,'evenodd')&&
    !hit.isPointInPath(top,x,y,'evenodd')&&!hit.isPointInPath(walls,x,y)&&!occupied.some(p=>Math.abs(x-p.x)<50&&Math.abs(y-p.y)<25))
   link.hidden=!point
   if(point){
    occupied.push(point)
    link.style.left=point.x+'px';link.style.top=point.y+'px'
   }
  }
  draw()
 }
}

// Keep partially visible neighbors reachable without pinning labels over
// the current district. Hide a label if the visible strip is too narrow.
function labelPoint(w,h,center,q,matrix,inside){
 const corners=[q.left,q.right].flatMap(x=>[q.north,q.south].map(y=>matrix.transformPoint({x,y})))
 const xs=corners.map(p=>p.x),ys=corners.map(p=>p.y)
 const left=Math.max(44,Math.min(...xs)+32),right=Math.min(w-44,Math.max(...xs)-32)
 const pad=w<=730?12:Math.min(36,w*.03)
 const top=Math.max(117+pad,Math.min(...ys)+15),bottom=Math.min(h-(w<=730?146:82+pad),Math.max(...ys)-15)
 if(left>right||top>bottom)return
 const fits=(x,y)=>inside(x,y)&&inside(x-32,y)&&inside(x+32,y)&&inside(x,y-15)&&inside(x,y+15)
 const x=Math.max(left,Math.min(right,center.x)),y=Math.max(top,Math.min(bottom,center.y))
 if(fits(x,y))return {x,y}
 let best,distance=Infinity
 for(let a=left;a<=right;a+=28)for(let b=top;b<=bottom;b+=24){
  const d=(x-a)**2+(y-b)**2
  if(d<distance&&fits(a,b)){best={x:a,y:b};distance=d}
 }
 return best
}

import * as T from 'three'
import {left,north} from './metro-grid.js'

const key=(x,z)=>Math.floor(x/500)*1024+Math.floor(z/500)
const storage='seoul-education-areas'
let overlay

// Split at grid lines, including the diagonal of each rendered terrain quad.
function split(a,b,step,visit,diagonal=false){
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z
 const cuts=[1]
 function axis(u,d){
  for(let i=Math.floor(Math.min(u,u+d)/step)+1;i*step<Math.max(u,u+d);i++)
   cuts.push((i*step-u)/d)
 }
 axis(x,dx);axis(z,dz)
 if(diagonal)axis(x+z,dx+dz)
 let prev=a
 for(const t of cuts.sort((u,v)=>u-v)){
  const next=t===1?b:[x+dx*t,z+dz*t]
  if(Math.hypot(next[0]-prev[0],next[1]-prev[1])>1e-6)visit(prev,next)
  prev=next
 }
}

export function educationIndex({areas,edges}){
 const cells=new Map()
 function cell(x,z){
  const id=key(x,z)
  if(!cells.has(id))cells.set(id,{areas:[],edges:[],walls:[]})
  return cells.get(id)
 }
 // Keep full rings for even-odd fill and continuous dash phase across tiles.
 function insert(points,field,item){
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  const right=Math.max(...xs)+3,south=Math.max(...zs)+3
  for(let x=Math.floor((Math.min(...xs)-3)/500)*500;x<=right;x+=500)
   for(let z=Math.floor((Math.min(...zs)-3)/500)*500;z<=south;z+=500)
    cell(x,z)[field].push(item)
 }
 for(const rings of areas)insert(rings[0],'areas',rings)
 for(const line of edges){
  insert(line,'edges',line)
  for(let i=1;i<line.length;i++)split(line[i-1],line[i],500,(a,b)=>{
   cell((a[0]+b[0])/2,(a[1]+b[1])/2).walls.push([a,b])
  })
 }
 return {areas,edges,cells}
}

// Paint on the actual terrain texture, below buildings and tree canopies.
export function paintEducation(ctx,q,d){
 if(!overlay)return
 const data=d?overlay.cells.get(key(q.x+d.x,q.z+d.z)):overlay
 if(!data)return
 ctx.save()
 if(q)ctx.translate(-q.x,-q.z)
 const px=1/ctx.getTransform().a
 ctx.fillStyle='rgba(41,202,112,0.34)'
 for(const rings of data.areas){
  ctx.beginPath()
  for(const ring of rings){
   ctx.moveTo(...ring[0])
   for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i])
   ctx.closePath()
  }
  ctx.fill('evenodd')
 }
 ctx.lineCap='butt';ctx.lineJoin='round'
 ctx.lineWidth=Math.max(1.3,px*1.4)
 ctx.strokeStyle='#007441'
 const dash=Math.max(4,px*3)
 ctx.setLineDash([dash,dash*.65])
 ctx.beginPath()
 for(const line of data.edges){
  ctx.moveTo(...line[0])
  for(let i=1;i<line.length;i++)ctx.lineTo(...line[i])
 }
 ctx.stroke()
 if(px<2){
  ctx.lineWidth=Math.max(.6,px*.7)
  ctx.strokeStyle='#47ed92'
  ctx.stroke()
 }
 ctx.restore()
}

export function appendWalls(vertices,lines,g,x,z){
 const {width,widthSegments:n,heightSegments:m}=g.parameters
 const step=width/n,pos=g.attributes.position
 function height([u,v]){
  u=(u-x)/step;v=(v-z)/step
  const i=Math.max(0,Math.min(n-1,Math.floor(u))),j=Math.max(0,Math.min(m-1,Math.floor(v)))
  const a=j*(n+1)+i,b=a+n+1
  u-=i;v-=j
  return u+v<=1?pos.getY(a)*(1-u-v)+pos.getY(a+1)*u+pos.getY(b)*v:
   pos.getY(b+1)*(u+v-1)+pos.getY(b)*(1-u)+pos.getY(a+1)*(1-v)
 }
 function quad(a,b){
  const h=height(a),k=height(b)
  const A=[a[0],h,a[1]],B=[b[0],k,b[1]],C=[a[0],h+1,a[1]],D=[b[0],k+1,b[1]]
  vertices.push(...A,...B,...C,...C,...B,...D)
 }
 for(const [a,b] of lines)split(a,b,step,quad,true)
}

// One transparent draw call. Rebuild only when the visible floor meshes or
// their stitched edges change. A 500 m seam never creates a new wall.
export function educationWalls(scene,ground){
 let mesh,last
 return (enabled,cells,floors)=>{
  if(!enabled||!overlay){
   if(mesh){
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()
    mesh=last=null
   }
   return
  }
  const parts=new Map()
  if(cells){
   for(const p of cells){
    const lines=overlay.cells.get(key(p.x,p.z))?.walls
    if(!lines?.length)continue
    const g=floors.get(p)?.geometry
    parts.set(lines,{g,version:g?.attributes.position.version,x:p.x,z:p.z})
   }
  }
  if(last&&last.full===!cells&&last.parts.size===parts.size){
   let unchanged=true
   for(const [lines,{g,version}] of parts){
    const old=last.parts.get(lines)
    if(!old||g!==old.g||version!==old.version){unchanged=false;break}
   }
   if(unchanged)return
  }
  last={parts,full:!cells}
  const vertices=[]
  if(!cells){
   for(const {walls} of overlay.cells.values())appendWalls(vertices,walls,ground.geometry,left,north)
  }else for(const [lines,{g,x,z}] of parts)
   appendWalls(vertices,lines,g||ground.geometry,g?x:left,g?z:north)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  if(!mesh){
   const material=new T.MeshBasicMaterial({color:0x10ae67,side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false})
   material.forceSinglePass=true
   mesh=new T.Mesh(geometry,material)
   mesh.name='education-walls'
   scene.add(mesh)
  }else{
   mesh.geometry.dispose()
   mesh.geometry=geometry
  }
  mesh.visible=!!vertices.length
 }
}

export function educationControl(input,layers,repaint){
 const checkbox=input.type==='checkbox'
 const reflect=()=>{
  if(checkbox)input.checked=!!layers.education
  else input.setAttribute('aria-pressed',String(!!layers.education))
 }
 async function show(active){
  if(active&&!overlay){
   input.disabled=true
   try{
    overlay=educationIndex((await import('./education-areas.json')).default)
   }catch(error){
    console.error(error)
    input.title='교육기관 영역을 불러오지 못했습니다. 다시 시도해 주세요.'
    reflect()
    return
   }finally{input.disabled=false}
  }
  layers.education=active
  try{sessionStorage.setItem(storage,active?'1':'0')}catch{}
  reflect()
  repaint()
 }
 input[checkbox?'onchange':'onclick']=()=>show(checkbox?input.checked:!layers.education)
 reflect()
 try{if(sessionStorage.getItem(storage)==='1')show(true)}catch{}
}

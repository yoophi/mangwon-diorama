// © OpenStreetMap contributors. KICT total widths apportioned per axis,
// then OSM widths, then estimates from lanes. All segments and queries are in world metres.
import * as T from 'three'
import ways from './elevated-data.json' with {type:'json'}
import {riverSites} from './han-crossings.js'
import {gangnamOrigin} from './city-sites.js'

const bins=new Map(),tile=125
const key=(x,z)=>x*1024+z
export const origin=q=>q.id==='gangnam'?gangnamOrigin:[q.x,q.z]
export const flyovers=[]
function index(a,b,width,river=false){
 const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,len=Math.hypot(dx,dz)
 if(len<.05)return
 const pad=width/2+16
 const row={x,y,z,dx,dz,dy:b[1]-y,len,width,river}
 for(let i=Math.floor((Math.min(x,b[0])-pad)/tile);i<=Math.floor((Math.max(x,b[0])+pad)/tile);i++)
  for(let j=Math.floor((Math.min(z,b[2])-pad)/tile);j<=Math.floor((Math.max(z,b[2])+pad)/tile);j++){
   const k=key(i,j)
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(row)
  }
 return row
}
for(const [name,reported,lanes,layer,p,,span] of ways){
 const width=reported||lanes*3.25+1.4
 let spacing=span?span/2:0,prev
 for(let i=1;i<p.length;i++){
  const row=index(p[i-1],p[i],width)
  if(!row)continue
  spacing+=row.len
  const pier=spacing>=(span||31)
  const pierT=span?1-(spacing-span)/row.len:.5
  if(pier)spacing=span?spacing-span:0
  // Share the offset of a bend at both ends even across 500 m cells.
  const nx=-row.dz/row.len,nz=row.dx/row.len
  row.start=row.end=[nx,nz]
  if(prev){
   const [u,v]=prev.end
   const d=Math.max(.65,1+u*nx+v*nz)
   row.start=prev.end=[(nx+u)/d,(nz+v)/d]
  }
  prev=row
  Object.assign(row,{name,lanes,layer,pier,pierT})
 }
}
const named=new Set()
for(const [name,,,,p] of ways){
 if(!name.includes('고가')||named.has(name))continue
 const [x,y,z]=p[Math.floor(p.length/2)]
 named.add(name)
 flyovers.push({name,x,y,z,alias:'고가도로 고가차도',region:'고가도로',poi:true,viaduct:true})
}
for(const s of riverSites){
 if(!s.lanes)continue
 let prev
 const n=Math.ceil(s.line.length/22)
 for(let j=0;j<=n;j++){
  const t=s.line.length*j/n,[x,z]=s.line.at(t),p=[x,s.altitude(t),z]
  if(prev)index(prev,p,s.deckWidth,true)
  prev=p
 }
}

// Match heading as well as distance, so traffic passing beneath a flyover
// stays at grade. Return the elevation and grade along the vehicle direction.
export function deckAt(x,z,c,s,margin=0,level){
 if(level===0)return
 const list=bins.get(key(Math.floor(x/tile),Math.floor(z/tile)))
 if(!list)return
 let nearest,score=Infinity
 for(const r of list){
  if(level>0&&!r.river&&level!==r.layer)continue
  const {dx,dz,len,width}=r,dot=(dx*c+dz*s)/len
  if(Math.abs(dot)<.92)continue
  const u=x-r.x,v=z-r.z,t=Math.max(0,Math.min(1,(dx*u+dz*v)/(len*len)))
  const d=(u-t*dx)**2+(v-t*dz)**2
  if(d>(width/2+(r.river?margin:0))**2||d>=score)continue
  score=d
  nearest={y:r.y+r.dy*t,grade:r.dy*dot/len,river:r.river}
 }
 return nearest
}
const surfaceCache=new WeakMap()
export function groundRoads(q,roads){
 if(surfaceCache.has(roads))return surfaceCache.get(roads)
 const [x,z]=origin(q),out=[]
 let changed=false
 for(const row of roads){
  if(row[8]===0){out.push(row);continue}
  const [p,...tags]=row
  let run=[],split=false
  const parts=[]
  for(let i=1;i<p.length;i++){
   const [u,v]=p[i-1],dx=p[i][0]-u,dz=p[i][1]-v,len=Math.hypot(dx,dz)
   if(len===0)continue
   const n=Math.ceil(len/12)
   for(let j=0;j<n;j++){
    const t=(j+.5)/n
    const hit=deckAt(x+u+t*dx,z+v+t*dz,dx/len,dz/len,row[1]<=3.5?15:6,row[8])
    if(hit&&(hit.river||row[1]>=4)){
     if(run.length)parts.push([run,...tags])
     run=[];split=true
    }else{
     if(!run.length)run.push([u+j/n*dx,v+j/n*dz])
     run.push([u+(j+1)/n*dx,v+(j+1)/n*dz])
    }
   }
  }
  if(!split)out.push(row)
  else{
   if(run.length)parts.push([run,...tags])
   out.push(...parts);changed=true
  }
 }
 const result=changed?out:roads
 surfaceCache.set(roads,result)
 return result
}

// Batch one mesh per active cell, including the slab's underside, sides,
// guardrails, stripes, pier caps and columns.
export function elevatedModel(q,d,coarse=false){
 const [x,z]=origin(q)
 const x0=x+(d?d.x:-1000),z0=z+(d?d.z:-1000),size=d?500:2000
 const positions=[],colors=[],indices=[],rgb=new T.Color()
 function face(a,b,c,e,tint){
  const i=positions.length/3
  positions.push(...a,...b,...c,...e)
  rgb.set(tint)
  for(let k=0;k<4;k++)colors.push(rgb.r,rgb.g,rgb.b)
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 const done=new Set()
 for(let i=Math.floor(x0/tile);i<Math.ceil((x0+size)/tile);i++)
  for(let j=Math.floor(z0/tile);j<Math.ceil((z0+size)/tile);j++)
   for(const r of bins.get(key(i,j))||[]){
    if(r.river||done.has(r))continue
    const mx=r.x+r.dx/2,mz=r.z+r.dz/2
    if(mx<x0||mx>=x0+size||mz<z0||mz>=z0+size)continue
    done.add(r)
    const {dx,dz,dy,len,width,lanes,start,end}=r,w=width/2
    const pt=(t,u,y)=>[r.x-x+t*dx+u*(start[0]+(end[0]-start[0])*t),
     r.y+t*dy+y,r.z-z+t*dz+u*(start[1]+(end[1]-start[1])*t)]
    const strip=(u,h,v,k,c)=>{
     face(pt(0,u,h),pt(1,u,h),pt(1,v,k),pt(0,v,k),c)
    }
    strip(-w,0,w,0,0x505b65)
    strip(w,-1.4,-w,-1.4,0x83898b)
    for(const side of [-1,1]){
     strip(w*side,-1.4,w*side,.75,0xb7b7ac)
     if(!coarse)strip(w*side,.75,(w-.28)*side,.75,0xe4e1d5)
    }
    if(!coarse)for(let k=1;k<lanes;k++){
     const v=width*k/lanes-w
     strip(v-.075,.046,v+.075,.046,0xd6d7cb)
    }
    if(!r.pier)continue
    function column(u,v,top,bottom){
     const a=r.pierT-1.1/len,b=r.pierT+1.1/len
     const ring=[[a,u],[a,v],[b,v],[b,u]]
     for(let k=0;k<4;k++){
      const p=ring[k],next=ring[(k+1)%4]
      face(pt(...p,top),pt(...next,top),pt(...next,bottom),pt(...p,bottom),0xbab8ae)
     }
    }
    column(-w*.3,w*.3,-1,-38)
    if(!coarse)column(-w*.85,w*.85,-1.25,-2.35)
   }
 if(!positions.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='elevated-roads';mesh.castShadow=mesh.receiveShadow=true
 return mesh
}

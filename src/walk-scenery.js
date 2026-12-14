import {bridges,structures} from './walk-structures.js'
import * as T from 'three'
import context from './walk-context.json' with {type:'json'}
import {clip,pavementHeight} from './metro-markings.js'

// Visual treatments, not surveyed paving types. Side and road classifications
// come from the actual playback polyline (scripts/walk-survey.py).
const styles={
 yeonnam:['brick',0xe3c49f,.32],
 cheonggye:['slab',0xc8c4b6,.18],
 'seoul-forest':['gravel',0xe9cc9f,.44],
 jeongdong:['slab',0xc7b5a2,.16],namsan:['gravel',0xb6b39e,.34],
 yeouido:['slab',0xe3d4ba,.14],naksan:['slab',0xcdba98,.23],
 seonyudo:['brick',0xd1b598,.46],banpo:['gravel',0xd69b80,.14],
 metasequoia:['gravel',0xd6b785,.32],gyeongchun:['ties',0xc6ac8c,.36],
 rose:['brick',0xe4c4b2,.48],samcheong:['gravel',0xc4a679,.38],
 cheongwadae:['slab',0xcebba3,.18],yangjae:['gravel',0xcd9078,.22],
 noeul:['gravel',0xd8c29b,.16],seongnae:['slab',0xd4907a,.27],
 ttukseom:['brick',0xddc3a0,.24],hongje:['slab',0xd3bda9,.19],
 nanji:['gravel',0xd8b484,.74],jangan:['brick',0xf0d1b4,.21]
}
const cache=new WeakMap()
const hash=n=>{const x=Math.sin(n*47.37+3.51)*43758.5453;return x-Math.floor(x)}
function stations(course){
 if(cache.has(course))return cache.get(course)
 const runs=context[course.id],rows=[],{trail}=course
 let i=0
 for(let m=0;m<trail.length+1;m++){
  const at=Math.min(m,trail.length)
  while(i+1<runs.length&&at>=runs[i+1][0])i++
  const p=trail.sample(at,2)
  rows.push({...p,m:at,code:runs[i][1],nx:-Math.sin(p.heading),nz:Math.cos(p.heading)})
  if(at===trail.length)break
 }
 cache.set(course,rows)
 return rows
}

// A repeating 2.4 x 4 m material. Absolute route distance keeps joints in
// phase across independent chunks. Mipmaps limit shimmer along the horizon.
function paving(pattern){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=512
 const ctx=canvas.getContext('2d')
 function rect(x,y,w,h,c){
  ctx.fillStyle='rgb('+[c,c,c].join(',')+')'
  ctx.fillRect(x,y,w,h)
 }
 rect(0,0,256,512,185)
 const [w,h]=pattern==='brick'?[56,32]:pattern==='slab'?[112,64]:[256,512]
 for(let y=0;y<512;y+=h)for(let x=16-(y/h%2?w/2:0);x<240;x+=w){
  rect(x,y,w-1,h-1,233+Math.floor(21*hash(x+y*1000)))
 }
 if(pattern==='ties')for(let y=0;y<512;y+=64)rect(20,y,216,9,187)
 for(let i=0;i<5700;i++)rect(hash(i)*256,hash(-i)*512,1.4,1.4,165+hash(i+80)*90)
 for(let y=0;y<512;y+=64)for(const x of [0,240]){
  rect(x,y,16,64,138)
  rect(x+1,y,14,62,207+hash(y)*28)
  rect(x+2,y,2,62,245)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// One cell owns each clipped polygon. Split again along every terrain
// triangle boundary so paving follows steep grades without floating.
function terrainFaces(poly,d,emit){
 const stride=500/(d.terrain.length-1)
 for(const axis of [0,1]){
  const low=axis?d.z:d.x
  poly=clip(clip(poly,axis,low,1),axis,low+500,-1)
 }
 if(poly.length<3)return
 let pieces=[poly.map(([x,z,u,v])=>[x,z,u,v,x+z])]
 for(const axis of [0,1,4]){
  const values=pieces.flatMap(face=>face.map(v=>v[axis]))
  const end=Math.max(...values)
  for(let k=Math.floor(Math.min(...values)/stride)+1;k*stride<end;k++){
   const split=k*stride
   pieces=pieces.flatMap(face=>face.some(p=>p[axis]<split)&&face.some(p=>p[axis]>split)?
    [clip(face,axis,split,-1),clip(face,axis,split,1)]:[face])
  }
 }
 for(const face of pieces)emit(face)
}

function batch(){
 const position=[],color=[],uv=[],indices=[],c=new T.Color()
 function add(face,tint,brightness=1){
  const start=position.length/3
  c.set(tint).multiplyScalar(brightness)
  for(const [x,y,z,u,v] of face){
   position.push(x,y,z);color.push(c.r,c.g,c.b)
   if(u!==undefined)uv.push(u,v)
  }
  for(let k=2;k<face.length;k++)indices.push(start,start+k-1,start+k)
 }
 function geometry(){
  if(!indices.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 return {add,geometry}
}

export function walkGeometry(course,q,d,quarter){
 const [pattern,tint,height]=styles[course.id],rows=stations(course)
 const path=batch(),plants=batch(),masonry=batch(),cells=new Map()
 const key=(x,z)=>Math.floor(x/4)*65536+Math.floor(z/4)
 // Populate neighbouring bins once. Each tree then needs one lookup.
 for(const p of rows){
  const x=p.x-q.x,z=p.z-q.z
  if(Math.abs(x-d.x-250)>254||Math.abs(z-d.z-250)>254)continue
  for(const a of [-1,1])for(const b of [-1,1]){
   const k=key(x+a,z+b)
   if(!cells.has(k))cells.set(k,new Set())
   cells.get(k).add(p)
  }
 }
 if(!cells.size)return
 const clearance=(x,z)=>{
  const points=cells.get(key(x,z))
  if(points)for(const p of points)if((p.x-q.x-x)**2+(p.z-q.z-z)**2<1)return true
  return false
 }
 const point=(p,side)=>{
  const w=side*(p.code[side<0?0:1]==='-'?.76:1.2)
  return [p.x-q.x+w*p.nx,p.z-q.z+w*p.nz,(1+side)/2,p.m/4]
 }
 for(let i=0;i<rows.length-1;i++){
  const a=rows[i],b=rows[i+1],{code,m}=a
  if(Math.abs(a.x-q.x-d.x-250)>254||Math.abs(a.z-q.z-d.z-250)>254)continue
  const bridge=course.id==='cheonggye'?bridges.some(([at,w])=>Math.abs(m-at)<=w/2):code.includes('b')
  const tone=code.includes('c')?0xd58c72:code.includes('r')?0x959997:tint
  const shade=bridge?.73:code.includes('s')&&m%2===0?.82:1
  if(!code.includes('x')){
   terrainFaces([point(a,-1),point(a,1),point(b,1),point(b,-1)],d,face=>{
    const steps=code.includes('s')
    // Preserve the underlying carriageway. Only outline the line of
    // travel, leaving its centre, markings and crossings visible.
    const road=code.includes('r')
    const emit=poly=>{
     if(poly.length<3)return
     path.add(poly.map(([x,z,u,v])=>[x,pavementHeight(d,x,z)+.018,z,u,steps?v*4:v]),
      road&&code.includes('f')?0xb6a684:tone,shade)
    }
    if(road){
     emit(clip(face,2,.065,-1));emit(clip(face,2,.935,1))
    }else emit(face)
   })
  }
  if(bridge||code.includes('x')||code.includes('r'))continue
  for(const side of [-1,1]){
   const kind=code[side<0?0:1]
   if(!'gw'.includes(kind))continue
   const seed=m+side*673.2
   if(hash(seed)<(course.id==='rose'||course.id==='nanji'?.1:.32))continue
   const width=side*(1.65+hash(seed+10)*.67)
   const x=a.x-q.x+a.nx*width,z=a.z-q.z+a.nz*width
   if(x<d.x||x>=d.x+500||z<d.z||z>=d.z+500||clearance(x,z))continue
   const y=pavementHeight(d,x,z)
   const h=(kind==='w'&&course.id!=='nanji'?.28:height)*(.55+.65*hash(seed+31))
   const leaf=[0x7d9c47,0x457c48,0xbb903e,0x9b9074][quarter]
   if(course.id==='rose'&&quarter===0){
    for(let k=-1;k<=1;k++){
     const u=x+k*.12,v=z+k*.09,b=y+h*(.79-.17*k)
     const p=[[u-.088,b,v],[u,b+.1,v],[u+.088,b,v],[u,b-.04,v]]
     for(let j=0;j<4;j++)plants.add([p[j],p[(j+1)%4],[u,b,v+.09]],k===0?0xc13153:0xf07786)
    }
   }
   for(let j=0;j<7;j++){
    const angle=j*2.4+seed,dx=Math.cos(angle),dz=Math.sin(angle)
    const w=.12+hash(seed+j)*.23
    plants.add([[x-dz*.08,y-.04,z+dx*.08],[x+dx*w,y+h*(1-w),z+dz*w],[x+dz*.08,y-.04,z-dx*.08]],leaf,.63+.7*hash(j*17+seed))
   }
  }
 }
 structures(course,q,d,masonry)
 return {clearance,pattern,path:path.geometry(),plants:plants.geometry(),masonry:masonry.geometry()}
}

export function walkScenery(root,q,d,makePaving=paving){
 let previous,season,parts,meshes=[]
 return (course,layers,quarter)=>{
  if(!styles[course?.id])course=undefined
  if(previous!==course||course&&season!==quarter){
   for(const mesh of meshes){
    mesh.removeFromParent();mesh.geometry.dispose()
    mesh.material.map?.dispose();mesh.material.dispose()
   }
   previous=course;season=quarter;meshes=[]
   parts=course&&walkGeometry(course,q,d,quarter)
   for(const kind of ['path','plants','masonry']){
    if(!parts?.[kind])continue
    const map=kind==='path'?makePaving(parts.pattern):null
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map})
    const mesh=new T.Mesh(parts[kind],mat)
    mesh.name=kind;mesh.receiveShadow=true;meshes.push(mesh);root.add(mesh)
   }
  }
  for(const mesh of meshes){
   const layer=mesh.name==='plants'?'trees':mesh.name==='masonry'&&course.id!=='cheonggye'?'other':'roads'
   mesh.visible=layers.ground&&layers[layer]
  }
  return parts?.clearance
 }
}

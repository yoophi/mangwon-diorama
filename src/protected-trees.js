import * as T from 'three'
import records from './protected-data.json' with {type:'json'}
import {profile} from './protected-species.js'

const {PI,sin,cos,min,max}=Math
const polar=(a,r,y)=>new T.Vector3(r*cos(a),y,r*sin(a))
const up=new T.Vector3(0,1,0)
const tuftShape=new T.IcosahedronGeometry(1,0).attributes.position

// One mesh for bark and one for leaves, both in metres. The seed and primary
// scaffold are identical across LODs, independent of tile build order.
export function protectedTree(tree,detail=true){
 const {height:H,girth,code}=tree
 const {habit,bark,old,width,evergreen,colors}=profile(tree)
 const radius=width/2,trunk=girth/(2*PI)
 const pine=habit==='pine',column=habit==='column',spire=habit==='spire'
 const fan=habit==='fan',open=habit==='open'
 let seed=0
 for(const c of code)seed=Math.imul(seed,31)+c.charCodeAt(0)
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const group=new T.Group(),wood=[],leaves=[],shading=[]
 group.name='tree:'+code
 function limb(a,b,r,s,n=detail?7:4,vertical=false){
  const axis=vertical?up:b.clone().sub(a).normalize()
  const u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.98?new T.Vector3(1,0,0):up).normalize()
  const v=new T.Vector3().crossVectors(axis,u)
  function ring(origin,size,i){
   const t=i*2*PI/n
   return origin.clone().addScaledVector(u,size*cos(t)).addScaledVector(v,size*sin(t)).toArray()
  }
  let A=ring(a,r,0),B=ring(b,s,0)
  for(let i=1;i<=n;i++){
   const C=ring(a,r,i),D=ring(b,s,i)
   wood.push(...A,...C,...B,...B,...C,...D)
   A=C;B=D
  }
  // A faceted knot seals the open end where the next limb changes direction.
  if(!vertical&&s>.035)for(let i=0;i<tuftShape.count;i++){
   wood.push(b.x+tuftShape.getX(i)*s*1.2,b.y+tuftShape.getY(i)*s*1.2,b.z+tuftShape.getZ(i)*s*1.2)
  }
 }
 function tuft(p,w,h,tone){
  h=min(h,w*(column?1.6:1.13))
  for(let i=0;i<tuftShape.count;i++){
   const x=tuftShape.getX(i),y=tuftShape.getY(i),z=tuftShape.getZ(i)
   const k=1+.14*sin(x*8+y*9-z*13+p.x*7+p.y*4)
   leaves.push(p.x+x*k*w,p.y+y*k*h,p.z+z*k*w)
   const c=tone*(1+.27*y)
   shading.push(c,c,c*.93)
  }
 }
 const phase=random()*PI*2,base=polar(0,0,-.24)
 const chest=polar(0,0,min(1.3,H*.55))
 const fork=polar(phase,min(trunk*.46,radius*.06),max(chest.y+.12,H*(column?.16:pine?.24:.31-.08*old)))
 const flare=trunk*(1.32+.62*old)
 limb(base,chest,flare,trunk,detail?12:6,true)
 limb(chest,fork,trunk,trunk*.85,detail?12:6,true)
 if(detail)for(let i=0;i<9;i++){
  const a=phase+i*2.4
  limb(polar(a,trunk*.62,chest.y*(.42+.22*sin(a))),polar(a,flare*(1.45+.32*cos(a*4)),-.13),trunk*.52,.06)
 }
 const top=polar(phase+.8,radius*(pine?.24:.075),H*(pine?.91:.88))
 limb(fork,top,trunk*.85,trunk*.065,detail?12:6,true)
 const branches=(column?12:pine?7:9)+Math.round(5*old)
 const tips=[]
 for(let i=0;i<branches;i++){
  const t=i/(branches-1),a=phase+2.4*i+.36*random()
  const reach=(column||spire?.71-.49*t:fan?.68-.27*t:pine?.72-.39*t:.66-.32*t)
  const r=radius*reach*(.86+.22*random())
  const y=H*((column?.28:spire?.43:pine?.49:fan?.64:.54)*(1-t)+.87*t+.06*(random()-.5))
  const start=fork.clone().lerp(top,(column||spire||pine?.92:.5)*t)
  const bend=a+(random()-.5)*(.58+.48*old)
  const elbow=polar(bend,r*(pine?.63:.51),start.y+(y-start.y)*(pine?.8:.38))
  const tip=polar(a,r,y),b=min(trunk*(.5-.23*t),H*.048)
  limb(start,elbow,b,b*.61)
  limb(elbow,tip,b*.65,b*.22)
  tips.push({tip,elbow,a,t,b})
 }
 tips.push({tip:top,elbow:fork.clone().lerp(top,.82),a:phase,t:1,b:trunk*.16})
 for(const {tip,elbow,a,t,b} of tips){
  const w=radius*(open?.31:column?.47:pine?.39:.4)*(1-(column||spire?.36:.12)*t)
  const h=H*(pine?.075:column?.19:fan?.135:.16)
  const light=.72+.37*t
  tuft(tip,w*(detail?1:1.35),h*(detail?1:1.25),light)
  if(!detail)continue
  for(let j=0;j<6;j++){
   const angle=a+2.4*j,d=w*(.53+.49*random())
   const end=tip.clone().add(polar(angle,d,h*(random()*1.15-.32)))
   const joint=elbow.clone().lerp(tip,.43+.45*random())
   limb(joint,end,b*.31,b*.085,5)
   tuft(end,w*(.42+.3*random()),h*(.52+.28*random()),light*(.86+.35*random()))
   for(let k=0;k<3;k++){
    const twig=end.clone().add(polar(angle+k*2.1,w*.33,min(h,w)*(.27+.36*random())))
    limb(end,twig,b*.11,.009,3)
    tuft(twig,w*(.26+.17*random()),h*.39,light*(1+.32*random()))
   }
  }
 }
 // Fit the actual faceted canopy to the inventory height and maximum span.
 let high=0,extent=0
 for(let i=0;i<leaves.length;i+=3){
  high=max(high,leaves[i+1])
  extent=max(extent,Math.hypot(leaves[i],leaves[i+2]))
 }
 // Keep the chest-height cross section and root flare independent of crown size.
 const scaleY=(H-chest.y)/(high-chest.y)
 for(const vertices of [leaves,wood])for(let i=0;i<vertices.length;i+=3){
  const y=vertices[i+1]
  if(y>chest.y)vertices[i+1]=chest.y+(y-chest.y)*scaleY
  const scale=vertices===leaves?radius/extent:1+(radius/extent-1)*min(1,max(0,(y-fork.y)/(.2*H)))
  vertices[i]*=scale;vertices[i+2]*=scale
 }
 function mesh(vertices,color,tones){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  if(tones)g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  g.computeVertexNormals()
  const o=new T.Mesh(g,new T.MeshLambertMaterial({color,vertexColors:!!tones}))
  o.castShadow=o.receiveShadow=true;group.add(o)
  return o
 }
 mesh(wood,bark)
 const canopy=mesh(leaves,colors[0],shading)
 function season(k){
  canopy.visible=k!==3||evergreen
  if(canopy.visible)canopy.material.color.set(colors[k])
 }
 return {group,season}
}

// Keep a halo beyond the cell for removing duplicate generic trees, but give
// each model exactly one owner even at the edge of a 500 m streaming cell.
export function protectedStand(parent,q,h,cell,detail=true){
 const x0=cell?.x??-1000,z0=cell?.z??-1000,size=cell?500:2000
 const models=[],clearings=[]
 if(q.id!=='gangnam')for(const t of records){
  const x=t.x-q.x,z=t.z-q.z
  if(x<x0-8||z<z0-8||x>=x0+size+8||z>=z0+size+8)continue
  clearings.push([x,z,min(8,max(3,profile(t).width*.35))])
  if(x<x0||z<z0||x>=x0+size||z>=z0+size)continue
  const model=protectedTree(t,detail)
  model.group.position.set(x,h(x,z),z)
  parent.add(model.group)
  models.push(model)
 }
 let last
 return {
  free(x,z){return clearings.every(([u,v,r])=>(x-u)**2+(z-v)**2>=r*r)},
  update(quarter,visible=true){
   const key=visible?quarter:-1
   if(last===key)return
   last=key
   for(const model of models){
    model.group.visible=visible
    if(visible)model.season(quarter)
   }
  }
 }
}

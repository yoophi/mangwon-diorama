import * as T from 'three'
import {species} from './botany.js'
import {extraSpecies} from './species.js'

const evergreen=new Set(['소나무','향나무','선주목','반송','코니카가문비','측백나무','잣나무류','금강송','히말라야시다','구상나무'])

const {sin,cos,min,PI}=Math
function randomSequence(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Unit crown radius, trunk rooted at zero. Both levels share the same branch tips.
function template(detail){
 const random=randomSequence(8350)
 const wood=[],foliage=[],tones=[]
 const ico=new T.IcosahedronGeometry(1,0).attributes.position
 const polar=(a,r,y)=>[r*cos(a),y,r*sin(a)]
 function branch(start,end,base,tip){
  // Horizontal cross sections let the twigs lean without opening up their joints.
  const ring=(p,r,a)=>[p[0]+r*cos(a),p[1],p[2]+r*sin(a)]
  const n=detail?5:3
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,b=(i+1)*2*PI/n
   const A=ring(start,base,a),B=ring(start,base,b),C=ring(end,tip,a),D=ring(end,tip,b)
   wood.push(...A,...C,...B,...B,...C,...D)
  }
 }
 function tuft([x,y,z],r,light){
  for(let i=0;i<ico.count;i++){
   const u=ico.getX(i),v=ico.getY(i),w=ico.getZ(i)
   const k=r*(1+.14*sin(7*u+13*v+5*w+9*x))
   foliage.push(x+u*k,y+v*k*.5,z+w*k)
   const c=light*(1+.32*v)
   tones.push(c,c,c*.91)
  }
 }
 const fork=[.02,.31,-.02]
 branch([0,0,0],fork,.061,.039)
 branch(fork,[0,.94,0],.04,.005)
 tuft([0,.86,0],detail?.29:.38,1.08)
 if(detail)for(let i=0;i<18;i++){
  const angle=i*2.4,r=.1+.2*random()
  tuft(polar(angle,r,.98-.33*r+.04*sin(angle)),.09+.082*random(),.94+random()*.37)
 }
 for(let i=0;i<6;i++){
  const a=i*2.4,r=i<4?.54:.34,y=.63+i*.037
  const elbow=polar(a-.19,r*.48,y-.19),tip=polar(a,r,y)
  branch(fork,elbow,.032,.021)
  branch(elbow,tip,.022,.009)
  tuft(tip,detail?.32:.44,.76+i*.048)
  if(!detail)continue
  for(let j=0;j<5;j++){
   const angle=a+j*2.4,d=.18+random()*.105
   const end=[tip[0]+d*cos(angle),y+.14*random()-.025,tip[2]+d*sin(angle)]
   branch(j%2?elbow:tip,end,.013,.005)
   const top=[end[0]+.09*sin(angle),end[1]+.095,end[2]+.07*cos(angle)]
   branch(end,top,.006,.001)
   tuft(end,.165+.085*random(),.72+random()*.43)
   for(let k=0;k<4;k++){
    const t=k*2.4+j
    tuft([end[0]+.165*cos(t),end[1]+.105*random(),end[2]+.165*sin(t)],.08+.05*random(),.91+random()*.47)
   }
  }
 }
 function geometry(vertices,colors){
  const g=new T.BufferGeometry()
  // Normalize the actual envelope to respect each site's clearance limit.
  let radius=1
  for(let i=0;i<vertices.length;i+=3)radius=Math.max(radius,Math.hypot(vertices[i],vertices[i+2]))
  for(let i=0;i<vertices.length;i+=3){vertices[i]/=radius;vertices[i+2]/=radius}
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
 }
 return [geometry(wood),geometry(foliage,tones)]
}

export function treeProfile(x,z,size,name,limit=name?5.8:4.8){
 if(limit<.6)return null
 const random=randomSequence(Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663))
 const kind=name||['느티나무','기타','회화나무','복자기'][Math.floor(random()*4)]
 const palette=species[kind]||extraSpecies[kind]||species['기타'],[,w,d,rise,top]=palette
 const s=size*(.8+random()*.4),radius=min((w+rise)*s,limit)
 return {x,z,palette,radius,height:(top+d+(kind==='은행나무'?2:1))*min(s,limit/4.85),
  angle:random()*2*PI,hue:.75+random()*.31,deciduous:!!name&&palette!==species['기타']&&!evergreen.has(name),street:!!name}
}

export function woodland({inst,put,h,mat,capacity=7500}){
 const trees=[],color=new T.Color()
 const levels=[false,true].map(detail=>{
  const [trunk,crown]=template(detail)
  return [inst(trunk,mat(),capacity),inst(crown,mat({vertexColors:true}),capacity)]
 })
 // A dense hillside can have over 43,000 trees. Keep every location,
 // reserving the branching crowns for street trees and nearby groves.
 const dense=capacity>7500
 if(dense)levels.push([
  inst(new T.CylinderGeometry(.024,.06,.72,3,1,true).translate(0,.36,0),mat(),capacity),
  inst(new T.IcosahedronGeometry(1,0).scale(1,.33,1).translate(0,.7,0),mat(),capacity)
 ])
 function tree(x,z,size=1,name=null,limit){
  const profile=treeProfile(x,z,size,name,limit)
  if(profile)trees.push({...profile,y:h(x,z)})
 }
 let last=null
 // Only rebuild the instance lists after crossing the padded camera region.
 function update(x,z,span,quarter){
  const close=span<110?180:span<320?385:0
  if(last&&close===last.close&&quarter===last.quarter&&(!close||Math.hypot(last.x-x,last.z-z)<65))return false
  last={x,z,close,quarter}
  for(const mesh of levels.flat())mesh.count=0
  for(const t of trees){
   const distance=close?Math.hypot(t.x-x,t.z-z):Infinity
   const grove=dense&&!t.street
   const detailed=distance<(grove?min(close,140):close)
   const [wood,leaves]=levels[grove&&distance>=close?2:detailed?1:0]
   const bare=quarter===3&&t.deciduous
   put(wood,t.x,t.y,t.z,t.radius,t.height,t.radius,bare?color.set(t.palette[8]).multiplyScalar(.37):0x72503c,t.angle)
   if(!bare){
    color.set(quarter===3?0x4d7258:t.palette[quarter+5]).multiplyScalar(t.hue)
    put(leaves,t.x,t.y,t.z,t.radius,t.height,t.radius,color,t.angle)
   }
  }
  for(const mesh of levels.flat()){
   mesh.visible=mesh.count>0
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
  return true
 }
 return {tree,update}
}

import * as T from 'three'
import beds from './olympic-roses.json' with {type:'json'}
import {grade} from './rose-site.js'

const hues={wine:0xad183c,lilac:0xb085df,blush:0xffb0cb,peach:0xff9163,orange:0xff681e,
 pink:0xf5478c,ivory:0xfff4d4,gold:0xffc722,red:0xe5233d}
const tau=Math.PI*2,cream=0xf1e1c1,paving=0xd2b991,foliage=0x476932
const polar=(r,a)=>[-r*Math.sin(a),r*Math.cos(a)]

// The operator publishes each cultivar's bed, not its position within that bed.
// Subdivide in catalogue order, keeping paths between beds and planting strips.
export function roseGarden(k,site){
 const {box,oval,near,fine,level}=k,far=level===1
 const vertices=[],indices=[],spans=[]
 function patch(points,y,hue,seed=0,rise=0){
  const start=vertices.length/3
  for(const [x,z,offset=0] of points)vertices.push(x,grade(z)+y+offset,z)
  const count=points.length
  if(rise){
   const x=points.reduce((s,p)=>s+p[0],0)/count,z=points.reduce((s,p)=>s+p[1],0)/count
   vertices.push(x,y+grade(z)+rise,z)
   for(let i=0;i<count;i++)indices.push(start+i,start+count,start+(i+1)%count)
  }else for(let i=2;i<count;i++)indices.push(start,start+i-1,start+i)
  spans.push({start,end:vertices.length/3,hue,seed})
 }
 function flowers(bed,map,half){
  const rows=beds[bed].roses,mid=Math.ceil(rows.length/2)
  const list=half===0?rows.slice(0,mid):half===1?rows.slice(mid):rows
  const n=far?(bed===0?6:1):near?list.length:Math.min(6,list.length)
  for(let i=0;i<n;i++){
   const [id,,,hue]=list[Math.floor(i*list.length/n)]
   const point=(u,v)=>map((i+u)/n,v,i<n/2)
   const face=(a,b,v,w)=>[point(a,v),point(b,v),point(b,w),point(a,w)]
   if(!near){patch(face(.03,.97,.07,.93),.43,hue,id);continue}
   const base=face(0,1,.035,.965)
   patch(base,.54,'green',id,.22)
   for(let j=0;j<4;j++){
    const [x,z]=base[j],[u,v]=base[(j+1)%4]
    patch([[x,z],[u,v],[u,v,-.62],[x,z,-.62]],.54,'green',id+j)
   }
   for(let j=0;j<(fine?12:2);j++){
    const col=j%3,row=Math.floor(j/3)
    const jitter=.07*Math.sin(id*2+j*53)
    const u=(col+.5)/(fine?3:2)+jitter*.6,v=(row+.5)/(fine?4:1)
    const w=fine?.143:.19,d=fine?.096:.29
    patch([point(u-w,v),point(u,v-d),point(u+w,v),point(u,v+d)],.68,hue,id+j,.2+.11*Math.cos(j+id))
   }
  }
 }
 function arc(bed,a,b,r1,r2,half){
  flowers(bed,(t,v)=>polar(r1+(r2-r1)*v,a+(b-a)*t),half)
 }
 const stone=0xe9dac2
 oval(0,-.49,0,84,1.33,84,paving,1,false,far?16:near?72:32)
 // A circular rosarium and two bands of radial parterres.
 for(let i=0;i<8;i++){
  const a=i*tau/8
  // Leave a passage through the Hera beds under the white arches.
  if(i===0&&!far){
   for(const [half,r] of [[0,16],[1,28]]){
    flowers(1,(u,v,left)=>{
     const radius=r+(half?10.8:9)*v,edge=Math.asin(2.05/radius)
     return polar(radius,left?-.34+(.34-edge)*2*u:edge+(.34-edge)*(2*u-1))
    },half)
   }
   continue
  }
  arc(i+1,a-.335,a+.335,16,25,0)
  arc(i+1,a-.35,a+.35,28,38.8,1)
 }

 arc(0,0,tau,1.8,11.4)
 arc(9,-.29,.29,39.8,41.6)
 for(const [bed,a,b] of [[10,-86,-43],[11,-125,-89]]){
  for(const sign of [-1,1])flowers(bed,(t,v)=>[sign*(3.3+3.3*v),a+t*(b-a)],sign>0?1:0)
 }
 // Virtual Sphere. The operator gives a 17 m sphere in a 24 m frame.
 // Leave gaps between the suspended pipes at street scale.
 const count=far?8:near?(fine?92:32):16
 const profile=(a,side)=>{
  const phi=.23*Math.sin(2*a),steps=far?2:near?5:3
  return Array.from({length:steps+1},(_,j)=>{
   const t=phi+(side*Math.PI/2-phi)*j/steps
   const [x,z]=polar(8.5*Math.cos(t),a)
   return [x,11.7+8.5*Math.sin(t),z]
  })
 }
 for(const side of [-1,1])for(let i=0;i<count;i++){
  const a=i*tau/count,b=(i+(near?.76:1))*tau/count
  k.skin([profile(a,side),profile(b,side)],side<0?0x193765:0xb82239,false)
 }
 for(const sign of [-1,1]){
  for(const x of [-3.3,3.3])box(x,12,sign*9.25,.36,24,.39,cream)
  if(!far)box(0,23.82,sign*9.25,6.24,.36,.39,stone)
 }
 if(!far){
  for(const sign of [-1,1]){
   for(let i=0;i<7;i++){
    const z=-93-i*5,y=grade(z)
    oval(sign*4.95,y+2.18,z,.81,4.55,.81,cream,.84,false,near?8:4)
    box(sign*4.95,y+4.53,z,1.19,.24,1.19,stone)
   }
   for(const z of [-50,-72,-93]){
    box(sign*3.2,grade(z)+.53,z,.25,.74,.25,0x646862)
    box(sign*3.2,grade(z)+1,z,.36,.28,.36,0xffde91,true)
   }
  }
  for(const x of [-9.4,0,9.4])box(x,21.3,0,.23,.26,19,stone)
  const bars=fine?34:near?13:3
  for(let i=0;i<bars;i++)box(0,21.43,-9.35+18.7*i/(bars-1),19,.18,.14,stone)
  if(near){
   for(let i=0;i<38;i++){
    const x=i%2?3.07:-3.07,z=-46-Math.floor(i/2)*2.29,y=grade(z)
    oval(x,y+1.13,z,1.18,2.2,1.18,foliage,.85,false,fine?6:4)
    const hue=beds[10].roses[i%13][3]
    patch([[x-.65,z],[x,z-.65],[x+.65,z],[x,z+.65]],2.02,hue,i,.39)
   }
   // Two consecutive white climbing rose arches on the main axis.
   for(const z of fine?[18,21,24,29,32,35]:[20,32]){
    for(const sign of [-1,1]){
     oval(sign*1.66,1.18,z,.42,2.25,.42,foliage,.86,false,5)
     const x=sign*1.66
     patch([[x-.5,z],[x,z-.57],[x+.5,z],[x,z+.57]],2.16,'ivory',0,.35)
    }
    for(let j=0;j<6;j++){
     const at=t=>[1.66*Math.cos(t),2.23+1.35*Math.sin(t),z]
     k.beam(at(j*Math.PI/6),at((j+1)*Math.PI/6),.095,foliage)
    }
   }
   for(let i=0;i<3;i++){
    const a=[1.1,2.32,-1.1][i],[x,z]=polar(26,a)
    oval(x,.29,z,4.8,.36,4.8,stone,1,false,12)
    oval(x,.483,z,4.32,.06,4.32,0x609eaa,1,false,12)
    oval(x,.82,z,.34,.65,.34,cream,.74,false,5)
   }
   for(let j=0;j<8;j++){
    const [x,z]=polar(12.2,j*tau/8)
    box(x,.4,z,.4,.45,.4,0x767468)
    box(x,.69,z,.41,.17,.41,0xffecaa,true)
   }
  }
 }
 const group=k.finish(),g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setIndex(indices);g.computeVertexNormals();g.rotateY(-site.angle*Math.PI/180)
 const rgb=new T.BufferAttribute(new Float32Array(vertices.length),3)
 g.setAttribute('color',rgb)
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.castShadow=mesh.receiveShadow=true
 group.add(mesh)
 let previous
 const color=new T.Color()
 group.userData.season=quarter=>{
  if(quarter===previous)return
  previous=quarter
  const leaf=[0x6e983e,0x367037,0x6b7530,0x856747][quarter]
  for(const {start,end,hue,seed} of spans){
   const green=hue==='green'||quarter===3||quarter===2&&seed%3!==0
   color.set(green?leaf:hues[hue]).multiplyScalar(.83+(seed%7)*.043)
   for(let i=start;i<end;i++)rgb.setXYZ(i,color.r,color.g,color.b)
  }
  rgb.needsUpdate=true
 }
 group.userData.season(0)
 return group
}

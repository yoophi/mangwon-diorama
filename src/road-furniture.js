import * as T from 'three'

// White bars follow the direction of traffic. Their centres span the road.
export function zebraPaths(crossings=[]){
 const paths=[]
 for(const [x,z,c,s,width,,span] of crossings){
  if(!span)continue
  const n=Math.max(2,Math.floor(width-1))
  for(let i=0;i<n;i++){
   const d=i-(n-1)/2
   paths.push([-1,'zebra',[-span/2,span/2].map(t=>[x+t*c-d*s,z+t*s+d*c])])
  }
 }
 return paths
}
export function pole([x,z,c,s,w]){
 return [x-s*(w/2+.62),z+c*(w/2+.62),c,s]
}

// Each pole and barrier has a single owner. Lens colours are decorative,
// never a live right-of-way indication.
export function streetFurniture({poles=[],rails=[]},h){
 if(!poles.length&&!rails.length)return
 const parts=[]
 for(const [x,z,c,s] of poles){
  const y=h(x,z),a=-Math.atan2(s,c)
  parts.push([x,y+1.87,z,.13,3.74,.13,a,0x515954],
   [x,y+3.42,z,.28,.46,1.24,a,0x242c2b])
  for(const [d,tint] of [[-.39,0x9e5147],[0,0xbc9052],[.39,0x438273]]){
   parts.push([x-.15*c-d*s,y+3.42,z-.15*s+d*c,.06,.24,.24,a,tint])
  }
 }
 for(const [x,z,c,s,len,solid] of rails){
  const y=h(x,z),a=-Math.atan2(s,c)
  const rise=h(x+c*len/2,z+s*len/2)-h(x-c*len/2,z-s*len/2)
  if(Math.abs(rise)>.25*len)continue
  parts.push([x,y+(solid?.43:.7),z,Math.hypot(len,rise),solid?.86:.28,solid?.38:.12,a,solid?0xc2bbb0:0xa0a6a4,Math.atan2(rise,len)])
  if(!solid)parts.push([x,y+.34,z,.11,.68,.11,a,0x777e80])
 }
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
 const unit=new T.Object3D()
 parts.forEach(([x,y,z,w,height,depth,yaw,color,rise=0],i)=>{
  unit.position.set(x,y,z);unit.scale.set(w,height,depth)
  unit.rotation.set(0,yaw,rise,'YXZ');unit.updateMatrix()
  batch.setMatrixAt(i,unit.matrix);batch.setColorAt(i,new T.Color(color))
 })
 return batch
}

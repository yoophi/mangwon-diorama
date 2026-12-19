import {deckAt,origin} from './elevated.js'
import {blockyParts,blockHeight,humanHeight,footOffset,carKit,characters,skinCell} from './kenney.js'
import * as T from 'three'

const {sin,cos,PI}=Math

// Each cell owns only instance data. The meshes are reused by all cells and tours.
export function actorModel(parent,{unit,inst,put,night},h,cars,walkers,q={x:0,z:0}){
 const [ox,oz]=origin(q)
 const batches=[]
 function batch(g,m,n,shared=true){
  const o=inst(g,m,n,false)
  o.userData.sharedKit=shared
  batches.push(o)
  return o
 }
 const {parts,material}=carKit()
 const paint=batch(parts.paint,material,cars.length)
 const trim=batch(parts.trim,material,cars.length)
 const wheels=batch(parts.wheels,material,cars.length)
 const lights=batch(unit,new T.MeshBasicMaterial(),cars.length*6,false)
 // Seed once from the original route phase, before a district starts advancing it.
 for(const ped of walkers)ped.skin=Math.floor(ped.t*1000)%characters.length
 const cell=new T.Vector2()
 const crowd=walkers.length?blockyParts().map(({geometry,material,pose})=>({
  mesh:batch(geometry,material,walkers.length),pose
 })):[]
 parent.add(...batches)
 const transform=new T.Object3D(),matrix=new T.Matrix4(),color=new T.Color()
 function vehicle(x,z,a,c,range,level){
  const dx=cos(a),dz=sin(a),deck=deckAt(x+ox,z+oz,dx,dz,0,level)
  const rise=deck?.grade??(h(x+dx*1.8,z+dz*1.8)-h(x-dx*1.8,z-dz*1.8))/3.6
  const ground=(deck?.y??h(x,z))+.24
  transform.position.set(x,ground,z)
  transform.rotation.set(0,-a,Math.atan(rise),'YXZ')
  transform.scale.setScalar(1)
  transform.updateMatrix()
  paint.setColorAt(paint.count,color.set(c))
  paint.setMatrixAt(paint.count++,transform.matrix)
  trim.setMatrixAt(trim.count++,transform.matrix)
  if(range<520)wheels.setMatrixAt(wheels.count++,transform.matrix)
  if(night.value<=.4)return
  for(const side of [-1,1]){
   for(const end of [-1,1]){
    const u=end*2.04,v=side*.53
    put(lights,x+u*dx-v*dz,ground+.82+rise*u,z+u*dz+v*dx,.12,.15,.36,end>0?0xffebac:0xff4c29,a)
   }
  }
 }
 function pedestrian(x,z,a,ped,seconds){
  const swing=sin(seconds*6+ped.t),scale=humanHeight/blockHeight
  transform.position.set(x,h(x,z)+.24+footOffset(swing)*scale,z)
  transform.rotation.set(0,PI/2-a+(ped.v<0?PI:0),0)
  transform.scale.setScalar(scale)
  transform.updateMatrix()
  skinCell(ped.skin??0,cell)
  color.setRGB(cell.x,cell.y,0)
  for(const {mesh,pose} of crowd){
   mesh.setColorAt(mesh.count,color)
   mesh.setMatrixAt(mesh.count++,matrix.multiplyMatrices(transform.matrix,pose(swing)))
  }
 }
 function begin(){
  for(const o of batches)o.count=0
 }
 function finish(){
  for(const o of batches){
   o.visible=o.count>0
   if(!o.visible)continue
   o.instanceMatrix.needsUpdate=true
   if(o.instanceColor)o.instanceColor.needsUpdate=true
  }
 }
 return {begin,vehicle,pedestrian,finish}
}

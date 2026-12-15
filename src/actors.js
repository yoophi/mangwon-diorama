import {deckAt,origin} from './elevated.js'
import * as T from 'three'

const {sin,cos,PI}=Math
const steel=0x34454a

// Traffic sources and route timing are local. Geometry and lighting are shared.
export function actorModel(parent,{unit,inst,put,night},h,cars,walkers,q={x:0,z:0}){
 const [ox,oz]=origin(q)
 const movers=inst(unit,new T.MeshLambertMaterial(),cars.length*3+walkers.length*7+16,false)
 const lights=inst(unit,new T.MeshBasicMaterial(),cars.length*6+6,false)
 const wheels=inst(new T.CylinderGeometry(.5,.5,1,12).rotateX(PI/2),new T.MeshLambertMaterial(),cars.length*8,false)
 const batches=[movers,lights,wheels]
 parent.add(...batches)
 function part(o,x,z,a,deck){
  const rise=deck?.grade??(h(x+cos(a)*1.8,z+sin(a)*1.8)-h(x-cos(a)*1.8,z-sin(a)*1.8))/3.6
  const ground=(deck?.y??h(x,z))+.24
  return (u,v,y,w,b,d,c,angle=0)=>put(o,x+u*cos(a)-v*sin(a),ground+y+rise*u,z+u*sin(a)+v*cos(a),w,b,d,c,a+angle)
 }
 function vehicle(x,z,a,c,key,range,level){
  const bus=key===5,l=bus?10.8:4.28,w=bus?2.45:1.87
  const deck=deckAt(x+ox,z+oz,cos(a),sin(a),0,level)
  const add=part(movers,x,z,a,deck)
  add(0,0,.66,l,.84,w,c)
  add(-.15,0,bus?1.92:1.32,bus?l-.36:2.57,bus?1.62:.68,w-.12,0x223746)
  add(-.15,0,bus?2.78:1.66,bus?l-.35:2.44,.16,w-.1,bus?0xdbe5e9:c)
  if(key===6)add(-.12,0,1.86,.52,.23,.6,0xffec92)
  if(bus){
   add(-.6,0,3,3.5,.38,1.6,0xe3e2da)
   add(0,0,1.22,l,.39,w,c)
   for(let i=-4.8;i<5;i+=1.6)add(i,0,1.98,.13,1.56,w-.06,steel)
  }
  if(range>=520&&!key&&night.value<=.4)return
  const lamp=part(lights,x,z,a,deck),wheel=part(wheels,x,z,a,deck)
  for(let side of [-1,1]){
   if(range<520||key){
    for(let pos of [-1,1]){
     wheel(pos*l*.315,side*w*.48,.31,bus?.91:.69,bus?.91:.69,.17,0x1f2226)
     wheel(pos*l*.315,side*w*.51,.31,.36,.36,.18,0xb1b3ae)
    }
    lamp(l/2,side*w*.35,.74,.09,.16,.38,0xfff2c7)
    lamp(-l/2,side*w*.35,.74,.09,.16,.38,0xff4c29)
   }
   if(night.value>.4)lamp(l*.52,side*w*.35,.75,.35,.35,.48,0xffebac)
  }
 }
 function pedestrian(x,z,a,ped,seconds){
  const add=part(movers,x,z,a+(ped.v<0?PI:0)),swing=sin(seconds*6+ped.t)*.17
  add(0,0,1.11,.42,.74,.54,ped.c);add(0,0,1.62,.36,.39,.36,0xf3c29b);add(-.02,0,1.81,.41,.19,.39,0x42342c)
  for(let j of [-1,1]){add(swing*j,j*.13,.44,.18,.75,.2,0x373d49);add(-swing*j,j*.33,1.06,.18,.57,.13,ped.c)}
 }
 function begin(){
  for(const o of batches)o.count=0
 }
 function finish(){
  for(const o of batches){
   o.visible=o.count>0
   if(!o.visible)continue
   o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
  }
 }
 return {begin,vehicle,pedestrian,finish,lamp:(x,z,a)=>part(lights,x,z,a)}
}

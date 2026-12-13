import * as T from 'three'
import {giantModel,sizes} from './walk-giant.js'
import {eyeHeight} from './walk-route.js'
import {clamp} from './metro-grid.js'

// Sample the actual diagonal of the two triangles in the rendered grid cell.
// Bilinear height would put the camera above or below a steep triangle.
export function floorHeight(floors,x,z){
 for(const {geometry:g,parent} of floors){
  const n=g.parameters.widthSegments
  if(n!==32)continue
  const pos=g.attributes.position
  const u=(x-parent.position.x-pos.getX(0))*n/500
  const v=(z-parent.position.z-pos.getZ(0))*n/500
  if(u<0||u>n||v<0||v>n)continue
  const i=Math.min(n-1,Math.floor(u)),j=Math.min(n-1,Math.floor(v))
  const a=j*(n+1)+i,b=a+n+1,dx=u-i,dz=v-j
  return dx+dz<=1?pos.getY(a)*(1-dx-dz)+pos.getY(a+1)*dx+pos.getY(b)*dz:
   pos.getY(b+1)*(dx+dz-1)+pos.getY(b)*(1-dx)+pos.getY(a+1)*(1-dz)
 }
}

// Local forward is -Z. The stride is driven by metres travelled, so pause,
// seek and speed changes keep the feet and the camera in the same phase.
function walker(){
 const body=new T.Group(),unit=new T.BoxGeometry(),limbs=[]
 function box(parent,x,y,z,w,h,d,color){
  const mesh=new T.Mesh(unit,new T.MeshLambertMaterial({color}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
 }
 const coat=0xf1a439,boots=0x273439,hair=0x482f29,skin=0xe4ae87
 const torso=new T.Group()
 body.add(torso)
 box(torso,0,1.04,0,.4,.54,.24,coat)
 box(torso,0,1.32,0,.36,.09,.29,0x993f34)
 box(torso,0,1.48,0,.285,.27,.265,skin)
 box(torso,0,1.5,.09,.31,.22,.13,hair)
 box(torso,0,1.61,0,.325,.115,.335,0x27635b)
 box(torso,0,1.56,-.18,.31,.035,.15,0x1d4848)
 box(torso,0,1.06,.166,.32,.38,.14,0x245154)
 box(torso,0,.98,.244,.26,.15,.06,0x34716f)
 box(torso,0,1.145,.244,.22,.035,.02,0xefa954)
 for(const side of [-1,1]){
  const arm=new T.Group(),leg=new T.Group(),shin=new T.Group()
  torso.add(arm);body.add(leg);leg.add(shin)
  arm.position.set(.25*side,1.255,0);leg.position.set(.105*side,.795,0);shin.position.y=-.375
  box(arm,0,-.21,0,.123,.49,.167,coat)
  box(arm,0,-.503,0,.10,.123,.123,skin)
  box(leg,0,-.18,0,.16,.39,.185,0x364957)
  box(shin,0,-.17,0,.141,.36,.16,0x405568)
  box(shin,0,-.36,-.034,.156,.108,.246,boots)
  box(shin,0,-.405,-.034,.16,.027,.252,0xf1e4cd)
  limbs.push({side,arm,leg,shin})
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.43,24),new T.MeshBasicMaterial({color:0x352d25,opacity:.23,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;body.add(shadow)
 return {body,move(distance,moving){
  const phase=distance*Math.PI*2/1.45
  torso.position.y=moving?-.024*Math.cos(phase*2):0
  for(const {leg,arm,shin,side} of limbs){
   const swing=moving?side*Math.sin(phase):0
   arm.rotation.x=-swing*.46;leg.rotation.x=swing*.39
   shin.rotation.x=moving?-.5*Math.max(0,side*Math.cos(phase)):0
  }
 }}
}
// Only test walls near the walker's orbit. Cache a small triangle list until
// we move 8 m, a neighbouring cell arrives or the visible layer set changes.
export function cameraClearance(){
 const ray=new T.Ray(),hit=new T.Vector3(),centre=new T.Vector3()
 let key,triangles=[]
 function collect(origin,walls){
  centre.copy(origin)
  triangles=[]
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(const wall of walls){
   const g=wall.geometry,idx=g.index.array,pos=g.attributes.position
   const offset=wall.parent.position
   for(let i=0;i<Math.min(idx.length,g.drawRange.count);i+=3){
    a.fromBufferAttribute(pos,idx[i]).add(offset)
    b.fromBufferAttribute(pos,idx[i+1]).add(offset)
    c.fromBufferAttribute(pos,idx[i+2]).add(offset)
    if(Math.min(a.x,b.x,c.x)>origin.x+20||Math.max(a.x,b.x,c.x)<origin.x-20||
       Math.min(a.z,b.z,c.z)>origin.z+20||Math.max(a.z,b.z,c.z)<origin.z-20)continue
    triangles.push([a.clone(),b.clone(),c.clone()])
   }
  }
 }
 return (origin,position,walls)=>{
  const id=walls.map(w=>w.id+':'+w.geometry.index.version).sort().join()
  if(key!==id||centre.distanceToSquared(origin)>64){
   collect(origin,walls);key=id
  }
  ray.origin.copy(origin);ray.direction.subVectors(position,origin).normalize()
  let limit=origin.distanceTo(position)
  for(const [a,b,c] of triangles){
   if(ray.intersectTriangle(a,b,c,false,hit))limit=Math.min(limit,Math.max(.12,origin.distanceTo(hit)-.24))
  }
  ray.at(limit,position)
  return limit
 }
}

export function walkCamera(scene){
 const street=new T.PerspectiveCamera(65,1,.055,440)
 const bird=new T.OrthographicCamera(-1,1,1,-1,1,11000)
 // Bound streaming around the feet even when the lens points at the horizon.
 const area=new T.OrthographicCamera(-420,420,420,-420,1,3000)
 area.up.set(0,0,-1)
 const clear=cameraClearance()
 const human=walker(),fog=new T.Fog(0xeceadf,155,410)
 let avatar=human,giant,height=0
 function resize(m){
  if(m===height||m!==0&&!sizes.includes(m))return
  const active=!!avatar.body.parent
  avatar.body.removeFromParent()
  height=m
  if(m){
   giant??=giantModel()
   giant.resize(m)
   avatar=giant
  }else avatar=human
  if(active)scene.add(avatar.body)
 }
 const direction=new T.Vector3(),target=new T.Vector3()
 let mode='rear',yaw=0,pitch=0,fov=65,radius=4.6
 // Keep overhead adjustments independent of the two street-level views.
 const overhead={yaw:0,tilt:0,span:0}
 const sight=new T.Frustum(),matrix=new T.Matrix4()
 function setTilt(radians){overhead.tilt=clamp(radians,Math.PI/18,Math.PI/2)}
 function resetBird(){Object.assign(overhead,{yaw:0,tilt:Math.PI/3,span:125})}
 function resetStreet(){yaw=pitch=0;fov=65;radius=4.6}
 function reset(){if(mode==='bird')resetBird();else resetStreet()}
 function look(dx,dy){
  if(mode==='bird'){
   overhead.yaw+=dx*.005
   setTilt(overhead.tilt+dy*.005)
   return
  }
  yaw+=dx*.005
  pitch=clamp(pitch-dy*.004,-1.12,1.12)
 }
 function zoom(factor){
  if(mode==='bird')overhead.span=clamp(overhead.span*factor,32,310)
  else if(mode==='first')fov=clamp(fov*factor,28,94)
  else radius=clamp(radius*factor,1.8,11)
 }
 function positionBird({x,z,heading},y,aspect){
  const {span,tilt,yaw:rotation}=overhead
  const a=heading+rotation,back=5500*Math.cos(tilt),focus=y+height*.45
  // A horizontal up vector keeps the heading stable even directly overhead.
  bird.up.set(Math.cos(a),0,Math.sin(a))
  bird.position.set(x-back*Math.cos(a),focus+5500*Math.sin(tilt),z-back*Math.sin(a))
  bird.lookAt(x,focus,z)
  const half=span/2/Math.max(1,aspect)*Math.max(1,height/32)
  Object.assign(bird,{top:half,bottom:-half,left:-half*aspect,right:half*aspect})
  bird.updateProjectionMatrix();bird.updateMatrixWorld()
 }
 function place({x,z,heading},distance,moving,floors,dark,walls,aspect=innerWidth/innerHeight){
  const y=floorHeight(floors,x,z)
  if(y===undefined)return false
  fog.color.set(dark>.5?0x394557:0xeceadf)
  const first=mode==='first'
  avatar.body.visible=!first
  avatar.body.position.set(x,y,z)
  avatar.body.rotation.y=-Math.PI/2-heading
  avatar.move(distance,moving)
  if(mode==='bird'){
   positionBird({x,z,heading},y,aspect)
   fog.near=bird.far;fog.far=bird.far+1
   return true
  }
  positionStreet({x,z,heading},y,floors,aspect,walls)
  return true
 }
 function positionStreet({x,z,heading},y,floors,aspect,walls){
  const first=mode==='first'
  fog.near=Math.max(155,height*3.8);fog.far=Math.max(410,height*10)
  const a=heading+yaw,camera=street
  camera.near=Math.max(.055,height*.004)
  camera.far=fog.far+30
  target.set(x,y+(height?height*giant.eyeRatio:eyeHeight),z)
  if(first){
   const angle=clamp(pitch-(height?Math.min(.48,height*.008+.16):0),-1.48,1.4)
   camera.position.copy(target)
   direction.set(Math.cos(a)*Math.cos(angle),Math.sin(angle),Math.sin(a)*Math.cos(angle))
   camera.lookAt(target.add(direction))
  }else{
   const tilt=clamp((height?.44:.31)-pitch,height?.06:-.08,1.35)
   const range=height?radius/4.6*height*2.1:radius
   const back=range*Math.cos(tilt)
   const rise=height?height*.49:1.2
   camera.position.set(x-back*Math.cos(a),y+rise+range*Math.sin(tilt),z-back*Math.sin(a))
   const under=floorHeight(floors,camera.position.x,camera.position.z)
   camera.position.y=Math.max(camera.position.y,(under??y)+Math.max(.45,height*.25))
   target.y=y+(height?height*.52+range*.035:1.15+radius*.085)
   if(!height)avatar.body.visible=clear(target,camera.position,walls)>1.1
   camera.lookAt(target)
  }
  camera.fov=first?fov:58
  camera.aspect=aspect
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 return {area,place,reset,look,zoom,
  get camera(){return mode==='bird'?bird:street},
  get caster(){return height&&avatar.body.visible?avatar.body.position:null},
  get height(){return height},set height(m){resize(m)},
  get mode(){return mode},set mode(value){mode=value},
  get tilt(){return Math.round(overhead.tilt*180/Math.PI)},
  set tilt(degrees){setTilt(degrees*Math.PI/180)},
  enter(){
   scene.fog=fog;scene.add(avatar.body);avatar.body.visible=false
   resetStreet();resetBird()
  },
  exit(){scene.fog=null;scene.remove(avatar.body)},
  follow(point,floors,aspect=innerWidth/innerHeight){
   const {x,z}=point
   area.position.set(x,1800,z);area.lookAt(x,0,z);area.updateMatrixWorld()
   if(mode!=='bird'&&height){
    positionStreet(point,floorHeight(floors,x,z)??0,floors,aspect)
    return sight.setFromProjectionMatrix(matrix.multiplyMatrices(street.projectionMatrix,street.matrixWorldInverse))
   }
   if(mode==='bird'){
    // At shallow angles the visible ground extends past the local square.
    positionBird(point,floorHeight(floors,x,z)??0,aspect)
    return sight.setFromProjectionMatrix(matrix.multiplyMatrices(bird.projectionMatrix,bird.matrixWorldInverse))
   }
  }}
}

import {blockyParts,blockHeight,humanHeight,footOffset,characters,skinCell} from './kenney.js'
import * as T from 'three'
import {pace,eyeHeight} from './walk-route.js'

export const sizes=[10,30,150]
export const walkingSpeed=height=>height?pace*Math.sqrt(height/eyeHeight):pace

// The same articulated Blocky Character walks at every scale.
export function giantModel(){
 const body=new T.Group(),rig=new T.Group()
 rig.rotation.y=Math.PI
 body.add(rig)
 const cell=new T.Vector2()
 const joints=blockyParts(cell).map(({geometry,material,pose})=>{
  const mesh=new T.Mesh(geometry,material)
  mesh.castShadow=true
  mesh.matrixAutoUpdate=false
  rig.add(mesh)
  return swing=>{
   mesh.matrix.copy(pose(swing))
   mesh.matrixWorldNeedsUpdate=true
  }
 })
 const shadow=new T.Mesh(new T.CircleGeometry(.66,24),new T.MeshBasicMaterial({color:0x352d25,opacity:.23,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.025
 body.add(shadow)
 function resize(m){
  body.scale.setScalar((m||humanHeight)/blockHeight)
  shadow.visible=!m
 }
 function move(distance,moving){
  const stride=1.45*body.scale.y*blockHeight/humanHeight
  const swing=moving?Math.sin(distance*2*Math.PI/stride):0
  rig.position.y=footOffset(swing)
  for(const joint of joints)joint(swing)
 }
 resize(0)
 function setCharacter(id){
  skinCell(Math.max(0,characters.indexOf(id)),cell)
 }
 return {body,eyeRatio:.84,resize,move,setCharacter}
}

// Reuse the map's sun direction for a local shadow pass around the walker.
// Restore it before the next sky update or any off-screen tile warm-up.
export function renderGiantShadow(renderer,scene,camera,sun,foot,height){
 const direction=sun.position.clone()
 const shadow=sun.shadow,half=height*.9
 shadow.mapSize.set(1024,1024)
 Object.assign(shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:.1,far:height*7})
 shadow.camera.updateProjectionMatrix()
 shadow.bias=-.0004
 sun.target.position.copy(foot);sun.target.position.y+=height*.42
 sun.target.updateMatrixWorld()
 sun.position.normalize().multiplyScalar(height*3).add(sun.target.position)
 sun.castShadow=renderer.shadowMap.enabled=true
 try{renderer.render(scene,camera)}
 finally{
  sun.castShadow=renderer.shadowMap.enabled=false
  sun.position.copy(direction)
  sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()
 }
}

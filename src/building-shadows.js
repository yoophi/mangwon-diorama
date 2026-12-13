import * as T from 'three'

// Only refresh the local depth pass when the sun, casters or focus changes.
// Moving traffic and the overview use no extra shadow draw calls.
const cache=new WeakMap()
export function renderDistrict(renderer,scene,camera,sun,view,layers){
 const lod=+document.body.dataset.lod
 if(!layers.ground||!(layers.homes||layers.business||layers.other)||lod<2||sun.intensity<.05){
  renderer.render(scene,camera)
  return
 }
 const direction=sun.position.clone(),shadow=sun.shadow
 const half=view.walking?310:Math.max(260,Math.ceil(view.span/200)*180)
 const snap=half/8,x=Math.round(view.x/snap)*snap,z=Math.round(view.z/snap)*snap
 const y=Math.round((view.y||0)/25)*25
 let key=[x,y,z,half,layers.homes,layers.business,layers.other,...direction.toArray().map(n=>Math.round(n*150))].join('/')
 scene.traverseVisible(o=>{if(o.castShadow&&o.isMesh)key+=':'+o.id+','+o.geometry.drawRange.count})
 const old=cache.get(sun)
 const savedBias=shadow.normalBias
 shadow.mapSize.setScalar(innerWidth<=760?1024:2048)
 shadow.bias=-.00012;shadow.normalBias=Math.min(.7,half*.00056)
 Object.assign(shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:9500})
 shadow.camera.updateProjectionMatrix()
 sun.target.position.set(x,y,z);sun.target.updateMatrixWorld()
 sun.position.normalize().multiplyScalar(4800).add(sun.target.position)
 sun.castShadow=renderer.shadowMap.enabled=true
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=key!==old||!shadow.map
 try{
  renderer.render(scene,camera)
  cache.set(sun,key)
 }finally{
  shadow.normalBias=savedBias
  renderer.shadowMap.autoUpdate=true
  renderer.shadowMap.enabled=sun.castShadow=false
  sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()
  sun.position.copy(direction)
 }
}
export function invalidateShadow(sun){cache.delete(sun)}

export function roofMask(d){
 if(!d.rim)return new T.DataTexture(new Uint8Array([255]),1,1,T.RedFormat)
 const tex=new T.DataTexture(d.rim,512,512,T.RedFormat)
 tex.flipY=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true
 return tex
}
export function contact(ctx,paths,layers,walking){
 ctx.save()
 for(const [layer,vertices] of Object.entries(paths)){
  if(!layers[layer])continue
  ctx.beginPath()
  for(let i=0;i<vertices.length;i+=4){
   ctx.moveTo(vertices[i],vertices[i+1]);ctx.lineTo(vertices[i+2],vertices[i+3])
  }
  for(const [w,opacity] of [[4,.075],[2.3,.12],[1,.16]]){
   ctx.strokeStyle='rgba(41,31,26,'+opacity+')'
   ctx.lineWidth=walking?w*.5:w
   ctx.stroke()
  }
 }
 ctx.restore()
}

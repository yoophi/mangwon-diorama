import * as T from 'three'

// Add a final colour pass to the existing building material on first use.
// Never replace the mesh, its picking index, or the LOD transition shader.
const states=new WeakMap()
function tint(material,kind,active){
 let state=states.get(material)
 if(!state&&active){
  state={enabled:{value:false},color:{value:new T.Color()}}
  states.set(material,state)
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-subject-'+kind
  material.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.uniforms.mapSubject=state.enabled
   shader.uniforms.siteTint=state.color
   let source='siteTint'
   if(kind==='blocks')source='vColor.rgb'
   if(kind==='rows'){
    shader.vertexShader='attribute vec3 rowTint; varying vec3 vRowTint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRowTint=rowTint;')
    shader.fragmentShader='varying vec3 vRowTint;\n'+shader.fragmentShader
    source='vRowTint'
   }
   shader.fragmentShader='uniform bool mapSubject; uniform vec3 siteTint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
    'if(mapSubject) outgoingLight='+source+'*(0.77+0.23*abs(normal.z));\n#include <opaque_fragment>')
  }
  material.needsUpdate=true
 }
 if(state)state.enabled.value=!!active
 return state
}
export function tintSite(group,color){
 group.traverse(o=>{
  if(!o.isMesh)return
  const state=tint(o.material,'site',color)
  if(color)state.color.value.set(color)
 })
}
export function tintBlocks(o,theme){
 tint(o.material,'blocks',theme)
}
export function tintRows(mesh,filter,ids,tile,theme){
 const state=tint(mesh.material,'rows',theme)
 if(!theme||state.theme===theme)return
 state.theme=theme
 const g=mesh.geometry
 let attr=g.getAttribute('rowTint')
 if(!attr){
  attr=new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count*3),3,true)
  g.setAttribute('rowTint',attr)
 }
 const color=new T.Color()
 filter.eachRow((i,index,start,end)=>{
  color.set(theme.color(tile,ids?.[i]))
  for(let j=start;j<end;j++)attr.setXYZ(index[j],color.r,color.g,color.b)
 })
 attr.needsUpdate=true
}

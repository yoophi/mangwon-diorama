import {paintSchoolTexture} from './school-ground.js'
import * as T from 'three'

// Default ground.webp contains roads and baked shadows. Load clean layers
// only for the layer panel, keeping normal startup and the original view intact.
export function layerSurfaces(terrain,paint,split=false,dynamic=false,fields,cover){
 const original=terrain.material,clean=original.clone()
 clean.map=null
 const flat=new T.Scene()
 const paper=new T.MeshBasicMaterial({color:0xf4f0e7})
 flat.add(new T.Mesh(new T.PlaneGeometry(2000,2000).rotateX(-Math.PI/2),paper))
 const roads={value:null},enabled={value:false}
 function overlay(shader){
  Object.assign(shader.uniforms,{roadTexture:roads,showRoads:enabled})
  shader.fragmentShader='uniform sampler2D roadTexture; uniform bool showRoads;\n'+
   shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    if(showRoads){
     vec4 road=texture2D(roadTexture,vMapUv);
     diffuseColor.rgb=mix(diffuseColor.rgb,road.rgb,road.a);
    }`)
 }
 // The flat surface uses the same road coordinates, with no relief or lots.
 clean.onBeforeCompile=overlay
 paper.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec4 road=texture2D(map,vMapUv);
   diffuseColor.rgb=mix(diffuseColor.rgb,road.rgb,road.a);`)
 }
 let loading
 function prepare(){
  if(paint)return
  if(!loading)loading=Promise.all(['earth','network'].map(async name=>{
   const tex=await new T.TextureLoader().loadAsync(name+'.webp')
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
   return tex
  })).then(([earth,network])=>{
   paintSchoolTexture(earth,fields,cover)
   clean.map=earth;roads.value=paper.map=network
  }).catch(error=>{loading=null;throw error})
  return loading
 }
 function select(layers){
  enabled.value=layers.roads
  const full=!dynamic&&!split&&layers.roads&&layers.homes&&layers.business&&layers.other&&layers.trees
  if(!full&&paint&&!roads.value){
   const [earth,network,flatNetwork]=paint()
   clean.map=earth;roads.value=network;paper.map=flatNetwork||network
  }
  terrain.material=full?original:clean
 }
 function dispose(){
  // The active material and the flat mesh are released by the scene owner.
  const inactive=terrain.material===original?clean:original
  if(split)roads.value?.dispose()
  inactive.map?.dispose();inactive.dispose()
 }
 return {flat,prepare,select,dispose,materials:[original,clean]}
}

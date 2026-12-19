import * as T from 'three'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
import character from './kenney/character-m.json' with {type:'json'}
import sedan from './kenney/sedan.json' with {type:'json'}
import subway from './kenney/train-electric-subway-a.json' with {type:'json'}

// Geometry and atlases live for the viewer lifetime, not a streamed cell.
const cache=new Map()
export const characters=[...character.ids]
const columns=character.columns,rows=characters.length/columns
function atlasTexture(){
 const pixels=unzlibSync(Uint8Array.from(atob(character.atlas),c=>c.charCodeAt(0)))
 const map=new T.DataTexture(pixels,columns*character.size,rows*character.size)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true
 return map
}
// One draw per articulated part across all skins. Instanced colour carries
// the atlas cell, not a tint. The player selects a cell independently.
function skinMaterial(map,cell){
 const material=new T.MeshLambertMaterial({map})
 material.onBeforeCompile=shader=>{
  shader.uniforms.skinCell={value:cell}
  shader.vertexShader='uniform vec2 skinCell;\n'+shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
   #ifdef USE_INSTANCING_COLOR
    vec2 cell=instanceColor.xy;
    vColor.rgb=vec3(1.);
   #else
    vec2 cell=skinCell;
   #endif
   vMapUv=(fract(vMapUv)+cell)/vec2(${columns}.0,${rows}.0);`)
 }
 return material
}
export function skinCell(index,target){
 return target.set(index%columns,Math.floor(index/columns))
}

function kit(source,onLoad){
 if(cache.has(source))return cache.get(source)
 const bytes=Uint8Array.from(atob(source.parts),c=>c.charCodeAt(0))
 const parts=JSON.parse(new TextDecoder().decode(unzlibSync(bytes)))
 for(const [name,[xyz,normals,uv,indices]] of Object.entries(parts)){
  const g=new T.BufferGeometry()
  g.name=source.name+'/'+name
  g.setAttribute('position',new T.Float32BufferAttribute(xyz.map(v=>v/10000),3))
  g.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv.map(v=>v/10000),2))
  g.setIndex(indices)
  parts[name]=g
 }
 const map=source===character?atlasTexture():typeof document==='undefined'?new T.Texture():new T.TextureLoader().load('data:image/png;base64,'+source.atlas,onLoad)
 map.flipY=false
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.NearestFilter
 map.colorSpace=T.SRGBColorSpace
 const material=source===character?skinMaterial(map,new T.Vector2()):new T.MeshLambertMaterial({map})
 const model={parts,material}
 cache.set(source,model)
 return model
}
export const carKit=()=>kit(sedan)
export const trainKit=onLoad=>kit(subway,onLoad)

export const blockHeight=Math.fround(2.7)
export const humanHeight=1.76
// GLB joint origins in model space. Forward is +Z, with opposite arm/leg pairs.
export function blockyParts(cell){
 const {parts,material:shared}=kit(character)
 const material=cell?skinMaterial(shared.map,cell):shared
 return Object.entries(parts).map(([name,geometry])=>{
  const arm=name.startsWith('arm'),sign=name.endsWith('left')?1:-1
  const pivot=arm?1.8:1,z=arm?-.1:0
  const amplitude=name==='torso'?0:sign*(arm?-.19:.42)
  const matrix=new T.Matrix4(),offset=new T.Matrix4().makeTranslation(0,-pivot,-z)
  return {geometry,material,pose(swing){
   return matrix.makeRotationX(amplitude*swing).setPosition(0,pivot,z).multiply(offset)
  }}
 })
}
// Counter the vertical displacement of the lowest corner of a swinging boot.
export function footOffset(swing){
 const angle=Math.abs(swing)*.42
 return Math.cos(angle)+.2*Math.sin(angle)-1
}

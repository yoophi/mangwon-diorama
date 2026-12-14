import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {railBounds,railSurface,railMaterial} from '../src/rail-surface.js'
import {riverMaterial} from '../src/han-water.js'
import {makeRelief} from '../src/relief.js'
import {left,right,north,south,cx,cz} from '../src/metro-grid.js'

test('노선 범위는 회전·경사·세로 화면에서 지형의 위아래 모서리를 포함한다',()=>{
 for(const a of [0,.8,2.1,-1.1,3.4])for(const e of [Math.PI/18,.79,Math.PI/2]){
  const span=1600,y=30
  const {x0,x1,z0,z1}=railBounds({x:cx,y,z:cz,a,e,span},390,844)
  for(const alt of [0,820])for(const i of [-1,1])for(const j of [-1,1]){
   const u=span*i/2,v=span*j*844/390/2/Math.sin(e)+(alt-y)/Math.tan(e)
   const x=cx+u*Math.cos(a)+v*Math.sin(a),z=cz-u*Math.sin(a)+v*Math.cos(a)
   if(x>=left&&x<=right&&z>=north&&z<=south){
    assert.ok(x>=x0-1e-6&&x<=x1+1e-6&&z>=z0-1e-6&&z<=z1+1e-6)
   }
  }
 }
})

test('한강·표고·상세 도로가 동일한 노선 텍스처를 사용하고 짧은 이동은 다시 그리지 않는다',t=>{
 const ctx={canvas:{width:2048},resetTransform(){},clearRect(){},setTransform(){}}
 const canvas={getContext:()=>ctx}
 const env={innerWidth:1024,innerHeight:768,document:{createElement:()=>canvas}}
 for(const [key,value] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
 }
 const base=new T.MeshLambertMaterial()
 riverMaterial(base)
 const relief=makeRelief(T,new T.PlaneGeometry()).material
 const shaders=[base,relief,new T.MeshLambertMaterial()].map(material=>{
  railMaterial(material)
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <opaque_fragment>'}
  material.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/modelMatrix.*position/)
  assert.match(shader.fragmentShader,/mix\(outgoingLight,ink.rgb,ink.a\)/)
  assert.ok(material.depthTest&&material.depthWrite)
  return shader
 })
 assert.match(shaders[0].fragmentShader,/hanColor/)
 assert.match(shaders[1].fragmentShader,/heightRange/)
 const graph={links:[],stops:[]},pose={x:0,z:0,a:0,e:.8,span:1200,y:22}
 const {railMap,railEnabled}=shaders[0].uniforms
 assert.equal(railMap.value,null)
 railSurface(graph,pose)
 assert.ok(railEnabled.value)
 for(const s of shaders)assert.equal(s.uniforms.railMap,railMap)
 const version=railMap.value.version
 railSurface(graph,{...pose,x:50})
 assert.equal(railMap.value.version,version)
 railSurface(graph,{...pose,x:1100})
 assert.equal(railMap.value.version,version+1)
 railSurface({...graph},{...pose,x:1100},true)
 assert.equal(railMap.value.version,version+2)
 railSurface(null)
 assert.equal(railEnabled.value,false)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshLambertMaterial,ShaderLib} from 'three'
import {left,north,width,depth} from '../src/metro-grid.js'
import {cell,step,samples,pitch,across,unpackWater,waterSurface} from '../src/metro-water.js'
import {riverMaterial} from '../src/han-water.js'
import {railMaterial} from '../src/rail-surface.js'

const file=readFileSync('dist/metro-water.bin')
const bytes=gunzipSync(file)
const {lookup,field,height}=unpackWater(bytes)
const stride=across*pitch
function sample(x,z,dx=0,dz=0){
 const u=x-left,v=z-north
 const i=2*(Math.floor(v/cell)*width/cell+Math.floor(u/cell))
 if(!lookup[i])return 0
 const col=(lookup[i]-1)*pitch+1+Math.floor(u%cell/step)+dx
 const row=(lookup[i+1]-1)*pitch+1+Math.floor(v%cell/step)+dz
 return field[row*stride+col]-128
}

test('전경 수면은 한강 양안의 지류와 도심의 가는 하천을 호수와 구분한다',()=>{
 for(const p of [[-655,640],[-1663,4534],[15213,5941],[12951,-771],[7500,-1435],[14412,-7980]]){
  assert(sample(...p)>64,'하천 '+p)
 }
 for(const p of [[17833,4845],[17343,5241],[15229,1724],[15291,1562]]){
  assert(sample(...p)<-64,'호수 '+p)
 }
 for(const p of [[-924,-185],[17604,4740],[17230,4400],[4700,1300]]){
  assert(Math.abs(sample(...p))<64,'육지 '+p)
 }
})
test('석촌호수는 2 km 원본 경계에서 이어지고 250 m 조각의 보간 여백은 이웃과 같다',()=>{
 assert(sample(17700,4995)<-64&&sample(17700,5005)<-64)
 const half=step/2
 for(let z=north;z<north+depth;z+=cell)for(let x=left;x<left+width;x+=cell){
  const i=2*((z-north)/cell*width/cell+(x-left)/cell)
  if(!lookup[i])continue
  assert(lookup[i]<=across&&lookup[i+1]*pitch<=height)
  for(let k=0;k<samples;k+=5){
   const a=x+half+k*step,b=z+half+k*step
   if(x>left)assert.equal(sample(x+half,b,-1),sample(x-half,b))
   if(z>north)assert.equal(sample(a,z+half,0,-1),sample(a,z-half))
  }
 }
})
test('전경 수면은 압축된 단일 자료로 불러오며 잘린 파일을 거부한다',()=>{
 assert(file.length<800*1024)
 assert(bytes.length<8*1024*1024)
 assert.throws(()=>unpackWater(bytes.subarray(1)),/수면/)
})
test('수면이 준비되기 전에는 배경을 유지하고 한강 효과와 지하철을 순서대로 그린다',()=>{
 const m=new MeshLambertMaterial(),surface=waterSurface(m)
 riverMaterial(m)
 railMaterial(m)
 const shader={...ShaderLib.lambert,uniforms:{}}
 m.onBeforeCompile(shader)
 surface.show(true)
 assert.equal(shader.uniforms.waterEnabled.value,false)
 const f=shader.fragmentShader
 const water=f.indexOf('diffuseColor.rgb=overviewWater('),han=f.indexOf('outgoingLight=hanColor(')
 assert(water>=0&&water<han&&han<f.indexOf('outgoingLight=mix(outgoingLight,ink.rgb'))
})

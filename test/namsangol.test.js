import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {inside} from '../src/geography.js'
import {hanokKey,hanokModel} from '../src/namsangol.js'
import {middleGeometry} from '../src/metro-middle.js'

const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/x4z0-'+id+'.bin')))
test('남산골 전통가옥과 천우각은 중간·상세 모델에서 같은 열 개의 윤곽으로 남는다',()=>{
 const detail=Array.from({length:16},(_,i)=>read(i)).flatMap(d=>d.namsan?d.buildings.map(hanokKey).filter(Boolean):[])
 const middle=[]
 for(const d of [0,1,2,3].flatMap(i=>read('m'+i))){
  if(!Object.keys(d.hanoks).length)continue
  for(const [id] of d.houses)if(d.hanoks[id])middle.push(d.hanoks[id])
  middleGeometry(d)
  assert.equal(d.city.ends.length,d.houses.length)
  assert(d.city.attributes.position[0].every(Number.isFinite))
 }
 assert.equal(new Set(detail).size,10)
 assert.deepEqual(middle.sort(),detail.sort())
})
test('용마루와 처마 아래의 안마당은 두 단계 모두 열려 있다',()=>{
 const key='38.67,-497.7,23',c=Math.cos(.07),s=Math.sin(.07)
 const center=[28*c-35*s,-450-28*s-35*c]
 for(const detail of [false,true]){
  let high=0
  hanokModel(key,0,-2,(a,b,c)=>{
   const top=[a,b,c]
   high=Math.max(high,a[1],b[1],c[1])
   if(top.every(p=>p[1]>=3))assert(!inside(center,top.map(([x,,z])=>[x,z])))
  },detail)
  assert(high>4.5&&high<7)
 }
})

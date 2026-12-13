import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {regions} from '../src/regions.js'
import {width,depth,fit,left,north} from '../src/metro-grid.js'
test('서울 전경은 304개 구역의 실제 표고를 공유하며 모든 화면에 들어간다',()=>{
 const heights=readFileSync('dist/metro-height.bin')
 assert.equal(heights.length,305*257*2)
 for(const q of regions){
  const col=(q.x-left)/125,row=(q.z-north)/125
  assert.ok(heights.readUInt16LE(2*(row*305+col))<=8110)
 }
 for(const [w,h] of [[390,844],[1200,750],[844,390]]){
  const span=fit(w,h)
  assert.ok(span>width&&span*h/w>depth*Math.sin(.79)+600)
 }
})
import {at,encodePose,readPose,shift} from '../src/metro-grid.js'
test('연속 시야를 주소로 복원하고 망원에서 동쪽 경계를 넘는다',()=>{
 const v={x:950,z:0,a:0,e:.7,span:3000,y:12}
 assert.deepEqual(readPose(encodePose(v)),v)
 assert.equal(readPose('#v=0,0,0,1,0,0'),undefined)
 assert.equal(at(v.x,0).id,'c')
 assert.equal(at(shift(v,51,0,1).x,0).id,'e')
 for(const q of regions)assert.equal(at(q.x,q.z),q)
})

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

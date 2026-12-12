import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {meters,heightText} from '../src/heights.js'
const read=file=>JSON.parse(readFileSync('dist/'+file+'.json'))
test('지적도와 건물 높이 출처',()=>{
 const {buildings}=read('map')
 assert.equal(read('parcels').length,8224)
 assert.equal(buildings.length,5816)
 assert.equal(buildings.filter(b=>b[3]).length,3178)
 for(const b of buildings){
  assert.ok(meters(b)>0)
  assert.ok(heightText(b).includes(b[3]?'대장':'추정'))
 }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {at} from '../src/metro-grid.js'
import data from '../src/tour-buildings.json' with {type:'json'}

test('서울 투어 건축물 100개는 각기 다른 원본 건물과 제원을 갖는다',()=>{
 const spec=readFileSync('scripts/tour-buildings.tsv','utf8').trim().split('\n').slice(1)
 assert.equal(spec.length,100)
 assert.equal(data.length,100)
 assert.equal(new Set(data.map(s=>s.name)).size,100)
 assert.equal(new Set(data.map(s=>s.id)).size,100)
 const used=new Set()
 for(const [i,s] of data.entries()){
  const [id,rows,district,name,profile,palette,address,floors,height,feature]=spec[i].split('\t')
  assert.deepEqual([s.id,s.area,s.name,s.tour,s.palette,s.address,s.floors,s.height,s.feature],
    ['tour-'+id,district,name,profile,palette,address,+floors,+height,feature])
  assert.equal(at(s.x,s.z).id,s.tile,s.id)
  const refs=Object.entries(s.rows).flatMap(([tile,indices])=>indices.map(i=>tile+':'+i))
  assert.deepEqual(refs,rows.split(','))
  for(const k of refs){
   assert.ok(!used.has(k),k)
   used.add(k)
  }
  assert.ok(s.outline.length>=3&&s.height>0&&s.w>0&&s.d>0)
  assert.ok(s.outline.every(([x,z])=>Math.abs(x)<=s.w/2+.02&&Math.abs(z)<=s.d/2+.02),s.id)
 }
 assert.equal(used.size,111)
})

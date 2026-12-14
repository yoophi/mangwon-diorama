import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {sites} from '../src/landmark-sites.js'
import {makeLandmark} from '../src/landmarks.js'
import {inside} from '../src/geography.js'
import {prepareParks} from '../scripts/park-pads.js'
import groves from '../scripts/olympic-groves.json' with {type:'json'}

const lone=sites.find(s=>s.id==='park-tree')
test('나홀로나무는 전용 모형 하나로 높이와 수관 비율, 단계별 삼각형 예산을 지킨다',()=>{
 assert.deepEqual([lone.x,lone.z,lone.tile,lone.rows],[19163.2,3603,'x10z2',{}])
 assert.equal(sites.filter(s=>Math.hypot(s.x-lone.x,s.z-lone.z)<1).length,1)
 for(const [level,budget] of [[1,300],[1.5,1500],[2,8000],[3,20000]]){
  const model=makeLandmark(lone,level),b=new Box3().setFromObject(model)
  assert.equal(model.children.length,1)
  const g=model.children[0].geometry
  assert(g.index.count/3<=budget)
  assert(g.index.array.every(i=>i<g.attributes.position.count))
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  assert.equal(b.max.y-lone.ground,10)
  assert(b.max.x-b.min.x>6.7&&b.max.x-b.min.x<8.5)
  assert(b.max.z-b.min.z>6&&b.max.z-b.min.z<7.5)
 }
})

test('올림픽공원 두 조각의 군락은 경계 안에서 한 번만 배치하고 잔디밭과 가로수를 보존한다',()=>{
 const remaining=new Set(groves.map(([x,z])=>[x,z].join()))
 assert.equal(remaining.size,groves.length)
 for(const [id,area,x] of [['x9z2',12,18000],['x10z2',8,20000]]){
  const read=dir=>JSON.parse(readFileSync(dir+'/tiles/'+id+'.json'))
  const source=read('public'),d=read('dist')
  assert.deepEqual(d.street,source.street)
  assert.deepEqual(d.canopy,source.canopy)
  const outside=data=>data.trees.filter(p=>!inside(p,d.areas[area][0]))
  assert.deepEqual(outside(d),outside(source))
  const saved=d.trees
  prepareParks({id,x,z:4000},d)
  assert.deepEqual(d.trees,saved)
  for(const [u,v] of d.trees){
   assert(Math.hypot(x+u-lone.x,4000+v-lone.z)>80)
   if(inside([u,v],d.areas[area][0]))assert(remaining.delete([x+u,4000+v].join()))
  }
 }
 assert.equal(remaining.size,0)
})

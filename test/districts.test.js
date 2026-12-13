import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {districts,prepareDistricts} from '../src/district-sites.js'
import {sites} from '../src/landmark-sites.js'
import {regions} from '../src/regions.js'
import {makeLandmark} from '../src/landmarks.js'
import {elevation} from '../src/geography.js'

test('자치구별 한 곳씩 검색 가능하며 서로 다른 모델과 원본을 사용한다',()=>{
 const names='강남 강동 강북 강서 관악 광진 구로 금천 노원 도봉 동대문 동작 마포 서대문 서초 성동 성북 송파 양천 영등포 용산 은평 종로 중 중랑'.split(' ').map(n=>n+'구')
 assert.deepEqual(districts.map(s=>s.district).sort(),names.sort())
 assert.equal(new Set(sites.map(s=>s.id)).size,sites.length)
 const seen=new Set()
 for(const s of sites)for(const [id,indices] of Object.entries(s.rows))for(const i of indices){
  const key=id+':'+i
  assert(!seen.has(key),key);seen.add(key)
 }
 for(const s of districts){
  assert(s.alias.includes(s.district))
  const {x,z}=regions.find(q=>q.id===s.tile)
  assert(Math.abs(x-s.x)<1000&&Math.abs(z-s.z)<1000,s.name)
  const g=makeLandmark(s,3),{min,max}=new Box3().setFromObject(g)
  assert(g.children.length<=2)
  for(const p of [min,max])assert(Math.max(Math.abs(s.x-p.x),Math.abs(s.z-p.z))<=s.width/2,s.id)
  assert(max.y<=s.ground+s.height+1,s.id)
 }
})
test('공원 모형의 지표 보정은 도로와 외부 표고 및 가로수를 유지한다',()=>{
 for(const s of districts.filter(s=>['mirror','pool','bmx','field','fountain'].includes(s.id))){
  const q=regions.find(r=>r.id===s.tile)
  const d=JSON.parse(readFileSync('public/'+(q.id==='c'?'map':'tiles/'+q.id)+'.json'))
  const before=JSON.stringify([d.roads,d.street,d.terrain[64][64],d.terrain.at(-1).at(-1)])
  prepareDistricts(q,d)
  assert.equal(JSON.stringify([d.roads,d.street,d.terrain[64][64],d.terrain.at(-1).at(-1)]),before)
  assert(Math.abs(elevation(d.terrain,s.x-q.x,s.z-q.z)-s.ground)<.15,s.name)
 }
})
test('광나루 트랙이 닿는 네 구역이 같은 교차점 높이를 쓴다',()=>{
 const corners=[]
 for(const id of ['x9z0','x9z1','x10z0','x10z1']){
  const q=regions.find(r=>r.id===id)
  const d=JSON.parse(readFileSync('public/tiles/'+id+'.json'))
  prepareDistricts(q,d)
  const value=elevation(d.terrain,19000-q.x,1000-q.z)
  corners.push(value)
 }
 assert.equal(new Set(corners).size,1,corners.join())
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {precincts} from '../src/palace-sites.js'
import {preparePalaces} from '../src/palace-grounds.js'
import {makeLandmark} from '../src/landmarks.js'
import {elevation} from '../src/geography.js'
import {regions} from '../src/regions.js'

const tiles=new Map()
function tile(id){
 if(!tiles.has(id)){
  const q=regions.find(r=>r.id===id)
  const data=JSON.parse(readFileSync('public/tiles/'+id+'.json'))
  const street=JSON.stringify(data.street),roads=JSON.stringify(data.roads)
  preparePalaces(q,data)
  assert.equal(JSON.stringify(data.street),street)
  assert.equal(JSON.stringify(data.roads),roads)
  tiles.set(id,{...q,...data})
 }
 return tiles.get(id)
}
test('고궁 검색으로 5대 궁궐의 정전을 찾으며 명정전은 동쪽을 향한다',()=>{
 const halls=precincts.filter(s=>s.alias.includes('고궁'))
 assert.deepEqual(halls.map(s=>s.name),['경복궁 근정전','창덕궁 인정전','창경궁 명정전','덕수궁 중화전','경희궁 숭정전'])
 assert(-Math.sin(halls[2].angle*Math.PI/180)>.99)
})
test('전각의 기단과 지표가 만나며 각 원본을 한 번만 교체한다',()=>{
 const seen=new Set()
 for(const s of precincts){
  const d=tile(s.tile)
  const y=elevation(d.terrain,s.x-d.x,s.z-d.z)
  assert(Math.abs(y-s.ground)<.6,s.name+' '+y)
  for(const key of s.rows[s.tile]){
   const ref=s.tile+':'+key
   assert(!seen.has(ref),ref)
   seen.add(ref)
  }
  const group=makeLandmark(s,3)
  assert(group.children.length<=2)
  const {min,max}=new Box3().setFromObject(group)
  for(const p of [min,max]){
   assert(Math.max(Math.abs(p.x-s.x),Math.abs(p.z-s.z))<=s.width/2,s.name)
  }
  assert(max.y<=s.ground+s.height+1,s.name)
 }
})

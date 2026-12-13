import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {precincts} from '../src/palace-sites.js'
import {preparePalaces} from '../src/palace-grounds.js'
import {makeLandmark} from '../src/landmarks.js'
import {inside,elevation} from '../src/geography.js'
import {regions} from '../src/regions.js'

const tiles=new Map()
function tile(id){
 if(!tiles.has(id)){
  const q=regions.find(r=>r.id===id)
  const data=JSON.parse(readFileSync('public/tiles/'+id+'.json'))
  const street=JSON.stringify(data.street),roads=JSON.stringify(data.roads)
  const trees=new Set(data.trees)
  preparePalaces(q,data)
  const water=data.areas.filter(([,kind])=>kind==='water')
  for(const point of data.trees)if(!trees.has(point)){
   assert(!water.some(([p])=>inside(point,p)),id+' '+point)
  }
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
test('향원지와 춘당지가 구역 경계에서 같은 수면 높이로 이어진다',()=>{
 for(const [column,x,y] of [[3,6499,55],[4,8065,39]]){
  const south=tile('x'+column+'z-1'),north=tile('x'+column+'z-2')
  for(const offset of [-16,0,16]){
   assert.equal(elevation(south.terrain,x+offset-south.x,-1000),y)
   assert.equal(elevation(north.terrain,x+offset-north.x,1000),y)
  }
 }
})

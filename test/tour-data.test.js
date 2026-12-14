import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {at} from '../src/metro-grid.js'
import data from '../src/tour-buildings.json' with {type:'json'}
import {nonStation} from '../src/subway.js'
import {prepareTourSites,tourSites,tourPose} from '../src/tour-sites.js'
import {regions} from '../src/regions.js'

test('서울 투어 건축물 100개는 각기 다른 원본 건물과 제원을 갖는다',()=>{
 const spec=readFileSync('scripts/tour-buildings.tsv','utf8').trim().split('\n').slice(1)
 assert.equal(spec.length,100)
 assert.equal(data.length,100)
 assert.equal(new Set(data.map(s=>s.name)).size,100)
 assert.equal(new Set(data.map(s=>s.id)).size,100)
 assert.equal(new Set(spec.map(r=>r.split('\t')[10])).size,100)
 const used=new Set()
 for(const [i,s] of data.entries()){
  const [id,rows,district,name,profile,palette,address,floors,height,feature,register]=spec[i].split('\t')
  assert.match(register,id==='cathedral'?/^-$/ : /^\d+$/)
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

test('잠실 경기장 양쪽 구역의 지표가 경기장을 뚫지 않고 롯데월드 지붕이 드러난다',()=>{
 for(const s of tourSites.filter(q=>['stadium','resort'].includes(q.tour))){
  const edge=[]
  for(const id of Object.keys(s.rows)){
   const region=regions.find(q=>q.id===id)
   const d=JSON.parse(readFileSync('public/tiles/'+id+'.json'))
   const original=d.terrain.map(r=>r.slice())
   prepareTourSites(region,d)
   const n=d.terrain.length-1
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const distance=Math.hypot(region.x-1000+i*2000/n-s.x,region.z-1000+j*2000/n-s.z)
    if(distance<99)assert(d.terrain[j][i]<=s.ground)
    if(distance>s.width/2)assert.equal(d.terrain[j][i],original[j][i])
    if(s.tour==='stadium'&&distance<99&&(i===0||i===n))edge.push(d.terrain[j][i])
   }
  }
  if(s.tour==='stadium'){
   assert(edge.length>0)
   assert.deepEqual(edge.slice(0,edge.length/2),edge.slice(edge.length/2))
  }
 }
})

test('역 이름 중복 필터를 거쳐도 100개가 검색되며 수직·수평 화면에서 유효한 시점을 갖는다',()=>{
 assert.equal(tourSites.filter(nonStation).length,100)
 for(const s of tourSites)for(const aspect of [.45,1,1.8]){
  const v=tourPose(s,aspect)
  assert(Object.values(v).every(Number.isFinite))
  assert(v.span>=s.width&&v.span>=s.height*aspect)
 }
})

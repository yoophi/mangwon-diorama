import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {sites} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace} from '../src/landmarks.js'
import {yeouido,yeouidoPlaces} from '../src/yeouido-sites.js'

const [head,...lines]=readFileSync('scripts/yeouido.tsv','utf8').trim().split('\n').map(s=>s.split('\t'))
const rows=lines.map(line=>Object.fromEntries(head.map((key,i)=>[key,line[i]])))
const index=JSON.parse(readFileSync('dist/metro-data/index.json'))

test('여의도 대장과 원본 타일에서 수집한 모든 조각은 전용 모형 한 곳에만 속한다',()=>{
 const tiles=new Map()
 const legacy=index.find(q=>q.id==='x2z2').places.filter(([name])=>name==='63빌딩')
 assert.equal(legacy.length,1)
 assert.equal(new Set(rows.map(r=>r.object)).size,98)
 assert.equal(new Set(rows.filter(r=>r.register!=='-').map(r=>r.register)).size,82)
 assert.equal(rows.filter(r=>+r.raw>=15).length,85)
 assert.equal(rows.filter(r=>+r.raw<15&&+r.floors>=15).length,13)
 assert.equal(rows.filter(r=>r.profile==='annex').length,4)
 const refs=new Set()
 for(const r of rows){
  const id=r.profile==='existing'?r.name:'yd-'+r.object
  for(const ref of r.rows.split(',')){
   assert(!refs.has(ref),ref)
   refs.add(ref)
   const [tile,i]=ref.split(':')
   if(!tiles.has(tile))tiles.set(tile,JSON.parse(readFileSync('public/tiles/'+tile+'.json')).buildings)
   assert.equal(tiles.get(tile)[i][1],+r.raw,ref)
   const owners=sites.filter(s=>s.rows[tile]?.includes(+i))
   assert.deepEqual(owners.map(s=>s.id),id==='63'?[]:[id],ref)
   if(id==='63')assert.equal(ref,'x2z2:262')
   if(r.profile==='existing')continue
   const [s]=owners
   assert.equal(s.floors,+r.floors)
   assert.equal(s.height,+r.height)
   assert.equal(s.source,r.heightSource)
   assert.equal(s.layer,r.layer)
   assert(s.height>=s.floors*2.5)
   if(s.source==='osm')assert.notEqual(r.way,'-')
   if(s.source==='register')assert.notEqual(r.register,'-')
  }
 }
 assert.equal(refs.size,99)
})

test('여의도 고층 검색은 부속동을 제외하고 기존 모델을 포함해 높이순으로 탐색한다',()=>{
 const named=index.flatMap(q=>q.places.map(([name])=>({name})))
 const results=yeouidoPlaces([...sites.map(sitePlace),...named])
 assert.equal(results.length,93)
 assert.equal(new Set(results.map(q=>q.name)).size,93)
 assert(results.every((q,i)=>q.highrise.floors>=15&&(!i||q.highrise.height<=results[i-1].highrise.height)))
 assert.deepEqual(results.slice(0,2).map(q=>q.name),['파크원 타워1','Three IFC'])
 for(const name of ['63빌딩','TP타워','브라이튼 여의도 103동','여의도성모병원 본관','삼부아파트 1동']){
  assert(results.some(q=>q.name===name),name)
 }
})

test('저층부 위의 개별 동은 모든 줌 단계에서 지면 아래부터 지정한 높이까지 유지된다',()=>{
 assert.equal(yeouido.length,87)
 assert.equal(yeouido.filter(s=>s.towers).length,13)
 const krx=yeouido.find(s=>s.name.startsWith('한국거래소'))
 assert.deepEqual(krx.towers.map(t=>t.floors),[15,21,6])
 for(const s of yeouido)for(const level of [1,1.5,2,3]){
  const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
  assert(Math.abs(bounds.max.y-s.ground-s.height)<.05,s.name)
  assert(bounds.min.y<s.ground,s.name)
  assert(group.children.length<=2,s.name)
 }
})

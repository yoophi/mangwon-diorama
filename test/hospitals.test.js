import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteCode} from '../src/building-themes.js'
import {sites} from '../src/landmark-sites.js'
import {largeSites} from '../src/large-sites.js'
import {hospitalPlaces,hospitalMatches} from '../src/hospital-sites.js'
import {hospitalGrid} from '../src/hospital-models.js'
import {campuses} from '../src/campuses.js'
import raw from '../src/campuses.json' with {type:'json'}
import roofs from '../src/campus-roofs.json' with {type:'json'}
import {buildingLayer} from '../src/model-layers.js'
import {elevation} from '../src/geography.js'

const blocks=sites.filter(s=>s.hospital)
const places=hospitalPlaces(sites)
test('병원 17곳은 캠퍼스나 동 수와 무관하게 기관별로 검색된다',()=>{
 assert.equal(places.length,17)
 assert.equal(new Set(places.map(q=>q.hospital)).size,17)
 for(const [term,n] of [['대형병원',17],['상급종합병원',14],['공공병원',3],['시립병원',3],['삼성',2],['세브란스',2],['고려대학교',2],['서울성모',1],['서울대병원',1],['신촌세브란스',1],['보라매로5길20',1],['고대안암병원',1],['건대병원',1],['이대서울병원',0]]){
  assert.equal(hospitalMatches(places,term).length,n,term)
 }
 for(const q of places){
  assert([q.x,q.y,q.z,q.span].every(Number.isFinite))
  for(const s of blocks.filter(s=>s.hospital===q.hospital)){
   assert(Math.abs(s.x-q.x)+s.width/2<=q.span/2+.01)
   assert(Math.abs(s.z-q.z)+s.width/2<=q.span/2+.01)
  }
 }
 const one=blocks.find(s=>s.id==='hospital-snu-child')
 const [q]=hospitalPlaces([one])
 assert.equal(q.x,one.x)
 assert.equal(q.name,'서울대학교병원')
})

test('병원 전용 27개 모형은 원본 30조각을 단독 소유하며 기존 대학 건물 5개만 이관한다',()=>{
 assert.equal(blocks.length,27)
 assert.equal(blocks.filter(s=>s.large).length,15)
 const keys=rows=>Object.entries(rows).flatMap(([tile,list])=>list.map(([i])=>tile+':'+i))
 const original=new Set(raw.flatMap(c=>keys(c.rows)))
 const active=new Set(campuses.flatMap(c=>keys(c.rows)))
 const moved=[...original].filter(k=>!active.has(k)).sort()
 assert.deepEqual(moved,['x4z-1:6443','x4z-1:6488','x4z-1:7780','x5z-2:972','x7z-2:2682'])
 const seen=new Set()
 for(const s of blocks){
  if(s.large)assert.deepEqual(s.rows,largeSites.find(a=>a.id===s.id).rows)
  for(const [tile,rows] of Object.entries(s.rows)){
   const {buildings,terrain}=JSON.parse(readFileSync('dist/tiles/'+tile+'.json'))
   for(const i of rows){
    const k=tile+':'+i,b=buildings[i]
    assert(!active.has(k)&&!seen.has(k),k)
    assert.deepEqual(sites.filter(t=>t.rows[tile]?.includes(i)).map(t=>t.id),[s.id])
    seen.add(k)
    if(original.has(k))assert.equal(s.roofTone,roofs[tile][i][0])
    assert.equal(s.layer,original.has(k)?'other':buildingLayer(b),k)
    for(const [x,z] of b[0]){
     const y=elevation(terrain,x,z)
     assert(s.ground-s.depth<y&&y<s.ground+s.base,k)
    }
   }
  }
 }
 assert.equal(seen.size,30)
 assert(moved.every(k=>seen.has(k)))
 for(const k of ['x3z-1:2672','x5z-2:2900'])assert(!seen.has(k))
})

test('동관·서관의 대장 높이와 추정 높이를 구별하고 병동 조명 간격을 유지한다',()=>{
 assert.deepEqual(blocks.filter(s=>s.source!=='register').map(s=>[s.id,s.source,s.height]),[['large-33755727','estimate',55.9]])
 assert.deepEqual(blocks.find(s=>s.id==='large-34183146').towers.map(t=>t.height).sort(),[57.4,80.2])
 assert.equal(blocks.find(s=>s.hospital==='ku').height,56.7)
 for(const s of blocks){
  assert.equal(siteCode(s,()=>0)%8,5)
  const [base,pitch]=hospitalGrid(s)
  assert.equal(s.base,base)
  assert(pitch>0&&Number.isFinite(pitch))
  assert.equal(Math.max(...s.towers.map(t=>t.height)),s.height)
 }
})

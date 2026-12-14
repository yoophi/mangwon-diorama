import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {commercial,commercialPlaces,gangnamCommercial} from '../src/commercial-sites.js'
import {sites,replacements} from '../src/landmark-sites.js'
import {sitePlace} from '../src/landmarks.js'
import {gangnamOrigin} from '../src/city-sites.js'
import {elevation} from '../src/geography.js'
import {regions} from '../src/regions.js'

function read(filename){
 const [head,...lines]=readFileSync('scripts/'+filename+'.tsv','utf8').trimEnd().split('\n').map(line=>line.split('\t'))
 return lines.map(cols=>Object.fromEntries(head.map((name,i)=>[name,cols[i]])))
}
const book=read('commercial'),pending=read('commercial-review')
const byId=new Map(commercial.map(s=>[s.id,s]))

test('상업·업무 대장 2,004건은 전용 모형 또는 보류 목록 중 한쪽에만 포함된다',()=>{
 const represented=new Set(book.flatMap(r=>r.register.split(',')))
 assert.equal(represented.size,1702)
 assert.equal(pending.length,302)
 for(const r of pending){
  assert(!represented.has(r.register))
  represented.add(r.register)
 }
 assert.equal(represented.size,2004)
 assert.equal(new Set(book.map(r=>r.object)).size,1701)
 assert.equal(book.filter(r=>r.existing).length,114)
 assert.equal(new Set(commercial.map(s=>s.address.split(' ')[0])).size,25)
 assert.equal(commercial.filter(s=>s.floors===15).length,576)
 assert.equal(commercial.filter(s=>s.source==='estimate').length,62)
 for(const r of [...book,...pending]){
  assert(+r.floors>=15)
  assert.match(r.use,/근린생활|판매|업무시설|숙박시설/)
 }
 const owners=new Map()
 for(const s of sites)for(const [tile,indices] of Object.entries(s.rows))for(const i of indices)owners.set(tile+':'+i,s.id)
 for(const r of book){
  for(const ref of r.rows.split(',')){
   assert.equal(owners.get(ref),r.existing==='63'?undefined:r.existing||'biz-'+r.object,ref)
  }
  if(r.existing)continue
  const s=byId.get('biz-'+r.object)
  assert.equal(s.name,r.name)
  assert.equal(s.layer,'business')
  assert.equal(s.height,+r.height)
  assert.equal(s.floors,+r.floors)
  assert.ok(s.height>=2.2*s.floors&&s.height<=6*s.floors+2)
  if(s.source==='osm')assert.ok(+r.way)
  assert.equal(s.source,r.source)
 }
})

test('별도 강남 구역의 위치, 레이어와 독립 지면을 반영하고 원본을 한 번만 제외한다',()=>{
 const {buildings,terrain}=JSON.parse(readFileSync('public/tiles/gangnam.json'))
 const excluded=replacements('gangnam',buildings),owned=new Set()
 assert.equal(gangnamCommercial.length,146)
 for(const s of gangnamCommercial){
  const m=byId.get(s.id)
  assert.equal(s.layer,'business')
  assert.equal(s.tile,'gangnam')
  assert.equal(s.x,m.x-gangnamOrigin[0])
  assert.equal(s.z,m.z-gangnamOrigin[1])
  for(const idx of s.rows.gangnam){
   assert(!owned.has(idx))
   owned.add(idx)
   const b=buildings[idx]
   assert(excluded.has(b))
   for(const [x,z] of b[0]){
    assert(Math.hypot(x-s.x,z-s.z)<s.width)
    assert(s.ground-s.depth<elevation(terrain,x,z),s.name)
   }
  }
 }
})

test('여러 구역에 걸친 모형, 저층 상가와 업무동 높이 및 검색 순서',()=>{
 const byTile=new Map(regions.map(t=>[t.id,t]))
 const split=commercial.filter(s=>Object.keys(s.rows).length>1)
 assert.equal(split.length,74)
 for(const s of split)for(const tile of Object.keys(s.rows)){
  const q=byTile.get(tile)
  assert(Math.hypot(s.x-q.x,s.z-q.z)<1415+s.width)
 }
 const parnas=byId.get('biz-34026510')
 assert.deepEqual(parnas.towers.map(t=>[t.floors,t.height]),[[38,183.48],[33,111.63]])
 assert.ok(parnas.alias.includes('테헤란로 521'))
 const tech=byId.get('biz-33918524')
 assert.equal(tech.base,55)
 assert.equal(tech.towers[0].height,180)
 const found=commercialPlaces([...sites.map(sitePlace),{name:'63빌딩'}])
 assert.equal(found.length,1701)
 assert.equal(new Set(found.map(q=>q.name)).size,found.length)
 assert.equal(found[0].site.id,'lotte')
 assert(found.every((q,i)=>!i||q.highrise.height<=found[i-1].highrise.height))
})

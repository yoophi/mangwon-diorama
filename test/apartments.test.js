import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {apartmentModel,prepareApartments} from '../src/apartment-models.js'
import {buildingLayer} from '../src/model-layers.js'
import {tileTarget} from '../src/building-prompt.js'
import {regions} from '../src/regions.js'
import {elevation} from '../src/geography.js'
import {sites} from '../src/landmark-sites.js'

const [header,...lines]=readFileSync('scripts/apartments.tsv','utf8').trim().split('\n')
const keys=header.split('\t')
const records=lines.map(line=>Object.fromEntries(line.split('\t').map((v,i)=>[keys[i],v])))
const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'.bin')))
test('서울 주거동 15층 하한, 주소·높이 출처, 전용 건물 및 검색 중복',()=>{
 const existing=new Set(sites.flatMap(s=>Object.entries(s.rows).flatMap(([k,ids])=>ids.map(i=>k+':'+i))))
 assert.equal(records.length,11531)
 assert.equal(new Set(records.map(r=>r.district)).size,25)
 assert.equal(records.filter(r=>+r.floors===15).length,4072)
 for(const key of ['object','register','way']){
  const values=records.map(r=>r[key]).filter(Boolean)
  assert.equal(new Set(values).size,values.length)
 }
 for(const r of records){
  assert(+r.floors>=15&&+r.height>0)
  if(r.source==='register')assert(r.register)
  else if(r.source==='osm')assert(r.way)
  else assert.equal(r.source,'estimate')
  for(const ref of r.rows.split(',')){
   assert(!existing.has(ref),ref)
   existing.add(ref)
  }
 }
 const search=JSON.parse(readFileSync('dist/metro-data/residences.json'))
 assert.deepEqual(new Set(search.map(t=>t[6])),new Set(records.map(r=>'apt-'+r.object)))
 assert.equal(search.length,records.length)
 assert(search.some(([name,,,,h,f])=>name==='잠실엘스 104동'&&h===65.55&&f===24))
})
test('경계의 상암월드컵파크와 잠실·도곡 주거동은 세 종류의 청크에 한 번씩 들어간다',()=>{
 for(const id of ['33906502','34058500','34056749']){
  const r=records.find(t=>t.object===id)
  const counts=[0,0,0]
  for(const ref of r.rows.split(',')){
   const [t,key]=ref.split(':'),i=+key
   const q=regions.find(q=>q.id===t)
   const d=JSON.parse(readFileSync('dist/tiles/'+t+'.json'))
   const a=d.apartments[i]
   assert.equal(a.id,'apt-'+id)
   for(const [x,z] of d.buildings[i][0])assert(elevation(d.terrain,x,z)>a.base)
   assert.equal(tileTarget(q,i,d).id,a.id)
   prepareApartments(d,true)
   assert.equal(buildingLayer(d.buildings[i]),'homes')
   counts[0]+=read(t).filter(row=>row[5]===i).length
   for(let j=0;j<4;j++)for(const cell of read(t+'-m'+j))counts[1]+=cell.houses.filter(row=>row[0]===i).length
   for(let j=0;j<16;j++)for(const b of read(t+'-'+j).buildings)if(b[7]?.id===a.id){
    counts[2]++
    for(const detail of [false,true]){
     let top=-Infinity,base=Infinity,n=0
     apartmentModel(b[0],b[7],(u,v,y,h)=>{
      assert([...u,...v,y,h].every(Number.isFinite))
      top=Math.max(top,h);base=Math.min(base,y);n+=2
     },p=>{n+=p.length-2},detail)
     assert(Math.abs(top-a.y-a.h)<.001&&base===a.base)
     assert(n<=(detail?8000:1500))
    }
   }
  }
  assert.deepEqual(counts,[1,1,1])
 }
})

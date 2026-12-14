import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sitePlace} from '../src/landmarks.js'
import {largeSites} from '../src/large-sites.js'
import {sites,replacements} from '../src/landmark-sites.js'
import {buildingLayer} from '../src/model-layers.js'
import {elevation,inside} from '../src/geography.js'
import {regions} from '../src/regions.js'

const [header,...rows]=readFileSync('scripts/large-buildings.tsv','utf8').trimEnd().split('\n').map(r=>r.split('\t'))
const records=rows.map(r=>Object.fromEntries(header.map((key,i)=>[key,r[i]])))
const tile=(id,root='dist')=>JSON.parse(readFileSync(root+'/'+(id==='c'?'map':'tiles/'+id)+'.json'))

test('서울 5,000㎡ 이상 윤곽의 보존·교체·보류 구분과 높이 출처를 유지한다',()=>{
 assert.equal(new Set(records.map(r=>r.object)).size,478)
 const models=new Map(largeSites.map(s=>[s.id,s]))
 assert.equal(models.size,278)
 for(const r of records){
  assert(+r.area>=5000)
  const s=models.get('large-'+r.object)
  assert.equal(!!s,r.status==='new',r.object)
  if(!s)continue
  assert.deepEqual(Object.entries(s.rows).flatMap(([k,ids])=>ids.map(i=>k+':'+i)).sort(),r.rows.split(',').sort())
  assert.equal(s.source,r.source)
  assert.equal(s.layer,r.layer)
  assert.equal(s.height,+r.height)
  assert.equal(s.floors,+r.floors)
  if(s.source==='register')assert(r.register)
  else if(s.source==='osm')assert(r.way)
  else assert.equal(s.source,'estimate')
 }
})

test('대형 건물의 모든 조각에서 원래 레이어와 기초가 유지되고 경기장 안으로 지면이 돌출하지 않는다',()=>{
 let count=0
 for(const {id} of regions){
  const models=largeSites.filter(s=>s.rows[id])
  if(!models.length)continue
  const {terrain,buildings}=tile(id)
  for(const s of models)for(const i of s.rows[id]){
   count++
   const b=buildings[i]
   assert.equal(buildingLayer(b),s.layer,s.id)
   assert(!b[7],s.id)
   for(const [x,z] of b[0])assert(elevation(terrain,x,z)>s.ground-s.depth,s.id)
   if(['ball','track'].includes(s.profile)){
    const step=2000/(terrain.length-1)
    terrain.forEach((row,j)=>row.forEach((y,i)=>{
     if(inside([i*step-1000,j*step-1000],b[0]))assert(y<s.ground+s.field,s.id)
    }))
   }
  }
 }
 assert.equal(count,325)
})

test('영등포역은 선택점과 일치하는 5225번 한 동만 대체하고 2109번은 합치지 않는다',()=>{
 const row=tile('x0z2','public').buildings[5225]
 const {buildings}=tile('x0z2')
 assert.deepEqual(buildings[5225],row)
 assert(inside([377.56,4380.06-4000],row[0]))
 assert.deepEqual(row.slice(1),[0,'',null,''])
 const owners=sites.filter(s=>s.rows.x0z2?.includes(5225))
 assert.equal(owners.length,1)
 const [s]=owners
 assert.deepEqual(s.rows,{x0z2:[5225]})
 assert.deepEqual([s.name,s.layer,s.source,s.floors,s.height],['영등포역 민자역사','other','register',10,60.1])
 assert.match(sitePlace(s).alias,/경인로 846.*롯데백화점/)
 const skip=replacements('x0z2',buildings)
 assert(skip.has(buildings[5225]))
 assert(!skip.has(buildings[2109]))
})

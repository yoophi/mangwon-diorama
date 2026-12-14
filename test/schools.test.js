import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {regions} from '../src/regions.js'
import {inside} from '../src/geography.js'
import {cityModel} from '../src/city.js'
import {middleGeometry} from '../src/metro-middle.js'
import {schoolMatches,schools} from '../src/school-search.js'
import {buildingLayer} from '../src/model-layers.js'
import {replacements} from '../src/landmark-sites.js'
import {campuses} from '../src/campuses.js'
import sites from '../scripts/school-sites.json' with {type:'json'}
import directory from '../src/school-directory.json' with {type:'json'}

const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'.bin')))
const tile=id=>JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/'+id)+'.json'))

test('초중고 검색은 학교 ID별로 공동 부지와 분교를 보존하고 학교급과 지역을 조합한다',()=>{
 assert.equal(new Set(schools.map(s=>s.id)).size,1821)
 assert.deepEqual(['초등학교','중학교','고등학교'].map(t=>schoolMatches(t).length),[871,526,424])
 assert(schoolMatches('마포구 동교초').some(q=>q.name==='서울동교초등학교'))
 assert.equal(schoolMatches('홍익대학교사범대학부속').filter(q=>q.gu==='마포구').length,3)
 assert(schoolMatches('인천계양초등학교상야분교장').length)
 for(const {x,z} of schools)assert(x>=-13000&&x<25000&&z>=-17000&&z<15000)
})

test('학교 외곽, 지붕, 수목과 운동장은 원본 조각을 중복 소유하지 않는다',()=>{
 const matched=new Set(),trees=new Set(),fieldSchools=new Set()
 let total=0,added=0,updated=0,tops=0,fields=0,planted=0
 for(const {id,x,z} of regions){
  const site=sites[id]
  if(!site)continue
  const d=tile(id),skip=replacements(id,d.buildings)
  for(const c of campuses)for(const [i] of c.rows[id]||[])skip.add(d.buildings[i])
  const numbers=new Set()
  const extra=d.buildings.filter(row=>row[6]?.added)
  for(const r of site.rows){
   const row=r.source?extra.shift():d.buildings[r.i]
   assert(row&&!skip.has(row)&&!numbers.has(row)&&!d.apartments?.[r.i],id+':'+r.i)
   numbers.add(row)
   assert.equal(buildingLayer(row),'other')
   assert.equal(row[5],r.schools.map(i=>directory[i][1]).join(' · '))
   for(const i of r.schools)matched.add(i)
   if(r.source)added++
   else if(r.outline)updated++
   if(r.outline)assert.deepEqual(row[0],r.outline)
   if(r.top){
    assert(r.top.length>=3&&r.top.every(p=>inside(p,row[0])),id+':'+r.i)
    tops++
   }
   total++
  }
  assert.equal(extra.length,0)
  assert.deepEqual(d.schoolFields,site.fields.map(r=>r.slice(0,3)))
  for(const [path,kind,tint,,ids] of site.fields){
   assert(path.length>=3&&['sand','grass','clay','blue','hard'].includes(kind))
   assert.match(tint,/^#[a-f0-9]{6}$/)
   ids.forEach(i=>fieldSchools.add(i))
   fields++
  }
  const actual=new Set(d.trees.map(p=>p.join()))
  for(const [u,v,r] of site.trees){
   if(actual.has([u,v,r].join()))planted++
   assert(u>=-1000&&u<1000&&v>=-1000&&v<1000&&r>=2&&r<=3.4)
   const key=[u+x,v+z].join()
   assert(!trees.has(key)&&!site.fields.some(([p])=>inside([u,v],p)))
   trees.add(key)
  }
 }
 assert.deepEqual([matched.size,total,added,updated,tops],[1797,4605,30,9,3807])
 assert.deepEqual([fields,fieldSchools.size,trees.size,planted],[1881,1564,19359,19334])
})

test('초·중·고와 공동 교사의 원거리·근거리 모형이 같은 외곽을 유지하고 유효한 정점만 만든다',()=>{
 const grades=new Set()
 for(const id of ['c','x-4z5','x10z2','x3z0','x9z1']){
  const fine=Array.from({length:16},(_,i)=>read(id+'-'+i))
  const mid=[0,1,2,3].flatMap(i=>read(id+'-m'+i))
  const houses=new Map()
  for(const d of mid){
   d.houses=d.houses.filter(h=>h[9]?.school!=null)
   for(const house of d.houses)houses.set(house[0],house)
   middleGeometry(d)
   assert(d.city.attributes.position[0].every(Number.isFinite))
   assert(d.city.types.every(t=>t==='other'))
  }
  for(const d of fine){
   const buildings=[]
   for(const [j,b] of d.buildings.entries()){
    if(b[6]?.school==null)continue
    const i=d.buildingRows[j],house=houses.get(i)
    assert.deepEqual(house[8],b[0])
    assert.equal(house[9].school,b[6].school)
    assert.equal(house[9].height,b[6].height)
    grades.add(b[6].school)
    houses.delete(i);buildings.push(b)
   }
   if(!buildings.length)continue
   const {city:g,ends}=cityModel({D:{...d,buildings},h:()=>0,skirt:false,boxFor:()=> (...args)=>assert(args.every(Number.isFinite)),mat:()=>({}),mesh:g=>g})
   assert(ends.every((n,i)=>n>(ends[i-1]||0)))
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
   assert(g.index.array.every(i=>i<g.attributes.position.count))
   g.dispose()
  }
  assert.equal(houses.size,0)
 }
 assert.deepEqual([...grades].sort(),[0,1,2,3])
})

test('동교초 남문은 부속동 한 개와 원본 보행 윤곽을 유지하고 운동장을 비운다',()=>{
 const d=tile('c'),row=d.buildings[3995]
 assert.deepEqual(row,JSON.parse(readFileSync('public/map.json')).buildings[3995])
 assert.deepEqual(read('c-walk')[3995],row[0])
 assert(replacements('c',d.buildings).has(row))
 const fine=Array.from({length:16},(_,i)=>read('c-'+i))
 const middle=[0,1,2,3].flatMap(i=>read('c-m'+i))
 for(const id of [3995,3545]){
  assert(!read('c').some(r=>r[5]===id))
  assert(!middle.some(c=>c.houses.some(h=>h[0]===id)))
  assert(!fine.some(c=>c.buildingRows?.includes(id)))
 }
 const school=directory.findIndex(([id])=>id==='B000001934')
 const fields=sites.c.fields.filter(f=>f[4].includes(school))
 assert.equal(fields.length,1)
 const [ring,kind]=fields[0]
 assert.equal(kind,'sand')
 assert(inside([-81,-266],ring)&&inside([-39,-289],ring))
 const yardTrees=d.trees.filter(([x,z])=>x>-110&&x<-10&&z<-250&&z>-310)
 assert.equal(yardTrees.length,13)
 for(const group of [middle,fine]){
  const cell=group.find(c=>c.x===-500&&c.z===-500)
  assert(cell.schoolFields.some(([p])=>JSON.stringify(p)===JSON.stringify(ring)))
  for(const [x,z,r] of yardTrees){
   assert(!inside([x,z],ring)&&!d.buildings.some(([p])=>inside([x,z],p)))
   assert(x+r<-55||x-r>-48)
   assert.equal(cell.trees.filter(([a,b])=>a===x&&b===z).length,1)
  }
 }
})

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

test('망원1차대림 네 주동은 원본과 레이어를 유지하고 104동은 안마당을 비운다',async()=>{
 const {daelimWings}=await import('../src/daelim.js')
 const {replacements}=await import('../src/landmark-sites.js')
 const q=regions.find(q=>q.id==='c'),d=JSON.parse(readFileSync('dist/map.json'))
 const raw=JSON.parse(readFileSync('public/map.json')).buildings
 const removed=replacements('c',d.buildings)
 const low=read('c'),walk=read('c-walk')
 const mid=Array.from({length:4},(_,i)=>read('c-m'+i)).flat().flatMap(p=>p.houses)
 const high=Array.from({length:16},(_,i)=>read('c-'+i)).flatMap(p=>p.buildingRows)
 const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{
  const [u,v]=p[(i+1)%p.length]
  return s+x*v-z*u
 },0))/2
 for(const [i,id,f,h] of [[557,'apt-33875716',16,44.4],[1839,'apt-33875715',16,44.4],
  [3042,'local-34199484',12,33.9],[1642,'apt-34097361',18,50],
  [2722,'local-33875667',1,4.5],[4027,'local-33875717',2,7.2]]){
  const p=raw[i][0],apt=d.apartments[i]
  assert.deepEqual(d.buildings[i],raw[i])
  assert.deepEqual(walk[i],p)
  assert.equal(tileTarget(q,i,structuredClone(d)).id,id)
  const l=low.filter(row=>row[5]===i),m=mid.filter(row=>row[0]===i)
  const counts=[l.length,m.length,high.filter(row=>row===i).length]
  assert.equal(removed.has(d.buildings[i]),!apt)
  if(!apt){
   const local=sites.filter(s=>s.rows.c?.includes(i))
   assert.deepEqual(local.map(s=>[s.id,s.floors,s.height,s.layer]),[[id,f,h,'business']])
   assert.deepEqual(counts,[0,0,0])
   continue
  }
  assert.deepEqual(counts,[1,1,1])
  assert.deepEqual([apt.id,apt.f,apt.h,apt.source,l[0][3],m[0][10].id],[id,f,h,'register','homes',id])
  const wings=daelimWings(p,apt)
  assert(Math.abs(wings.reduce((n,v)=>n+area(v.ring),0)-area(p))<.01)
  if(i===1642){
   const blocks=l[0][6][5]
   assert.equal(blocks.length,3)
   for(const [x,z,width,depth,a] of blocks){
    const dx=145-x,dz=190-z
    assert(Math.abs(dx*Math.cos(a)+dz*Math.sin(a))>width/2||Math.abs(dz*Math.cos(a)-dx*Math.sin(a))>depth/2)
   }
  }
  assert(p.every(([x,z])=>elevation(d.terrain,x,z)>apt.base))
  for(const detail of [false,true]){
   let min=Infinity,max=-Infinity,n=0
   const check=(v,h)=>{
    const y=typeof h==='function'?h(v):h
    assert([...v,y].every(Number.isFinite))
    min=Math.min(min,y);max=Math.max(max,y)
   }
   apartmentModel(p,apt,(u,v,y,t)=>{check(u,y);check(u,t);check(v,t);n+=2},
    (ring,t)=>{ring.forEach(v=>check(v,t));n+=ring.length-2},detail)
   assert.equal(min,apt.base)
   assert(Math.abs(max-apt.y-h)<.001)
   assert(n<=(detail?8000:1500))
  }
 }
})

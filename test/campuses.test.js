import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {campuses,prepareCampuses} from '../src/campuses.js'
import {inside,elevation} from '../src/geography.js'
import {regions} from '../src/regions.js'
import {cityModel} from '../src/city.js'
import {buildingLayer} from '../src/model-layers.js'
import {replacements} from '../src/landmark-sites.js'

const tile=id=>JSON.parse(readFileSync('public/tiles/'+id+'.json'))
const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'.bin')))
const region=id=>regions.find(r=>r.id===id)
const contains=(c,p)=>c.polygons.some(([ring,...holes])=>inside(p,ring)&&!holes.some(h=>inside(p,h)))

test('대학 검색 좌표는 캠퍼스 안에 있고 건물은 한 학교에만 속한다',()=>{
 assert.equal(campuses.length,63)
 assert.equal(new Set(campuses.map(c=>c.name)).size,campuses.length)
 const owners=new Set()
 for(const c of campuses){
  assert(contains(c,c.center),c.name)
  assert(Object.keys(c.rows).length,c.name)
  for(const [id,rows] of Object.entries(c.rows)){
   const q=region(id),{buildings}=tile(id),skip=replacements(id,buildings)
   for(const [i,top] of rows){
    const key=id+':'+i
    assert(!owners.has(key),key)
    owners.add(key)
    const b=buildings[i]
    assert(b&&!skip.has(b),key)
    assert(b[0].some(([x,z])=>contains(c,[x+q.x,z+q.z])),key)
    if(top)assert(top.length>=3&&top.every(p=>inside(p,b[0])),key)
   }
  }
 }
 assert.equal(owners.size,1627)
})

test('대학 건물의 중간·상세 윤곽과 지붕, 검색 지점이 일치한다',()=>{
 const ids=new Set(campuses.flatMap(c=>Object.keys(c.rows)))
 const names=new Set(campuses.map(c=>c.name)),pins=[]
 let count=0,trees=0
 for(const id of ids){
  const d=tile(id)
  prepareCampuses(region(id),d)
  const houses=new Map([0,1,2,3].flatMap(i=>read(id+'-m'+i)).flatMap(p=>p.houses).map(r=>[r[0],r]))
  const parts=Array.from({length:16},(_,i)=>read(id+'-'+i))
  const detail=parts.flatMap(p=>p.buildings.filter(b=>b[6]))
  const rings=new Set(detail.map(b=>JSON.stringify(b[0])))
  assert.equal(rings.size,detail.length)
  for(const [i,b] of d.buildings.entries()){
   if(!b[6])continue
   assert.equal(buildingLayer(b),'other')
   assert.deepEqual(houses.get(i)?.[8],b[0])
   assert(rings.delete(JSON.stringify(b[0])))
   count++
  }
  assert.equal(rings.size,0)
  for(const p of parts){
   trees+=p.campusTrees?.length||0
   for(const [,name] of p.guide)if(names.has(name))pins.push(name)
  }
 }
 assert.equal(count,1628)
 assert.equal(trees,campuses.reduce((n,c)=>n+c.trees.length,0))
 assert.equal(pins.length,names.size)
 assert.deepEqual(new Set(pins),names)
})

test('대표 건물은 한 번씩 렌더링되고 홍문관과 ECC 가운데는 통로로 열린다',()=>{
 const kinds=[]
 for(const id of ['e','x2z0','x2z-1','x6z-2','x7z-2']){
  const D=tile(id)
  prepareCampuses(region(id),D)
  D.buildings=D.buildings.filter(b=>b[6])
  const {city:g,ends}=cityModel({D,h:(x,z)=>elevation(D.terrain,x,z),mat:()=>({}),mesh:g=>g,
   boxFor:()=>()=>{},skirt:false})
  assert.equal(ends.length,D.buildings.length)
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  assert(g.index.array.every(i=>i<g.attributes.position.count))
  for(const [i,b] of D.buildings.entries()){
   const start=ends[i-1]||0
   assert(ends[i]>start)
   const {kind}=b[6]
   if(kind)kinds.push(kind)
   if(kind==='ecc'){
    assert(!inside([-204,-658],b[0]))
    assert(inside([-228,-658],b[0]))
   }
   if(kind==='gate'){
    // No ground-floor triangle spans the diagonal entrance road.
    const p=g.attributes.position
    for(let j=start*3;j<ends[i]*3;j+=3){
     const face=g.index.array.subarray(j,j+3)
     if(face.some(k=>p.getY(k)<45)){
      const side=Array.from(face,k=>p.getX(k)-p.getZ(k))
      assert(Math.max(...side)<-442.9||Math.min(...side)>-408.1)
     }
    }
   }
  }
  g.dispose()
 }
 assert.deepEqual(kinds.sort(),['ecc','gate','hall','korea','portico','underwood'])
})

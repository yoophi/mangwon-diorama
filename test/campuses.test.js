import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {campusModel} from '../src/campus-models.js'
import {court} from '../src/campus-courts.js'
import {campuses,prepareCampuses} from '../src/campuses.js'
import {inside,elevation} from '../src/geography.js'
import {regions} from '../src/regions.js'
import {cityModel} from '../src/city.js'
import {buildingLayer} from '../src/model-layers.js'
import {replacements} from '../src/landmark-sites.js'

import {chunkHeight} from '../src/metro-grid.js'
import {middleGeometry} from '../src/metro-middle.js'
import {halls,hallFor} from '../src/campus-sites.js'
import {meters,heightText} from '../src/heights.js'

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
 assert.equal(owners.size,1627-5) // 5 teaching hospital blocks have dedicated models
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
  const detail=parts.flatMap(p=>p.buildings.filter(b=>b[6]&&b[6].school==null))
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
 assert.equal(count,1628-5)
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

test('시청 건물 행 순서와 무관하게 학교, 위치, 외곽 면적을 모두 대조한다',()=>{
 for(const h of halls.filter(h=>h.site)){
  const d=tile(h.tile)
  const matches=d.buildings.reverse().filter(([p])=>hallFor(h.site,h.tile,p)===h)
  assert.equal(matches.length,1,h.id)
  assert.equal(hallFor('unknown',h.tile,matches[0][0]),undefined)
  const [x,z]=h.anchor
  assert.equal(hallFor(h.site,h.tile,[[x-1,z-1],[x+1,z-1],[x,z+1]]),undefined)
 }
})

test('일반 대학 건물은 단계별 기단과 지붕이 일치하고 양쪽 지형의 외곽 꼭짓점을 덮는다',()=>{
 let generic=0,registered=0,stepped=0
 for(const id of new Set(campuses.flatMap(c=>Object.keys(c.rows)))){
  const middle=new Map(Array.from({length:4},(_,i)=>read(id+'-m'+i)).flat()
   .flatMap(d=>d.houses.filter(r=>r[9]).map(r=>[r[0],[d,r[9]]])))
  const original=tile(id).buildings
  const indices=new Map(original.map((r,i)=>[JSON.stringify(r[0]),i]))
  for(let j=0;j<16;j++){
   const d=read(id+'-'+j)
   for(const row of d.buildings.filter(b=>b[6]&&b[6].school==null&&!b[6].kind)){
    const i=indices.get(JSON.stringify(row[0])),m=row[6],[md,b]=middle.get(i)
    assert.equal(m.height,meters(original[i]))
    if(original[i][3]!=null)registered++
    if(m.wings)stepped++
    for(const key of ['y','height','base','wings'])assert.deepEqual(m[key],b[key])
    for(const zone of m.wings||[{...m,p:row[0]}]){
     assert(zone.base<zone.y)
     for(const [x,z] of zone.p)for(const cell of [d,md])
      assert(zone.y+m.height>chunkHeight(cell,x,z),id+':'+i)
    }
    generic++
   }
  }
 }
 assert.deepEqual([generic,registered],[1622-5,44])
 assert(stepped>0)
})

test('공개 기록이 있는 대표동의 규모와 중간 모델 홍문관 통로를 유지한다',()=>{
 for(const h of halls){
  const d=tile(h.tile)
  prepareCampuses(region(h.tile),d)
  const index=d.buildings.findIndex(b=>b[6]?.id===h.id)
  assert(index>=0)
  const row=d.buildings[index]
  assert.equal(heightText(row),h.note)
  if(h.floors)assert.equal(row[1],h.floors)
  if(h.height)assert.equal(meters(row),h.height)
  if(h.kind==='ecc'){
   const [,a,b,c,e]=row[0]
   assert(Math.abs(Math.hypot(a[0]-e[0],a[1]-e[1])-20)<.001)
   assert(Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-230)<.001)
  }
  const cells=[0,1,2,3].flatMap(i=>read(h.tile+'-m'+i))
  const cell=cells.find(c=>c.houses.some(r=>r[0]===index))
  const j=cell.houses.findIndex(r=>r[0]===index)
  const pack={houses:[cell.houses[j]],finishes:[cell.finishes[j]]}
  middleGeometry(pack)
  const pos=pack.city.attributes.position[0]
  assert(pos.length>0&&pos.every(Number.isFinite))
  if(h.kind==='gate')for(let k=0;k<pos.length;k+=9){
   if([1,4,7].some(t=>pos[k+t]<45)){
    const edges=[0,3,6].map(t=>pos[k+t]-pos[k+t+2])
    assert(Math.max(...edges)<-442.9||Math.min(...edges)>-408.1)
   }
  }
 }
})

test('중간 단계에서 정문 진입로와 ECC 보행로가 유지되고 연출 수목은 별도 저장된다',()=>{
 for(const [id,x,z] of [['e',-134,292],['x2z0',-204,-658]]){
  const middle=[0,1,2,3].flatMap(i=>read(id+'-m'+i))
  assert(middle.some(cell=>cell.roads.some(([p,w])=>w<4&&p.some(([u,v],i)=>{
   if(!i)return false
   const [a,b]=p[i-1],dx=u-a,dz=v-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   return Math.hypot(x-a-t*dx,z-b-t*dz)<5
  }))),id)
 }
 const id='x7z-2',q=region(id),d=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
 prepareCampuses(q,d)
 assert(d.campusCover.length)
 const added=Array.from({length:16},(_,i)=>read(id+'-'+i)).flatMap(d=>d.campusPlanting||[])
 assert(added.length>0)
 assert.deepEqual(added.sort(),d.campusPlanting.sort())
 const known=[...d.street,...d.campusTrees]
 const blocked=d.areas.filter(([,k])=>['water','pitch','playground','swimming_pool'].includes(k))
 for(const p of added){
  assert(campuses.some(c=>contains(c,[p[0]+q.x,p[1]+q.z])))
  assert(!known.some(([x,z])=>Math.hypot(x-p[0],z-p[1])<7))
  assert(!blocked.some(([r])=>inside(p,r)))
  assert(!d.buildings.some(([r])=>inside(p,r)))
 }
})

test('항공사진 지붕의 색과 경사는 두 단계에서 일치하고 설비는 자기 건물 안에만 놓인다',()=>{
 const seen=new Set(),counts={all:0,ridge:0,fallback:0,parts:0}
 for(const id of new Set(campuses.flatMap(c=>Object.keys(c.rows)))){
  const d=tile(id)
  prepareCampuses(region(id),d)
  const middle=new Map([0,1,2,3].flatMap(i=>read(id+'-m'+i)).flatMap(p=>p.houses).map(r=>[r[0],r[9]]))
  for(const [i,[p,f,,,,,m]] of d.buildings.entries()){
   if(!m?.lid)continue
   const [tone,source,type]=m.lid
   assert(!m.kind&&!m.top)
   assert.deepEqual(middle.get(i)?.lid,type==='ridge'?m.lid:[tone,source])
   counts.all++
   if(!source)counts.fallback++
   seen.add(tone)
   const args={...m,p,f,a:0,wall(){}}
   let faces=0
   campusModel({...args,detail:false,cap(r,h,t){
    assert(Number.isFinite(t))
    if(typeof h==='function'){
     assert(r.every(v=>Number.isFinite(h(v))))
     faces++
    }
   }})
   if(faces){assert.equal(faces,2);counts.ridge++}
   campusModel({...args,cap(r,h){
    const zones=m.wings||[args]
    if(zones.some(v=>v.p===r)||typeof h==='function')return
    assert(zones.some(v=>h>v.y+m.height&&r.every(q=>inside(q,v.p))),id+' '+i)
    counts.parts++
   }})
  }
 }
 assert.equal(seen.size,8)
 assert.equal(counts.all,1607-5)
 assert.equal(counts.fallback,102)
 assert(counts.ridge>40&&counts.parts>600)
})

test('네 곳의 정원·진입로는 캠퍼스 내부의 고정 좌표에 그린다',()=>{
 const sites=[]
 for(const c of campuses){
  let depth=0
  court({
   save(){depth++},restore(){depth--},
   translate(x,z){assert(contains(c,[x,z]),c.name);sites.push(c.osm)},
   rotate(){},fillRect(){},beginPath(){},arc(){},fill(){}
  },c)
  assert.equal(depth,0)
 }
 assert.deepEqual(sites.sort(),['r18619603','r6384813','w26253960','w326871536'])
})

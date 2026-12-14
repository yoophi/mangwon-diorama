import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {regions,gangnam,radius,neighbors,bounds,perimeter} from '../src/regions.js'
import {inside} from '../src/geography.js'
import {species} from '../src/botany.js'
import {extraSpecies} from '../src/species.js'
const data=id=>JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/'+id)+'.json'))
const {west,east,north,south,cols,rows}=bounds(radius)
const valid=([x,z])=>Math.max(Math.abs(x),Math.abs(z))<=1000.01
const edge=(r,axis,v)=>new Set(r.roads.flatMap(([line])=>[line[0],line.at(-1)])
 .filter(p=>p[axis]===v).map(p=>p[1-axis]))
// Retain only edge samples so a full city test need not hold every building in memory.
function inspect({x,z,id,name}){
 const t=data(id)
 assert.ok(name&&Array.isArray(t.buildings),id)
 assert.ok(statSync('dist/tiles/'+id+'.webp').size>10000,id)
 assert.equal(t.terrain.length,129,id)
 assert.ok(t.terrain.every(row=>row.length===129&&row.every(x=>Number.isFinite(x)&&x>-20&&x<960)),id)
 assert.ok(t.buildings.every(b=>b[0].length>=3&&b[0].every(valid)),id)
 if(id!=='c'){
  assert.ok(t.walks.every(([,line])=>line.length>=2&&line.every(valid)),id)
  assert.ok(t.street.every(p=>valid(p)&&(species[p[2]]||extraSpecies[p[2]])),id)
  assert.ok(t.guide.every(r=>valid(r.slice(2))),id)
  for(const k of [...Object.values(t.flow.roadSensors),t.flow.fallback]){
   assert.equal(t.flow.stations[k].rate.length,24,id)
   assert.ok(t.flow.stations[k].rate.every(n=>n>=0),id)
  }
  if(id.startsWith('x'))for(const [key,origin] of Object.entries(t.origins)){
   assert.ok(t.buildings[key],id)
   assert.ok(['OSM','Overture'].includes(origin),id)
  }
 }
 const g=t.terrain
 return {x,z,id,h:[g.map(r=>r[0]),g.map(r=>r[128]),g[0],g[128]],
  roads:[edge(t,0,-1000),edge(t,0,1000),edge(t,1,-1000),edge(t,1,1000)],
  n:[t.buildings.length,t.buildings.filter(b=>b[3]).length,t.street?.length||0,t.guide?.filter(p=>p[0]==='화장실').length||0,t.guide?.filter(p=>p[0]==='주요 명소').length||0]}
}
const tiles=regions.map(inspect)
function seams(k){
 let count=0
 for(const a of tiles)for(const b of tiles)for(const axis of [0,1]){
  if(b.x-a.x!==2000*(1-axis)||b.z-a.z!==2000*axis)continue
  assert.deepEqual(a[k][axis*2+1],b[k][axis*2],a.id+' / '+b.id+' '+k)
  count++
 }
 assert.equal(count,2*cols*rows-cols-rows)
}
test('모든 인접 구역의 경계 표고가 연속적이다',()=>seams('h'))
test('모든 경계의 자동차 도로와 보행선 끝점이 일치한다',()=>seams('roads'))
function sum(list){return list.reduce((a,b)=>a.map((v,i)=>v+b.n[i]),[0,0,0,0,0])}
test('초기 구역과 강남의 지표·건물·시설·교통량과 자료 출처',()=>{
 assert.deepEqual(sum([...tiles.filter(t=>t.id!=='c'&&!t.id.startsWith('x')),inspect(gangnam)]),[29903,14316,21632,253,35])
})
test('강남대로 374 기준점은 20층 대장 건물 안에 있다',()=>{
 const g=data('gangnam')
 const b=g.buildings.find(b=>b[5]==='강남대로 374')
 assert.ok(inside([0,0],b[0]));assert.deepEqual([b[1],b[3]],[20,98.79])
 for(const r of g.guide.filter(p=>p[0]==='주요 명소'))assert.ok(g.buildings.some(b=>inside(r.slice(2),b[0])))
})
test('중앙에서 8방향, 변에서 5방향, 모서리에서 3방향으로 왕복할 수 있다',()=>{
 assert.equal(regions.length,cols*rows)
 assert.equal(neighbors(gangnam).filter(n=>n.target).length,0)
 for(const region of regions){
  const around=neighbors(region).filter(n=>!n.center),open=around.filter(n=>n.target)
  assert.equal(around.length,8)
  const x=region.x/2000,z=region.z/2000
  assert.ok(x>=-west&&x<=east&&z>=-north&&z<=south)
  assert.equal(open.length,(x===-west||x===east?2:3)*(z===-north||z===south?2:3)-1)
  for(const n of open)assert.ok(neighbors(n.target).some(back=>back.target===region))
 }
})
test('독립 강남을 포함한 모든 구역이 유일한 주소를 가진다',()=>{
 assert.equal(new Set([...regions,gangnam].map(t=>t.id)).size,regions.length+1)
 assert.equal(new Set(regions.map(t=>[t.x,t.z].join(','))).size,regions.length)
})
test('외곽 구역의 건물과 가로수 수 일치',()=>{
 for(const [r,b,h,s] of [[2,63457+1,23771,32678],[3,96720+2,36618,38860]]){
  const ring=tiles.filter(t=>Math.max(Math.abs(t.x),Math.abs(t.z))===r*2000)
  assert.equal(ring.length,8*r);assert.deepEqual(sum(ring).slice(0,3),[b,h,s])
 }
})
test('망원 중심에서 확장하는 서울 격자는 304칸으로 마감된다',()=>{
 const rings=Array.from({length:11},(_,i)=>perimeter(i+2))
 assert.deepEqual(rings.map(q=>q.length),[16,24,32,40,48,41,30,16,16,16,16])
 assert.equal(new Set(rings.flat().map(q=>q.id)).size+9,304)
})
test('잠실의 123층 건물은 월드타워동 한 동에만 연결된다',()=>{
 const t=data('x9z2'),tall=t.buildings.filter(b=>b[1]===123)
 const p=t.guide.find(p=>p[1]==='롯데월드타워')
 assert.equal(tall.length,1)
 assert.equal(tall[0][3],555)
 assert.ok(inside(p.slice(2),tall[0][0]))
})

test('목동과 도곡에서 단지 최고 층수를 다른 동에 반복하지 않는다',()=>{
 const complex=(id,name)=>data(id).buildings.filter(b=>b[5]?.startsWith(name)).map(b=>b[1]).sort((a,b)=>a-b)
 assert.deepEqual(complex('x-1z2','목동 하이페리온'),[54,63,69])
 assert.deepEqual(complex('x7z4','타워팰리스 1차'),[3,42,59,59,66])
})
test('서울 외곽 포함 304칸의 자료와 강남 독립 구역을 구분한다',()=>{
 assert.equal(tiles.length,304)
 const [n,h,trees]=sum(tiles)
 const center=JSON.parse(readFileSync('dist/trees.json'))
 assert.deepEqual([n,h,trees+center.length],[716468+30,258337,281710])
 assert.equal(new Set(regions.map(t=>t.name)).size,304)
 assert.equal(regions.reduce((n,t)=>n+neighbors(t).filter(q=>!q.center&&q.target).length,0),2226)
})

test('서울 전체 지도의 배경 비율과 서울 경계가 구역 격자와 맞는다',()=>{
 const webp=readFileSync('dist/seoul.webp')
 assert.equal(webp.toString('ascii',8,12),'WEBP')
 assert.equal(webp.toString('ascii',12,16),'VP8 ')
 assert.equal(webp.readUInt16LE(26)&0x3fff,cols*128)
 assert.equal(webp.readUInt16LE(28)&0x3fff,rows*128)
 const ring=JSON.parse(readFileSync('scripts/seoul-ring.json'))
 assert.deepEqual(ring[0],ring.at(-1))
 for(const [x,z] of ring){
  assert.ok(x>=-west*2000-1000&&x<=east*2000+1000)
  assert.ok(z>=-north*2000-1000&&z<=south*2000+1000)
 }
 assert.ok(inside([0,0],ring))
 assert.ok(!inside([-west*2000,-north*2000],ring))
})

test('서울 전체 보기에 쓰는 레이어가 같은 격자를 사용하고 대표 이동 경로가 지도 안에 있다',()=>{
 for(const layer of ['trees','homes','business','other','roads']){
  const file=readFileSync('dist/seoul-'+layer+'.webp')
  assert.equal(file.toString('ascii',8,12),'WEBP')
  assert.equal(file.toString('ascii',12,16),'VP8L')
  const bits=file.readUInt32LE(21)
  assert.equal((bits&16383)+1,19*128)
  assert.equal((bits>>>14&16383)+1,16*128)
 }
 const trips=JSON.parse(readFileSync('dist/seoul-trips.json'))
 assert.ok(trips.length>0&&trips.length<=304*2)
 for(const [kind,route] of trips){
  assert.ok(kind==='car'||kind==='walk')
  assert.ok(route.every(([x,z])=>x>=0&&x<=19*128&&z>=0&&z<=16*128))
 }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {regions,gangnam,radius} from '../src/regions.js'
import {inside} from '../src/geography.js'
import {species} from '../src/botany.js'
import {extraSpecies} from '../src/species.js'
const data=id=>JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/'+id)+'.json'))
const tiles=[...regions,gangnam].map(q=>({...q,...data(q.id)}))
test('모든 인접 구역의 경계 표고가 연속적이다',()=>{
 let shared=0
 for(const a of tiles.slice(0,-1))for(const b of tiles.slice(0,-1)){
  if(a.x===b.x&&a.z+2000===b.z){assert.deepEqual(a.terrain[128],b.terrain[0]);shared++}
  if(a.z===b.z&&a.x+2000===b.x){assert.deepEqual(a.terrain.map(r=>r[128]),b.terrain.map(r=>r[0]));shared++}
 }
 assert.equal(shared,4*radius*(2*radius+1))
})
test('지표 이상치와 누락 파일, 지도 밖 좌표와 교통량 누락을 검사한다',()=>{
 const counts=[0,0,0,0,0]
 for(const t of tiles){
  assert.ok(statSync('dist/tiles/'+t.id+'.webp').size>10000)
  assert.equal(t.terrain.length,129)
  assert.ok(t.terrain.every(row=>row.length===129&&row.every(x=>Number.isFinite(x)&&x>-20&&x<960)))
  if(t.id==='c')continue
  const valid=([x,z])=>Math.max(Math.abs(x),Math.abs(z))<=1000.01
  assert.ok(t.buildings.every(b=>b[0].length>=3&&b[0].every(valid)))
  assert.ok(t.walks.every(([,line])=>line.length>=2&&line.every(valid)))
  assert.ok(t.street.every(p=>valid(p)&&(species[p[2]]||extraSpecies[p[2]])))
  assert.ok(t.guide.every(r=>valid(r.slice(2))))
  for(const k of [...Object.values(t.flow.roadSensors),t.flow.fallback]){
   assert.equal(t.flow.stations[k].rate.length,24)
   assert.ok(t.flow.stations[k].rate.every(n=>n>=0))
  }
  const n=[t.buildings.length,t.buildings.filter(b=>b[3]).length,t.street.length,t.guide.filter(p=>p[0]==='화장실').length,t.guide.filter(p=>p[0]==='주요 명소').length]
  if(!t.id.startsWith('x'))n.forEach((v,i)=>counts[i]+=v)
 }
 assert.deepEqual(counts,[29903,14316,21632,253,35])
})
test('강남대로 374 기준점은 20층 대장 건물 안에 있다',()=>{
 const g=tiles.at(-1)
 const b=g.buildings.find(b=>b[5]==='강남대로 374')
 assert.ok(inside([0,0],b[0]));assert.deepEqual([b[1],b[3]],[20,98.79])
 for(const r of g.guide.filter(p=>p[0]==='주요 명소'))assert.ok(g.buildings.some(b=>inside(r.slice(2),b[0])))
})
import {neighbors} from '../src/regions.js'
test('중앙에서 8방향, 변에서 5방향, 모서리에서 3방향으로 이동하고 돌아올 수 있다',()=>{
 assert.equal(regions.length,(radius*2+1)**2)
 assert.equal(neighbors(gangnam).filter(n=>n.target).length,0)
 for(const region of regions){
  const around=neighbors(region).filter(n=>!n.center)
  const open=around.filter(n=>n.target)
  assert.equal(around.length,8)
  assert.equal(open.length,(Math.abs(region.x)===radius*2000?2:3)*(Math.abs(region.z)===radius*2000?2:3)-1)
  for(const n of open)assert.ok(neighbors(n.target).some(back=>back.target===region))
 }
})
test('모든 내부 경계에서 도로와 보행선의 끝점이 양쪽에 있다',()=>{
 const edge=(r,axis,v)=>new Set(r.roads.flatMap(([line])=>[line[0],line.at(-1)])
  .filter(p=>p[axis]===v).map(p=>p[1-axis]))
 const local=tiles.slice(0,-1)
 for(const a of local)for(const b of local)for(const axis of [0,1]){
  if(b.x-a.x!==2000*(1-axis)||b.z-a.z!==2000*axis)continue
  assert.deepEqual(edge(a,axis,1000),edge(b,axis,-1000),a.id+' / '+b.id)
 }
})
test('독립 강남을 포함한 모든 구역이 유일한 주소를 가진다',()=>{
 assert.equal(new Set(tiles.map(t=>t.id)).size,tiles.length)
 for(const t of tiles)assert.ok(t.name&&t.buildings.length>0,t.id)
})
test('외곽 구역 출처가 실제 건물 조각에 대응한다',()=>{
 const local=tiles.filter(t=>t.id.startsWith('x'))
 for(const t of local){
  for(const [key,origin] of Object.entries(t.origins)){
   assert.ok(t.buildings[key])
   assert.ok(['OSM','Overture'].includes(origin))
  }
 }
 const ring=local.filter(t=>Math.max(Math.abs(t.x),Math.abs(t.z))===4000)
 assert.equal(ring.length,16)
 assert.equal(ring.reduce((acc,t)=>acc+t.buildings.length,0),63457)
 assert.equal(ring.reduce((acc,t)=>acc+t.buildings.filter(b=>b[3]).length,0),23770)
})

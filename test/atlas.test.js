import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {regions,gangnam} from '../src/regions.js'
import {inside} from '../src/geography.js'
import {species} from '../src/botany.js'
import {extraSpecies} from '../src/species.js'
const data=id=>JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/'+id)+'.json'))
const tiles=[...regions,gangnam].map(q=>({...q,...data(q.id)}))
test('모든 인접 구역의 경계 표고가 연속적이다',()=>{
 let shared=0
 for(const a of tiles.slice(0,9))for(const b of tiles.slice(0,9)){
  if(a.x===b.x&&a.z+2000===b.z){assert.deepEqual(a.terrain[128],b.terrain[0]);shared++}
  if(a.z===b.z&&a.x+2000===b.x){assert.deepEqual(a.terrain.map(r=>r[128]),b.terrain.map(r=>r[0]));shared++}
 }
 assert.equal(shared,12)
})
test('지표 이상치와 누락 파일, 지도 밖 좌표와 교통량 누락을 검사한다',()=>{
 const counts=[0,0,0,0,0]
 for(const t of tiles){
  assert.ok(statSync('dist/tiles/'+t.id+'.webp').size>10000)
  assert.equal(t.terrain.length,129)
  assert.ok(t.terrain.every(row=>row.length===129&&row.every(x=>Number.isFinite(x)&&x>-20&&x<300)))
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
  n.forEach((v,i)=>counts[i]+=v)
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
 for(const region of regions){
  const around=neighbors(region).filter(n=>!n.center)
  const open=around.filter(n=>n.target)
  assert.equal(around.length,8)
  assert.equal(open.length,region.id==='c'?8:region.x&&region.z?3:5)
  for(const n of open)assert.ok(neighbors(n.target).some(back=>back.target===region))
 }
})

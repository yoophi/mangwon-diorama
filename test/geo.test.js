import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {meters,heightText} from '../src/heights.js'
const read=file=>JSON.parse(readFileSync('dist/'+file+'.json'))
test('지적도와 건물 높이 출처',()=>{
 const {buildings}=read('map')
 assert.equal(read('parcels').length,8224)
 assert.equal(buildings.length,5812)
 assert.equal(buildings.filter(b=>b[3]).length,3178)
 for(const b of buildings){
  assert.ok(meters(b)>0)
  assert.ok(heightText(b).includes(b[3]?'대장':'추정'))
 }
})
import {setDemand,sensor} from '../src/mobility.js'
test('30일 동안 양방향이 기록된 지점 4곳의 실제 교통량으로 가시 대수를 조정한다',()=>{
 const {stations}=read('flow')
 assert.equal(Object.keys(stations).length,4)
 for(const data of Object.values(stations)){
  assert.equal(data.rate.length,24)
  assert.ok(data.rate.every(x=>x>0)&&data.samples.every(x=>x===30))
 }
 const cars=Array.from({length:100},(_,i)=>({station:sensor('월드컵로'),rank:i/100,key:i===99?5:0}))
 assert.ok(setDemand(cars,stations,8*60)>setDemand(cars,stations,3*60)*2)
 assert.ok(cars[99].active)
 assert.equal(setDemand(cars,stations,0),setDemand(cars,stations,1440))
})
test('보행 경로는 보도, 보행로, 가로변을 따른다',()=>{
 const routes=read('walks')
 assert.ok(routes.some(([k])=>k==='station')&&routes.some(([k])=>k==='market'))
 assert.ok(routes.every(([k,p])=>['edge','footway','path','pedestrian','market','station'].includes(k)&&p.length>=2))
})
import {species} from '../src/botany.js'
test('가로수와 생활시설 분류 및 출처',()=>{
 const guide=read('guide')
 assert.equal(guide.filter(p=>p[0]==='화장실').length,34)
 assert.equal(guide.filter(p=>p[0]==='편의점').length,29)
 assert.ok(guide.every(p=>new URL(p[6]).protocol==='https:'&&Math.max(Math.abs(p[2]),Math.abs(p[3]))<1000))
 assert.ok(read('trees').every(([x,z,s])=>species[s]?.length===9))
 assert.equal(read('places').filter(s=>s.kind==='빵집').length,5)
})

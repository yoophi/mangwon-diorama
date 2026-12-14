import test from 'node:test'
import assert from 'node:assert/strict'
import {regions} from '../src/regions.js'
import {entrances,exitModel,exitPlaces} from '../src/station-exits.js'
import data from '../src/exit-data.json' with {type:'json'}

test('Each mapped entrance has one 500 m owner, including negative coordinates',()=>{
 const gates=regions.flatMap(q=>Array.from({length:16},(_,i)=>entrances(q,{x:i%4*500-1000,z:Math.floor(i/4)*500-1000})).flat())
 assert.equal(gates.length,data.length)
 assert.equal(gates.length,2110)
 assert.equal(gates.filter(p=>p.width).length,data.filter(r=>r[4]>0).length)
 assert.ok(gates.every(p=>p.width>=0&&Number.isFinite(p.angle)))
 const surveyed=data.filter(r=>r[7])
 assert.equal(new Set(surveyed.map(r=>r[6]+':'+r[3])).size,surveyed.length)
})
test('망원역 실측 폭, 강남역 캐노피 및 도로 레이어의 유한한 출구 형상',()=>{
 for(const n of [1,2])assert.equal(exitPlaces.find(p=>p.name==='망원역 '+n+'번 출구').width,2.04)
 assert.equal(exitPlaces.find(p=>p.name==='강남역 1번 출구').width,4.6)
 const area=regions.find(q=>q.id==='c')
 for(const q of [area,{id:'gangnam'}]){
  const g=exitModel(q,()=>15)
  assert.ok(g.children.length>0&&g.children.length<=2)
  assert.ok(g.children.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)))
 }
})

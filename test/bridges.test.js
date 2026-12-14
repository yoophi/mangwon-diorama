import test from 'node:test'
import assert from 'node:assert/strict'
import {at} from '../src/metro-grid.js'
import {riverSites} from '../src/han-crossings.js'
import {deckAt,elevatedModel,groundRoads,flyovers} from '../src/elevated.js'
import {tileCrossing} from '../src/landmarks.js'
import data from '../src/elevated-data.json' with {type:'json'}

test('한강 횡단축 29개가 교량 제원, 표시 레이어, 차량 높이를 공유한다',()=>{
 assert.equal(riverSites.length,29)
 assert.equal(riverSites.find(s=>s.id==='hangang').length,840.9)
 assert.equal(riverSites.find(s=>s.id==='worldcup').top,100)
 assert.equal(riverSites.find(s=>s.id==='godeok').span,540)
 for(const s of riverSites){
  assert.equal(s.layer,'roads')
  assert.equal(at(s.x,s.z).id,s.tile)
  if(!s.lanes)continue
  for(let i=1;i<99;i++){
   const t=s.line.length*i/100,[x,z,a]=s.line.at(t)
   const deck=deckAt(x,z,Math.cos(a),Math.sin(a))
   assert.ok(deck?.river&&Math.abs(deck.y-s.altitude(t))<.4,s.name)
  }
 }
})
test('한강대교 차도는 수면에 중복되지 않으며 평면 데이터와 횡단 도로를 유지한다',()=>{
 const q=at(4755,4412),s=riverSites.find(s=>s.id==='hangang')
 const local=t=>{const [x,z]=s.line.at(t);return [x-q.x,z-q.z]}
 const above=[[local(700),local(810)],11,'한강대교']
 const [x,z,a]=s.line.at(730)
 const cross=[[[x-q.x,z-q.z],[x-q.x-10*Math.sin(a),z-q.z+10*Math.cos(a)]],8,'횡단']
 const input=[above,cross],before=JSON.stringify(input)
 assert.deepEqual(groundRoads(q,input),[cross])
 assert.equal(JSON.stringify(input),before)
 assert.equal(tileCrossing(s,q).children[0].material.clippingPlanes.length,4)
 assert.equal(tileCrossing(s,at(-6000,0)),undefined)
})
test('고가도로 제원과 연속 구간에 유효한 좌표가 있고 내부순환로가 셀 단위로 생성된다',()=>{
 assert.ok(data.length>1600)
 assert.ok(flyovers.some(s=>s.name.includes('이수고가')))
 for(const [,width,lanes,layer,p] of data){
  assert.ok(width>=0&&lanes>0&&layer>=1&&p.length>=2)
  assert.ok(p.flat().every(Number.isFinite))
 }
 const q=at(2880,-3235)
 const m=elevatedModel(q,{x:500,z:500})
 assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
 assert.ok(m.geometry.index.array.every(i=>i<m.geometry.attributes.position.count))
})

test('교량조서의 총폭을 평행한 도로에 나눠 적용하고 잠실철교의 차도와 복선을 구분한다',()=>{
 assert.equal(data.length,1668)
 const registered=data.filter(row=>row[5])
 assert.equal(registered.length,50)
 assert.equal(new Set(registered.map(r=>r[5])).size,28)
 assert.equal(data.filter(r=>!r[5]&&r[1]>0).length,15)
 assert.ok(registered.every(r=>r[1]>0&&r[6]>0))
 const tancheon=registered.filter(r=>r[5]==='110440')
 assert.equal(tancheon.length,8)
 assert.ok(tancheon.every(r=>r[1]===26.6/2))
 const rail=riverSites.find(s=>s.id==='jamsilrail')
 assert.equal(rail.deckWidth,9.2+4.4*2)
 assert.equal(rail.lanes,1)
 assert.equal(rail.spans,26)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {stations} from '../src/subway.js'
import {itinerary,dwell,change} from '../src/train-route.js'

const at=name=>stations.find(s=>s.name===name+'역')
const trip=(a,b)=>itinerary(at(a),at(b))

test('route recommends a transfer, waits in place and ends at the destination',()=>{
 const p=trip('망원','서울')
 assert.deepEqual(p.legs.map(l=>[l.train.line.name,l.to.name]),[['6호선','공덕역'],['공항철도','서울역']])
 const transfer=p.steps.find(s=>s.wait===change)
 const t=transfer.departure-change/2
 const stop=p.sample(t)
 assert.equal(stop.phase,'환승')
 assert.equal(stop.wait,90)
 assert.equal(stop.kmh,0)
 assert.equal(stop.x,at('공덕').x)
 assert.equal(p.sample(transfer.departure+.01).phase,'운행')
 const end=p.sample(p.duration)
 assert.equal(end.phase,'도착')
 assert.equal(end.z,at('서울').z)
 assert.equal(end.kmh,0)
 assert.equal(end.distance,p.metres)
})
test('30 s dwell is inside scheduled speed and distinct from running time',()=>{
 const p=trip('망원','상수'),[first,last]=p.steps
 assert.equal(p.legs.length,1)
 assert.equal(last.wait,dwell)
 assert.equal(p.sample(first.arrival).phase,'정차')
 assert.equal(p.sample(first.arrival+29).x,at('합정').x)
 assert.ok(Math.abs((first.run+dwell)*29/3.6-first.metres)<1e-6)
 assert.ok(p.sample(first.run/2).kmh>29)
 assert.equal(trip('망원','망원'),undefined)
})
test('route respects Eungam direction, transfers between shuttles, and the GTX gap',()=>{
 assert.equal(trip('역촌','응암').steps[0].b.name,'불광역')
 assert.equal(trip('응암','역촌').steps.length,1)
 assert.equal(trip('신정네거리','문래').legs[0].to.name,'신도림역')
 assert.equal(trip('신정네거리','문래').legs.length,2)
 assert.equal(trip('마천','길동').legs.length,2)
 assert.equal(trip('마천','광화문').legs.length,1)
 assert.ok(trip('서울','수서').steps.every(s=>s.train.line.badge!=='GTX'))
 assert.equal(trip('대곡','서울').legs[0].train.line.badge,'GTX')
})

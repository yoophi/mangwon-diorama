import test from 'node:test'
import assert from 'node:assert/strict'
import {routes,stations} from '../src/subway.js'
import {network} from '../src/metro-subway.js'
import {itinerary} from '../src/train-route.js'

test('different tunnels between the same two stations remain separate',()=>{
 const links=network(routes).links.filter(({a,b})=>[a.name,b.name].sort().join()==='동대문역사문화공원역,을지로4가역')
 assert.equal(links.length,2)
 assert.notDeepEqual(links[0].points,links[1].points)
})

test('a train follows the displayed curve at constant cruise speed in either direction',()=>{
 const at=name=>stations.find(s=>s.name===name+'역')
 const a=at('개화'),b=at('김포공항')
 const trip=itinerary(a,b),back=itinerary(b,a)
 const [link]=network([routes[8]]).links.filter(l=>l.a===a||l.b===a)
 assert.equal(trip.steps.length,1)
 const track=trip.steps[0].track
 assert.deepEqual(link.a===a?link.points:link.points.reverse(),track.points)
 assert(trip.metres>3500&&trip.metres<3900)
 const mid=trip.sample(trip.duration/2),rev=back.sample(back.duration/2)
 assert(Math.hypot(mid.x-rev.x,mid.z-rev.z)<1e-6)
 assert(Math.abs(mid.distance-trip.metres/2)<1e-6)
 assert(mid.x<Math.min(a.x,b.x)-500)
 assert.equal(mid.kmh,trip.sample(trip.duration*.6).kmh)
})

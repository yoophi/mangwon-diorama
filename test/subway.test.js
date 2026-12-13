import test from 'node:test'
import assert from 'node:assert/strict'
import {stations,routes} from '../src/subway.js'
import {left,north,right,south} from '../src/metro-grid.js'
import {coordinates} from '../src/geography.js'
const at=name=>stations.find(s=>s.name===name)

test('subway anchors fit the 3D map and use local east/south metres',()=>{
 assert.equal(stations.length,369)
 for(const s of stations){
  assert.ok(s.lines.length&&s.x>=left&&s.x<=right&&s.z>=north&&s.z<=south,s.name)
  assert.equal(new Set(s.lines).size,s.lines.length)
 }
 const {x,z}=at('망원역')
 const [lat,lng]=coordinates(x,z)
 assert.ok(Math.abs(lat-37.556094)<.00001&&Math.abs(lng-126.910052)<.00001)
})
test('one badge color per line, one label per interchange and two separate Sinchons',()=>{
 assert.equal(routes.length,19)
 assert.equal(new Set(routes.map(r=>r.color)).size,routes.length)
 assert.equal(at('홍대입구역').region,'2호선 · 경의중앙선 · 공항철도')
 assert.equal(at('김포공항역').lines.length,5)
 assert.equal(at('이수역').region,'4호선 · 7호선')
 assert.equal(at('삼성역').region,'2호선')
 assert.deepEqual(stations.filter(s=>s.name==='신촌역').map(s=>s.region),['2호선','경의중앙선'])
})
test('paths preserve loops, branches and intermediate stations',()=>{
 const next=(n,name)=>routes[n-1].paths.flatMap(p=>p.slice(1).filter((_,i)=>p[i].name===name).map(s=>s.name))
 assert.deepEqual(next(1,'신설동역'),['동묘앞역'])
 assert.deepEqual(next(2,'충정로역'),['시청역'])
 assert.deepEqual(next(2,'성수역'),['건대입구역','용답역'])
 assert.deepEqual(next(5,'강동역'),['길동역','둔촌동역'])
 assert.deepEqual(next(6,'구산역'),['응암역'])
 assert.deepEqual(next(8,'복정역'),['남위례역'])
})

import {network} from '../src/metro-subway.js'
test('shared tracks draw every line and filtering removes the other colors',()=>{
 const shared=network(routes).links.find(({a,b})=>[a.name,b.name].sort().join()==='왕십리역,청량리역')
 assert.deepEqual(shared.colors,routes.filter(l=>['경의','수인'].includes(l.badge)).map(l=>l.color))
 assert.equal(network([routes[5]]).stops.length,39)
})

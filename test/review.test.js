import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {elevation,coordinates} from '../src/geography.js'
const data=n=>JSON.parse(readFileSync('dist/'+n+'.json'))
const D=data('map')
test('표고 16,641개 격자점과 좌표축을 정확히 복원한다',()=>{
 const g=D.terrain
 for(let j=0;j<129;j++)for(let i=0;i<129;i++)assert.equal(elevation(g,i*15.625-1000,j*15.625-1000),g[j][i])
 assert.deepEqual(coordinates(0,0),[37.5552,126.9035])
 const [lat,lon]=coordinates(584,-81)
 assert.ok(Math.abs(lat-37.55593)<.00002&&Math.abs(lon-126.91011)<.00002)
 assert.ok(elevation(g,745,-735)>elevation(g,-400,800)+40)
})
import {inside} from '../src/geography.js'
test('상점이 연결 건물 내부와 대지 필지 내부에 모두 있다',()=>{
 const parcels=data('parcels')
 for(const s of data('places')){
  const q=[s.x,s.z]
  assert.ok(inside(q,D.buildings[s.index][0]),s.name)
  const hits=parcels.filter(([k,p])=>k==='대'&&inside(q,p))
  assert.equal(hits.length,1,s.name)
 }
 assert.ok(!inside([1.7,1.7],[[0,0],[2,0],[0,2]]))
})
import {provenance,meters} from '../src/heights.js'
test('높이 출처와 가정의 일관성',()=>{
 let registry=0,assumed=0
 for(const b of D.buildings){
  if(b[3]!=null){registry++;assert.equal(meters(b),b[3]);assert.match(provenance(b),/표제부|대장/)}
  else if(!b[1]){assumed++;assert.match(provenance(b),/가정/)}
  else assert.match(provenance(b),/계산/)
 }
 assert.deepEqual([registry,assumed],[3180,209])
})
import {fits} from '../src/geography.js'
test('한강 수면과 주차장 상부를 지상 건물로 덮지 않는다',()=>{
 for(const p of [D.water,data('deck')])for(const [outline] of D.buildings)
  for(const vertex of outline)assert.equal(inside(vertex,p),false)
 assert.ok(fits(D.water,-630,800,10,1,-.22))
 assert.ok(!fits(D.water,0,758,10,1,-.22))
})
test('옥상 장식의 중심뿐만 아니라 모서리와 오목한 경계까지 확인한다',()=>{
 const p=[[0,0],[10,0],[10,10],[7,10],[7,4],[6,4],[6,10],[0,10]]
 assert.ok(!fits(p,5,7,8,2,0))
 assert.ok(!fits(p,1,2,3,3,Math.PI/4))
 assert.ok(fits(p,3,3,2,2,Math.PI/4))
})
import {landAt} from '../src/geography.js'
test('지도상 토지 이용과 지적 지목을 구분한다',()=>{
 const land=data('land'),parcels=data('parcels')
 assert.equal(landAt([-630,800],land,parcels).name,'수면')
 for(const {x,z} of data('places'))assert.equal(landAt([x,z],land,parcels).lot,'대지')
})

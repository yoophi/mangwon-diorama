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
 assert.deepEqual([registry,assumed],[3180,209+1])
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
import {streetIndex,species} from '../src/botany.js'
test('가로수 안내는 등록 수량을 유지하고 보이는 지점으로만 이동한다',()=>{
 const rows=data('trees'),cap=data('canopy'),index=streetIndex(rows,cap)
 assert.equal(index.size,8)
 assert.equal([...index.values()].reduce((a,b)=>a+b.count,0),2405)
 for(const [k,{candidates:[t]}] of index){
  assert.equal(t[2],k)
  assert.ok((cap[rows.indexOf(t)]??6)>=3)
 }
})
import {seasonalSwatches} from '../src/botany.js'
test('수종별 사계절 표본이 렌더러 팔레트와 같다',()=>{
 for(const [key,p] of Object.entries(species)){
  const colors=seasonalSwatches(key)
  assert.equal(new Set(colors).size,4)
  assert.deepEqual(colors.map(c=>parseInt(c.slice(1),16)),p.slice(5))
 }
})
import {promenade} from '../src/deck.js'
test('망원나들목 코트 네 면에서 모든 라인이 바닥 위에 놓인다',()=>{
 const boxes=[]
 promenade(data('deck'),(x,z)=>elevation(D.terrain,x,z),(...a)=>boxes.push(a),()=>{})
 const bases=boxes.filter(a=>a[6]===0x719986)
 assert.equal(bases.length,4)
 for(const [x,y,z] of boxes.filter(a=>a[6]===0xf1eeda)){
  const center=bases.find(([u,,v])=>Math.hypot(u-x,v-z)<15)
  assert.ok(center&&y-center[1]>.069&&y-center[1]<.081)
 }
})
import {exitStops,tourSpan,marketAxis} from '../src/locations.js'
test('산책 출구와 시장 축, 강변 시점 기준',()=>{
 const [one,two]=exitStops(data('guide'))
 assert.deepEqual(one.slice(1,3),[597.25,-88.69])
 assert.deepEqual(two.slice(1,3),[583.45,-82.36])
 assert.ok(tourSpan(500,2100,900)>=800)
 assert.equal(tourSpan(500,390,844),500)
 assert.deepEqual(data('walks').find(([type])=>type==='market')[1],marketAxis)
})
import {isStationSegment,demandByHour} from '../src/mobility.js'
test('월드컵로에서 역 구간만 전용 차량으로 대체하며 시간표 조회는 시뮬레이션을 바꾸지 않는다',()=>{
 assert.equal(D.roads.filter(([p,,n])=>isStationSegment(p,n)).length,1)
 const cars=Array.from({length:100},(_,i)=>({station:'D-16',rank:i/100,active:true}))
 const counts=demandByHour(cars,data('flow').stations)
 assert.equal(counts.length,24)
 assert.ok(counts[8]>counts[3]&&cars.every(c=>c.active))
})
import {advanceWalker} from '../src/mobility.js'
test('보행자가 길 끝을 돌아서도 보폭을 잃지 않는다',()=>{
 const ped={line:{length:10},t:9,v:2}
 for(const [dt,t,v] of [[1,9,-2],[5,1,2],[24.5,10,-2],[5,0,2]]){
  advanceWalker(ped,dt);assert.deepEqual([ped.t,ped.v],[t,v])
 }
})
import {stationStep} from '../src/mobility.js'
test('역 앞 신호와 버스 뒤 간격은 양쪽 진행 방향 모두 지킨다',()=>{
 for(const dir of [-1,1]){
  const car={v:9*dir,t:50,lane:dir}
  const bus={t:50+10*dir,key:5,active:true,lane:dir}
  assert.ok(Math.abs(stationStep(car,[bus],0,false,1)-.7*dir)<1e-6)
  bus.active=false
  assert.equal(stationStep(car,[bus],50+dir,true,1),dir)
  assert.equal(stationStep(car,[bus],50+dir,false,1),9*dir)
 }
})
import {mapKey} from '../src/locations.js'
test('브라우저 확대와 입력 컨트롤의 기본 단축키를 가로채지 않는다',()=>{
 const target={matches:()=>false}
 assert.ok(mapKey({target,key:'+'}))
 for(const e of [{metaKey:true},{ctrlKey:true},{isComposing:true},{target:{matches:()=>true}}])assert.ok(!mapKey({target,...e}))
})
test('가게마다 유일한 이름과 출처와 주소가 있다',()=>{
 const shops=data('places')
 assert.equal(new Set(shops.map(s=>s.name)).size,14)
 for(const s of shops)assert.ok(s.addr&&new URL(s.source).protocol==='https:')
})
test('빵집 코스 순서는 가게 데이터 수록 순서와 독립이다',()=>{
 const list=data('places').reverse().filter(s=>s.tourOrder).sort((a,b)=>a.tourOrder-b.tourOrder)
 assert.deepEqual(list.map(s=>s.name),['브릭베이글','어글리베이커리','이웃집통통이 망원점','투떰즈업','코토베이커리'])
})
import {byStation,fromStation} from '../src/locations.js'
test('역 기준 생활시설 직선거리',()=>{
 const rows=data('guide').sort(byStation)
 assert.equal(rows.length,84)
 rows.forEach((r,i)=>assert.ok(byStation(rows[i?i-1:0],r)<=0))
 assert.equal(fromStation(588,-82),5)
})
import {parks as green} from '../src/parks.js'
test('네 공원 표시점과 시야 범위',()=>{
 assert.equal(green.length,4)
 for(const p of green)assert.ok(Math.max(Math.abs(p.x),Math.abs(p.z))<=1000&&tourSpan(p.w,1600,700)>p.w)
})

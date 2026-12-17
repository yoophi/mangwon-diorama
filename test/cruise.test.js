import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {cruises,riverBuses,legacyCruise,busPiers} from '../src/cruise-route.js'
import {cruiseBoat} from '../src/cruise-boat.js'
import {riverSites} from '../src/han-crossings.js'
import {waterfront} from '../src/waterfront-sites.js'
import {cols,step,north,west} from '../src/han-grid.js'
import {at,chunkHeight} from '../src/metro-grid.js'

test('한강 명소 좌표가 등록된 타일에 있으며 유람선은 여의도와 잠실의 공식 왕복 항로를 따른다',()=>{
 assert.equal(waterfront.filter(s=>!s.floating).length,9)
 for(const s of waterfront)assert.equal(s.tile,at(s.x,s.z).id)
 assert.deepEqual(cruises.map(r=>r.title),['여의도 ↔ 반포대교','여의도 ↔ 서강대교','잠실 ↔ 성수대교','잠실 ↔ 반포대교'])
 assert.deepEqual(cruises.map(r=>r.minutes),[70,40,40,100])
 assert.equal(legacyCruise.id,'mangwon')
 for(const route of [...cruises,legacyCruise]){
  const pier=waterfront.find(s=>s.id===(route.destination==='여의도'?'yeouidoPier':'jamsilPier'))
  const start=route.sample(0),end=route.sample(route.duration)
  assert.ok(Math.hypot(start.x-pier.x,start.z-pier.z)<(route.destination==='여의도'?60:90))
  assert.ok(Math.hypot(end.x-start.x,end.z-start.z)<.01)
  assert.equal(end.next,undefined)
  assert.ok(route.stops.some(s=>s.label===route.name))
  for(const [i,stop] of route.stops.entries()){
   if(i)assert.ok(stop.distance>route.stops[i-1].distance)
   if(stop.bridge){
    const p=route.at(stop.distance)
    assert.ok(Math.hypot(stop.bridge.x-p.x,stop.bridge.z-p.z)>75)
   }
  }
 }
})

test('모든 항로는 2m 간격으로 한강 수면과 교각을 검사하고 급격한 방향 전환 없이 이어진다',()=>{
 const field=gunzipSync(readFileSync('dist/han.bin'))
 const supports=riverSites.flatMap(s=>{
  const l=s.line.length,count=s.spans||Math.ceil(l/Math.min(s.span,150))
  // Match bridge-models, including split supports under the lower deck.
  const out=[]
  for(let j=1;j<count;j++){
   const t=l*j/count
   if(s.top&&Math.abs(t-l*.42)<s.span*.49)continue
   const offset=s.structure==='double'?6.5:s.structure==='fountain'?10.5:0
   if(offset&&Math.abs(t-l/2)<=795/2)out.push(s.line.at(t,-offset),s.line.at(t,offset))
   else out.push(s.line.at(t))
  }
  if(s.top)out.push(s.line.at(l*.42))
  if(s.id==='hangang')return Array.from({length:5},(_,j)=>s.line.at(l*.45*(j+1)/6))
  return out
 })
 for(const r of [...cruises,legacyCruise,...riverBuses]){
  let last
  const nearby=supports.filter(([x])=>x>=-5500&&x<16500)
  for(let m=0;m<r.length;m+=2){
   const p=r.at(m)
   const v=r.at(m+9).sub(r.at(m-9)).normalize()
   const i=Math.floor((p.x-west)/step)+cols*Math.floor((p.z-north)/step)
   assert.ok(field[2*i]*2>=32,r.id+' bank '+m)
   for(const [x,z] of nearby){
    if(Math.abs(x-p.x)>22)continue
    // Banpo has 49 spans about 30 m apart. Allow 13 m to either
    // support on that crossing, 22 m elsewhere.
    const clearance=r.bus&&p.x>8100&&p.x<8250?13:22
    assert.ok((x-p.x)**2+(z-p.z)**2>clearance**2,r.id+' bridge '+m)
   }
   if(last){
    assert.ok(Math.abs(Math.hypot(p.x-last.x,p.z-last.z)-2)<.12)
    assert.ok(v.dot(last.v)>.98)
   }
   last={...p,v}
  }
 }
})

test('유람선의 물살은 이동할 때만 생기며 회항 후에도 선체와 모델 좌표가 유효하다',()=>{
 const {group,move}=cruiseBoat(),[boat,wake]=group.children
 const r=cruises[2]
 for(const t of [0,100,r.duration*.5,r.duration-10,r.duration]){
  const p=r.sample(t)
  move(r,p,t,5,.5)
  assert.equal(wake.visible,t!==0&&t!==r.duration)
  assert.equal(boat.position.x,p.x)
  assert.equal(boat.position.z,p.z)
  group.traverse(m=>{
   if(m.isMesh)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
  })
 }
})

test('한강버스 동절기 양방향 시간표와 여의도 환승 대기, 선착장 위치를 반영한다',()=>{
 const names=['마곡','망원','여의도','압구정','옥수','서울숲','뚝섬','잠실']
 for(const [i,r] of riverBuses.entries()){
  assert.deepEqual(r.stops.map(q=>q.label),i?names.toReversed():names)
  assert.deepEqual(r.stops.map(q=>q.depart/60),i?[0,19,39,58,73,120,143,162]:[0,24,60,94,109,128,148,162])
  assert.equal(r.duration,162*60)
  assert.equal(r.sample(r.duration).next,undefined)
  for(const [j,s] of r.stops.entries()){
   const p=r.sample(s.time),[x,z]=busPiers[s.label]
   assert.ok(Math.hypot(x-p.x,z-p.z)<125,s.label)
   assert.equal(p.distance,s.distance)
   const back=riverBuses[1-i],b=back.sample(back.stops[7-j].time)
   assert.ok(Math.hypot(p.x-b.x,p.z-b.z)<.01)
   assert.ok(Math.cos(p.a-b.a)<-.999)
   if(j===0||j===7)continue
   assert.equal(s.depart-s.time,s.label==='여의도'?1080:300)
   assert.equal(r.sample(s.depart-1).distance,s.distance)
   assert.equal(r.sample(s.depart-1).waiting,true)
   assert.equal(r.sample(s.depart).waiting,false)
   assert.ok(r.sample(s.depart+1).distance>s.distance)
  }
 }
})

test('한강버스 모형은 공시한 길이와 폭을 따르고 정차 중에 물살을 숨긴다',()=>{
 const {group,move}=cruiseBoat(true),[boat,wake]=group.children
 const {min,max}=new Box3().setFromObject(boat)
 assert.equal(max.x-min.x,35.5)
 assert.equal(max.z-min.z,9.5)
 const r=riverBuses[0]
 for(const t of [600,19*60,42*60,61*60,r.duration]){
  const p=r.sample(t)
  move(r,p,t,5,.4)
  assert.equal(wake.visible,!p.waiting&&t<r.duration)
 }
})

test('잠수교 아래에서 한강버스 조타실과 모델 수면 사이에 통과 높이를 확보한다',()=>{
 const s=riverSites.find(s=>s.id==='bridge')
 const d=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x4z2-10.bin')))
 const r=riverBuses[0],boat=cruiseBoat(true)
 let samples=0
 for(let m=0;m<r.length;m++){
  const p=r.at(m)
  if(Math.abs(p.x-8163)>35)continue
  boat.move(r,{...p,distance:m,a:0},m,chunkHeight(d,p.x-8000,p.z-4000),0)
  const box=new Box3().setFromObject(boat.group.children[0])
  assert.ok(box.max.y<s.altitude(s.line.length/2)-11-1.5)
  samples++
 }
 assert.ok(samples>60)
})

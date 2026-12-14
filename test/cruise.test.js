import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {cruises} from '../src/cruise-route.js'
import {cruiseBoat} from '../src/cruise-boat.js'
import {riverSites} from '../src/han-crossings.js'
import {waterfront} from '../src/waterfront-sites.js'
import {cols,step,north,west} from '../src/han-grid.js'
import {at} from '../src/metro-grid.js'

test('한강 명소 좌표가 등록된 타일에 있으며 유람선은 여의도 선착장 옆에서 출발해 같은 위치로 돌아온다',()=>{
 assert.equal(waterfront.filter(s=>!s.floating).length,9)
 for(const s of waterfront)assert.equal(s.tile,at(s.x,s.z).id)
 const pier=waterfront.find(s=>s.id==='yeouidoPier')
 assert.equal(cruises.length,3)
 for(const route of cruises){
  const start=route.sample(0),end=route.sample(route.duration)
  assert.ok(Math.hypot(start.x-pier.x,start.z-pier.z)<60)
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

test('세 코스는 2m 간격으로 한강 수면과 교각을 검사하고 급격한 방향 전환 없이 이어진다',()=>{
 const field=gunzipSync(readFileSync('dist/han.bin'))
 const supports=riverSites.flatMap(s=>{
  if(!['yanghwa','dangsan','seogang','mapo','wonhyo','hanrail','hangang','dongjak'].includes(s.id))return []
  const l=s.line.length,count=s.spans||Math.ceil(l/Math.min(s.span,150))
  // Same layout as bridge-models, north channel of the Hangang bridge.
  const arch=s.id==='hangang'
  return Array.from({length:arch?5:count-1},(_,j)=>s.line.at(arch?l*.45*(j+1)/6:l*(j+1)/count))
 })
 for(const r of cruises){
  let last
  for(let m=0;m<r.length;m+=2){
   const p=r.sample(m/r.length*r.duration)
   const i=Math.floor((p.x-west)/step)+cols*Math.floor((p.z-north)/step)
   assert.ok(field[2*i]*2>=32,r.id+' bank '+m)
   for(const [x,z] of supports)assert.ok((x-p.x)**2+(z-p.z)**2>22**2,r.id+' bridge '+m)
   if(last){
    assert.ok(Math.abs(Math.hypot(p.x-last.x,p.z-last.z)-2)<.12)
    assert.ok(Math.cos(p.a-last.a)>.98)
   }
   last=p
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

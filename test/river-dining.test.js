import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {cols,step,north,west} from '../src/han-grid.js'
import {sites} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace} from '../src/landmarks.js'
import {cruises,legacyCruise,riverBuses} from '../src/cruise-route.js'
import {diningPiers,diningPlaces,diningPose} from '../src/river-dining.js'

test('선상 식음시설 19개 시점은 17개 모형을 공유하고 세빛섬에서는 해당 섬을 바라본다',()=>{
 const stops=diningPlaces(sites.map(sitePlace))
 assert.equal(stops.length,19)
 assert.equal(new Set(stops.map(q=>q.site)).size,17)
 assert.equal(new Set(stops.map(q=>q.x+','+q.z)).size,19)
 for(const q of stops){
  const {site:s,dining:v}=q
  assert.equal(sites.filter(item=>item.id===v.id).length,1)
  assert.equal(q.name,v.name)
  assert.ok(q.alias.includes(v.address)&&q.alias.includes(v.area))
  assert.equal(s.layer,'other')
  assert.ok(Math.hypot(q.x-s.x,q.z-s.z)<s.width/2)
  for(const aspect of [.48,1.6,2.2]){
   const pose=diningPose(q,aspect)
   assert.ok(Object.values(pose).every(Number.isFinite))
   assert.ok(pose.span>=s.height*aspect&&pose.y>s.ground)
  }
 }
 assert.deepEqual(stops.filter(q=>q.site.id==='islands').map(q=>[q.x,q.z]),[[8080,4827],[8072,4738],[8169,4749]])
})

test('새 부두 12곳은 수면에 있고 같은 원본 건물을 중복 생성하지 않으며 유람선과 한강버스 항로와 겹치지 않는다',()=>{
 const field=gunzipSync(readFileSync('dist/han.bin'))
 assert.equal(diningPiers.length,12)
 assert.equal(diningPiers.filter(s=>s.style==='bus').length,5)
 let count=0
 for(const s of diningPiers){
  const i=Math.floor((s.x-west)/step)+cols*Math.floor((s.z-north)/step)
  assert.ok(field[2*i]>0,s.id)
  for(const row of s.rows[s.tile]||[]){
   count++
   assert.deepEqual(sites.filter(t=>t.rows[s.tile]?.includes(row)),[s])
  }
  for(const r of [...cruises,legacyCruise,...riverBuses])for(let m=0;m<r.length;m+=5){
   const p=r.at(m)
   assert.ok(Math.hypot(p.x-s.x,p.z-s.z)>s.width/2+15,s.id+' '+r.id)
  }
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level)
   assert.equal(group.children.length,2)
   assert.ok(group.userData.lamp)
   const box=new Box3().setFromObject(group)
   assert.ok(box.min.y<s.ground&&Math.abs(box.max.y-s.ground-s.height)<.3,s.id)
  }
 }
 assert.equal(count,10)
})

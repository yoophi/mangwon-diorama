import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {boroughHalls,hallHeight,hallPose} from '../src/borough-sites.js'
import {districts} from '../src/district-sites.js'
import {grounded,sites} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace} from '../src/landmarks.js'
import {at,encodePose,readPose} from '../src/metro-grid.js'
import {elevation} from '../src/geography.js'

const read=path=>JSON.parse(readFileSync('dist/'+path+'.json'))
const anchors=Object.assign({},...read('metro-data/index').map(q=>q.anchors))
const office=key=>boroughHalls.find(s=>s.key===key)

test('자치구별 청사 한 곳씩 검색하며 임시청사와 높이 근거를 구별한다',()=>{
 const found=sites.filter(s=>s.hall).map(sitePlace)
 assert.deepEqual(found.map(q=>q.name.split('청')[0]).sort(),districts.map(s=>s.district).sort())
 assert.deepEqual(found.filter(q=>q.name.includes('임시')).map(q=>q.site.key).sort(),['gangbuk','jongno'])
 assert.equal(office('gwangjin').address,'아차산로 400')
 assert.equal(office('gangseo').address,'공항대로 135')
 assert.equal(office('dongjak').address,'장승배기로 70')
 assert.equal(office('mapo').floors,10)
 assert.equal(office('yangcheon').floors,8)
 assert.equal(office('seongbuk').height,55.2)
 assert.equal(boroughHalls.filter(s=>s.source==='register').length,7)
 for(const q of found){
  const s=q.site
  assert.equal(s.layer,'other')
  assert.ok(!s.district&&!s.tour)
  assert.ok(q.alias.includes(s.address))
  assert.equal(hallHeight(s).includes('추정'),s.source==='estimate')
  for(const aspect of [.46,1.6,2.2]){
   const pose=hallPose(s,aspect)
   assert.ok(readPose(encodePose({...s,...pose})))
   assert.ok(pose.span>=s.w&&pose.span/aspect>s.height)
  }
 }
})

test('구청 28개 원본 조각과 구역 경계 양쪽이 같은 지면과 현관 높이를 쓴다',()=>{
 assert.equal(boroughHalls.flatMap(s=>Object.values(s.rows).flat()).length,28)
 assert.deepEqual(office('nowon').rows,{'x7z-6':[846,2557],'x7z-5':[1067,378]})
 for(const raw of boroughHalls){
  const s=grounded(raw,anchors)
  assert.ok(s.entry>s.ground-s.depth)
  for(const tile of Object.keys(s.rows)){
   const local=read('tiles/'+tile).anchors
   assert.equal(local[s.id+':entry'],s.entry)
   assert.equal(grounded(raw,local).ground,s.ground)
  }
  const [[x,z],[u,v]]=s.door
  const a=s.angle*Math.PI/180
  // Check the middle of the landing against the deployed, quantized terrain.
  const wx=s.x+((x+u)*Math.cos(a)-(z+v)*Math.sin(a))/2
  const wz=s.z+((x+u)*Math.sin(a)+(z+v)*Math.cos(a))/2
  const q=at(wx,wz)
  const pavement=elevation(read('tiles/'+q.id).terrain,wx-q.x,wz-q.z)
  assert.ok(Math.abs(s.entry-pavement)<1.2,s.name)
 }
})

test('청사 네 단계 모두 최고점을 지키고 근경 채광과 그림자를 두 묶음으로 그린다',()=>{
 for(const raw of boroughHalls)for(const level of [1,1.5,2,3]){
  const s=grounded(raw,anchors)
  const g=makeLandmark(s,level)
  const extent=new Box3().setFromObject(g)
  assert.ok(Math.abs(extent.max.y-s.ground-s.height)<.01,s.name)
  assert.ok(extent.min.y<=s.ground-s.depth+.01,s.name)
  assert.equal(g.children.length,2)
  assert.ok(g.userData.lamp)
  assert.ok(g.children.every(m=>m.castShadow&&m.receiveShadow))
 }
})

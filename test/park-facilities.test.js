import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Raycaster,Vector3} from 'three'
import {sites} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace} from '../src/landmarks.js'
import {parkSites,parkPose} from '../src/park-sites.js'
import {at,encodePose,readPose} from '../src/metro-grid.js'
import {elevation} from '../src/geography.js'

test('공원과 광장 10곳의 24개 지점은 검색, 구역, 원본 행 소유자가 일치한다',()=>{
 assert.equal(parkSites.length,24)
 assert.equal(new Set(parkSites.map(s=>s.area)).size,10)
 const rows=[]
 for(const s of parkSites){
  assert.equal(at(s.x,s.z).id,s.tile,s.id)
  assert.equal(sites.filter(t=>t.id===s.id).length,1)
  assert.equal(s.layer,s.park==='roses'?'trees':'other')
  assert(sitePlace(s).alias.includes(s.area))
  assert(s.feature.length>5)
  for(const aspect of [390/844,16/9]){
   const pose=parkPose(s,aspect)
   assert(readPose(encodePose(pose)),s.id)
   assert.equal(pose.x,s.x)
   assert.equal(pose.z,s.z)
   assert(pose.span/aspect>s.height*Math.cos(pose.e))
  }
  for(const i of s.rows[s.tile]||[]){
   assert.deepEqual(sites.filter(t=>t.rows[s.tile]?.includes(i)).map(t=>t.id),[s.id])
   rows.push(i)
  }
 }
 assert.equal(rows.length,8)
})

test('부지 중심 표고와 모형 바닥이 일치하며 공원 가로수 자료를 유지한다',()=>{
 for(const tile of new Set(parkSites.map(s=>s.tile))){
  const read=root=>JSON.parse(readFileSync(root+'/tiles/'+tile+'.json'))
  const raw=read('public'),d=read('dist')
  assert.deepEqual(d.street,raw.street)
  assert.deepEqual(d.canopy,raw.canopy)
  for(const s of parkSites.filter(t=>t.tile===tile)){
   const q=at(s.x,s.z)
   assert(Math.abs(elevation(d.terrain,s.x-q.x,s.z-q.z)-s.ground)<.15,s.id)
   assert(!d.trees.some(([x,z])=>Math.hypot(x+q.x-s.x,z+q.z-s.z)<Math.min(...s.pad)/2))
  }
 }
})

test('모든 단계에서 공개 높이와 독립문 통로를 유지한다',()=>{
 const heights={king:10.4,admiral:17,thanks:6.25,arch:14.28,flag:50,tree:10,yeoKing:10}
 for(const level of [1,1.5,2,3])for(const s of parkSites){
  const model=makeLandmark(s,level),bounds=new Box3().setFromObject(model)
  const h=bounds.max.y-s.ground
  assert(Math.abs(h-(heights[s.park]??s.height))<.36,s.id+' '+h)
  if(s.park==='arch'){
   const a=s.angle*Math.PI/180
   const ray=(y)=>new Raycaster(new Vector3(s.x-Math.sin(a)*12,s.ground+y,s.z+Math.cos(a)*12),
    new Vector3(Math.sin(a),0,-Math.cos(a))).intersectObject(model)
   assert.equal(ray(2).length,0)
   assert(ray(11).length)
  }
 }
})

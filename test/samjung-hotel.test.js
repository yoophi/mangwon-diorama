import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {elevation,inside} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

test('삼정호텔은 역삼역 2828번만 소유하고 인접 숙박시설과 창고, 보행 윤곽을 보존한다',()=>{
 const {buildings}=JSON.parse(readFileSync('dist/tiles/x6z3.json'))
 const original=JSON.parse(readFileSync('public/tiles/x6z3.json')).buildings
 const skip=replacements('x6z3',buildings)
 assert.equal(buildings.length,original.length)
 for(const [i,id] of [[2828,'samjung-hotel'],[65,'biz-34027132'],[128,'biz-34027134'],[721,null],[2827,null]]){
  assert.deepEqual(buildings[i],original[i])
  assert.equal(skip.has(buildings[i]),!!id)
  assert.deepEqual(sites.filter(s=>s.rows.x6z3?.includes(i)).map(s=>s.id),id?[id]:[])
 }
 const s=sites.find(s=>s.id==='samjung-hotel')
 assert.deepEqual(s.rows,{x6z3:[2828]})
 assert(!gangnamLandmarks.some(g=>g.id===s.id))
 assert.deepEqual(original[2828].slice(1,5),[0,'',null,''])
 assert.equal(buildingLayer(original[2828]),s.layer)
 assert(inside([11281.12-12000,5469.8-6000],original[2828][0]))
 assert.deepEqual([s.name,s.layer,s.floors,s.height,s.source],['삼정호텔','other',11,37.1,'register'])
 assert.match(sitePlace(s).alias,/604-11 역삼동 604-7 봉은사로 150/)
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x6z3-walk.bin')))
 assert.deepEqual(walk[2828],original[2828][0])
})

test('삼정호텔 객실동은 저층부 안에 있고 네 단계의 지면·최고점·조명을 유지한다',()=>{
 const {anchors,terrain}=JSON.parse(readFileSync('dist/tiles/x6z3.json'))
 const s=grounded(sites.find(s=>s.id==='samjung-hotel'),anchors)
 const [cx,cz,w]=s.tower,a=s.angle*Math.PI/180
 assert.equal(s.areas.length,s.floors-2)
 for(const area of s.areas)for(const x of [cx-w/2,cx+w/2])for(const z of [cz-area/(2*w),cz+area/(2*w)])
  assert(inside([x,z],s.outline))
 for(const [i,[u,v]] of s.outline.entries()){
  const [r,t]=s.outline[(i+1)%s.outline.length]
  for(let k=0;k<40;k++){
   const x=u+(r-u)*k/40,z=v+(t-v)*k/40
   const y=elevation(terrain,s.x-12000+x*Math.cos(a)-z*Math.sin(a),s.z-6000+x*Math.sin(a)+z*Math.cos(a))
   assert(s.ground-s.depth<y&&y<s.ground+2)
  }
 }
 for(const level of [1,1.5,2,3]){
  const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
  assert(Math.abs(bounds.max.y-s.ground-s.height)<.001)
  assert(Math.abs(bounds.min.y-s.ground+s.depth)<.001)
  assert(group.children.length<=2&&group.children.every(m=>m.castShadow&&m.receiveShadow))
  if(level>1){
   lightLandmark(group,1)
   assert(group.userData.lamp.emissiveIntensity>0)
   lightLandmark(group,0)
   assert.equal(group.userData.lamp.emissiveIntensity,0)
  }
 }
})

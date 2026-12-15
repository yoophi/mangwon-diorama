import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {elevation,inside} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,models,row,neighbors] of [
 ['x5z3',sites,1769,[556,184,210]],['gangnam',gangnamLandmarks,823,[771]]
]){
 test(id+' KCC 별관동만 대체하고 대장 높이와 지형, 두 출입구와 레이어를 확인한다',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings
  const skip=replacements(id,buildings)
  for(const i of [row,...neighbors]){
   assert.deepEqual(buildings[i],original[i])
   assert.equal(skip.has(buildings[i]),i===row)
  }
  assert.deepEqual(buildings[row].slice(1,5),[2,'일반철골구조',9.4,'업무시설'])
  const owners=models.filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['kcc-annex'])
  const s=grounded(owners[0],anchors)
  assert.deepEqual(s.rows,{[id]:[row]})
  assert.equal(buildingLayer(buildings[row]),s.layer)
  assert.deepEqual([s.layer,s.floors,s.height,s.source,s.outline.length],['business',2,9.4,'register',8])
  assert.match(sitePlace(s).alias,/1301 사평대로 334-2/)
  assert(!inside([0,-4],s.outline))
  assert(inside([0,3],s.outline))
  const a=s.angle*Math.PI/180
  for(const [x,z] of s.outline){
   const u=s.x+x*Math.cos(a)-z*Math.sin(a)-(id==='gangnam'?0:10000)
   const v=s.z+x*Math.sin(a)+z*Math.cos(a)-(id==='gangnam'?0:6000)
   assert(original[row][0].some(([l,r])=>Math.hypot(l-u,r-v)<.04))
  }
  for(const x of [-17,-8,1,4,9,17])for(const z of [-13.7,-10,-7]){
   const u=s.x+x*Math.cos(a)-z*Math.sin(a)-(id==='gangnam'?0:10000)
   const v=s.z+x*Math.sin(a)+z*Math.cos(a)-(id==='gangnam'?0:6000)
   const y=elevation(terrain,u,v)
   assert(y>s.ground-s.depth&&y<s.ground+(x>2?s.rise:0))
  }
  if(id==='x5z3'){
   const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x5z3-walk.bin')))
   assert.deepEqual(walk[row],original[row][0])
  }
  for(const [x,z] of original[row][0]){
   const y=elevation(terrain,x,z)
   assert(s.ground-s.depth<y&&y<s.ground+4.8)
  }
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
   assert(Math.abs(bounds.max.y-s.ground-s.height)<.001)
   assert(Math.abs(bounds.min.y-s.ground+s.depth)<.001)
   if(level>1){
    lightLandmark(group,1)
    assert(group.userData.lamp.emissiveIntensity>0)
    lightLandmark(group,0)
    assert.equal(group.userData.lamp.emissiveIntensity,0)
   }
  }
 })
}

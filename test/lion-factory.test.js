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
 ['x5z3',sites,252,[2679,2680,3043,646]],['gangnam',gangnamLandmarks,1384,[1385,1386,4350,1402]]
]){
 test(id+' 라이온미싱 부지의 ㄴ자 동만 대체하고 2층 면적과 원본 레이어를 유지한다',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings
  const skip=replacements(id,buildings)
  for(const i of [row,...neighbors]){
   assert.deepEqual(buildings[i],original[i])
   assert.equal(skip.has(buildings[i]),i===row)
  }
  assert.deepEqual(buildings[row].slice(1,5),[2,'철근콘크리트구조',null,'공장'])
  const owners=models.filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['lion-factory'])
  const s=grounded(owners[0],anchors)
  assert.deepEqual(s.rows,{[id]:[row]})
  assert.equal(buildingLayer(buildings[row]),s.layer)
  assert.deepEqual([s.layer,s.floors,s.height,s.source,s.outline.length],['other',2,8.6,'estimate',7])
  assert.match(sitePlace(s).alias,/1323-1 서초대로70길 6/)
  const [l,n,r,b]=s.upper
  assert(Math.abs((r-l)*(b-n)-189.79)<.001)
  for(const x of [l,r])for(const z of [n,b])assert(inside([x,z],s.outline))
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

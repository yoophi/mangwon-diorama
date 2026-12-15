import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {elevation} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,models,row] of [['x5z4',sites,1340],['gangnam',gangnamLandmarks,574]]){
 test(id+' 래미안 리더스원 상가의 대장 높이와 원본 행, 레이어, 기초를 유지한다',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings
  assert.deepEqual(buildings[row],original[row])
  assert.deepEqual(buildings[row].slice(1,5),[0,'',null,''])
  const owners=models.filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['leaders-one'])
  const s=grounded(owners[0],anchors)
  assert.deepEqual(s.rows,{[id]:[row]})
  assert(replacements(id,buildings).has(buildings[row]))
  assert.equal(buildingLayer(buildings[row]),s.layer)
  assert.deepEqual([s.layer,s.floors,s.height,s.source,s.outline.length],['other',5,29.45,'register',6])
  assert.match(sitePlace(s).alias,/서초동 1755-1 사임당로 158/)
  if(id==='x5z4'){
   const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x5z4-walk.bin')))
   assert.deepEqual(walk[row],original[row][0])
   for(const i of [709,1350,2720])assert.deepEqual(buildings[i][0],original[i][0])
  }
  for(const [x,z] of original[row][0]){
   const y=elevation(terrain,x,z)
   assert(s.ground-s.depth<y&&y<s.ground+2)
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

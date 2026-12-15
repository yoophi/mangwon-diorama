import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {elevation} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,models,row,north] of [['x5z3',sites,1886,2693],['gangnam',gangnamLandmarks,3980,1406]]){
 test(id+' 코오롱스포렉스 신관 한 동만 교체하고 북쪽 동의 높이는 유지한다',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings
  const skip=replacements(id,buildings)
  for(const i of [row,north])assert.deepEqual(buildings[i],original[i])
  assert(skip.has(buildings[row]))
  assert(!skip.has(buildings[north]))
  assert.equal(buildings[north][3],19.2)
  assert.equal(buildings[row][3],null)
  const owners=models.filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['sporex-seocho'])
  const s=grounded(owners[0],anchors)
  assert.equal(s.layer,'other')
  assert.equal(buildingLayer(buildings[row]),s.layer)
  assert.match(sitePlace(s).alias,/서초동 1324-14.*서초대로70길 32/)
  assert.deepEqual([s.floors,s.height,s.source,s.outline.length],[5,31,'estimate',29])
  for(const [x,z] of original[row][0]){
   const y=elevation(terrain,x,z)
   assert(s.ground-s.depth<y&&y<s.ground+2)
  }
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
   assert(Math.abs(bounds.max.y-s.ground-s.height)<.001,level+' roof')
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

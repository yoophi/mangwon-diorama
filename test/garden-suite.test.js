import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {elevation} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,models,row] of [['x5z3',sites,726],['gangnam',gangnamLandmarks,717]]){
 test(id+' 삼성서초가든스위트 한 행에 주거동 두 동과 원형 중앙동을 함께 배치한다',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings[row]
  assert.deepEqual(buildings[row],original)
  assert.equal(original[1],4)
  assert.equal(buildingLayer(original),'homes')
  assert(replacements(id,buildings).has(buildings[row]))
  const owners=models.filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['garden-suite'])
  const s=grounded(owners[0],anchors)
  assert.match(sitePlace(s).alias,/서초삼성가든스위트.*서운로 122/)
  assert.equal(s.layer,'homes')
  assert.deepEqual([s.wings.length,s.floors,s.height,s.rotunda.floors,s.rotunda.height],[2,23,84.6,4,20.4])
  for(const [x,z] of original[0]){
   const y=elevation(terrain,x,z)
   assert(s.ground-s.depth<y&&y<s.ground+5.4)
  }
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
   assert(Math.abs(bounds.max.y-s.ground-84.6)<.001)
   assert(Math.abs(bounds.min.y-s.ground+s.depth)<.001)
   const p=group.children[0].geometry.attributes.position
   const tops=new Set()
   for(let i=0;i<p.count;i++){
    if(Math.abs(p.getY(i)-84.6)<.001)tops.add(Math.sign(p.getZ(i)))
    if(Math.abs(p.getY(i)-20.4)<.001)tops.add(0)
   }
   assert.deepEqual(tops,new Set([-1,0,1]))
   if(level>1){
    lightLandmark(group,1)
    assert(group.userData.lamp.emissiveIntensity>0)
    lightLandmark(group,0)
    assert.equal(group.userData.lamp.emissiveIntensity,0)
   }
  }
 })
}

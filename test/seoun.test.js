import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {elevation,inside} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,lightLandmark} from '../src/landmarks.js'
import {schoolMatches} from '../src/school-search.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,models,row] of [['x5z3',sites,1080],['gangnam',gangnamLandmarks,714]]){
 test(id+' 서운중학교 본관의 원본 행과 교사 전용 모형, 기초, 층수 및 높이',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings[row]
  assert.deepEqual(buildings[row],original)
  assert.equal(buildingLayer(original),'other')
  const skip=replacements(id,buildings)
  assert(skip.has(buildings[row]))
  const owners=models.filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['seoun-main'])
  const s=grounded(owners[0],anchors)
  assert.equal(s.layer,'other')
  assert.deepEqual([s.floors,s.height,s.outline.length],[4,14.85,34])
  assert(s.deck.every(p=>inside(p,s.outline)))
  assert.deepEqual(schoolMatches('서초구 서운중학교').map(q=>q.id),[s.schoolId])
  if(id==='x5z3'){
   assert.equal(buildings[690][6].school,1)
   for(const i of [289,313,690,1518])assert(!skip.has(buildings[i]))
  }
  for(const [x,z] of original[0]){
   const y=elevation(terrain,x,z)
   assert(s.ground-s.depth<y&&y<s.ground+s.rise+.1)
  }
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
   assert(Math.abs(bounds.max.y-s.ground-14.85)<.001)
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

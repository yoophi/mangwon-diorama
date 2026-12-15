import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {elevation} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,row] of [['x5z3',2367],['x5z4',2047],['gangnam',572]]){
 test(id+' 대한무지개종합상가의 원본 행과 기초, 지붕 높이를 유지한다',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings
  assert.deepEqual(buildings[row],original[row])
  assert.deepEqual(buildings[row].slice(1,5),[0,'',null,''])
  const skip=replacements(id,buildings)
  assert(skip.has(buildings[row]))
  if(id==='x5z4')assert(!skip.has(buildings[2376]))
  const owners=(id==='gangnam'?gangnamLandmarks:sites).filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['rainbow-seocho'])
  const s=grounded(owners[0],anchors)
  assert.equal(buildingLayer(buildings[row]),s.layer)
  assert.deepEqual([s.layer,s.floors,s.height,s.source],['other',6,24,'estimate'])
  assert.match(sitePlace(s).alias,/무지개쇼핑센터.*사임당로 151/)
  if(id!=='gangnam'){
   assert.deepEqual(s.rows,{x5z3:[2367],x5z4:[2047]})
   const board=makeLandmark({...s,apron:s.aprons[id]},3)
   const bounds=new Box3().setFromObject(board)
   assert(Math.abs(bounds.min.y+30)<.001)
   assert(Math.abs(bounds.max.y-s.ground-s.height)<.001)
   const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'-walk.bin')))
   assert.deepEqual(walk[row],original[row][0])
  }
  for(const [x,z] of original[row][0]){
   const y=elevation(terrain,x,z)
   assert(s.ground-s.depth<y&&y<s.ground+1)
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

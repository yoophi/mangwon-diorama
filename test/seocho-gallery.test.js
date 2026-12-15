import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {elevation,inside} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,models,rows,neighbor,ox,oz] of [
 ['x5z3',sites,[681,2322,1489],2700,10000,6000],
 ['gangnam',gangnamLandmarks,[156,1393,3646],1394,0,0]
]){
 test(id+' 서초대로 392 앞마당과 전시관은 같은 모형으로 표시하고 인접 건물은 보존한다',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings
  const skip=replacements(id,buildings)
  for(const i of [...rows,neighbor]){
   assert.deepEqual(buildings[i],original[i])
   assert.equal(skip.has(buildings[i]),i!==neighbor)
   if(i!==neighbor){
    assert.deepEqual(models.filter(s=>s.rows[id]?.includes(i)).map(s=>s.id),['seocho-gallery'])
    assert.equal(buildingLayer(buildings[i]),'other')
   }
  }
  const s=grounded(models.find(s=>s.id==='seocho-gallery'),anchors)
  assert.deepEqual(s.rows,{[id]:rows})
  assert.deepEqual([s.layer,s.floors,s.height,s.source,s.outline.length,s.gallery.length],['other',0,23,'estimate',8,10])
  assert.match(sitePlace(s).alias,/서초동 1322-4/)
  const a=s.angle*Math.PI/180
  function tilePoint([x,z]){
   return [s.x-ox+x*Math.cos(a)-z*Math.sin(a),s.z-oz+x*Math.sin(a)+z*Math.cos(a)]
  }
  const hall=s.gallery.map(tilePoint)
  for(const i of rows.slice(1))for(const p of buildings[i][0])assert(inside(p,hall))
  for(const [x,z] of [...s.outline,...s.gallery]){
   const [u,v]=tilePoint([x,z]),y=elevation(terrain,u,v)
   assert(y>s.ground-s.depth)
   if(z<9){
    assert(y<s.ground+s.slope*(14-z))
    assert(buildings[rows[0]][0].some(([l,r])=>Math.hypot(l-u,r-v)<.1))
   }else assert(y<s.ground+5.8)
  }
  if(id==='x5z3'){
   const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x5z3-walk.bin')))
   assert.equal(walk.length,original.length)
   assert.deepEqual(walk[neighbor],original[neighbor][0])
   assert(!inside([648.74,501.33],walk[681]))
   assert(inside([660,540],walk[681]))
   hall.forEach(([x,z],i)=>assert(Math.hypot(x-walk[681][i][0],z-walk[681][i][1])<.01))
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

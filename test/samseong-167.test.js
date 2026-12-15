import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {elevation,inside} from '../src/geography.js'
import {sites,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

test('삼성동 167 공사장 한 구획만 교체하고 다른 행과 걷기 윤곽을 보존한다',()=>{
 const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/x7z2.json'))
 const original=JSON.parse(readFileSync('public/tiles/x7z2.json')).buildings
 const skip=replacements('x7z2',buildings)
 for(const i of [1133,191,773,1349]){
  assert.deepEqual(buildings[i],original[i])
  assert.equal(skip.has(buildings[i]),i===1133)
 }
 const owners=sites.filter(s=>s.rows.x7z2?.includes(1133))
 assert.deepEqual(owners.map(s=>s.id),['samseong-167'])
 const s=grounded(owners[0],anchors)
 assert.deepEqual(s.rows,{x7z2:[1133]})
 assert.equal(buildingLayer(buildings[1133]),s.layer)
 assert.deepEqual(buildings[1133].slice(1,5),[0,'',null,''])
 assert.deepEqual([s.layer,s.floors,s.height,s.source,s.outline.length],['other',0,6.9,'estimate',4])
 assert.match(sitePlace(s).alias,/삼성동 167 현대자동차 GBC/)
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x7z2-walk.bin')))
 assert.deepEqual(walk[1133],original[1133][0])
 const a=s.angle*Math.PI/180
 function local(x,z){
  return [s.x-14000+x*Math.cos(a)-z*Math.sin(a),s.z-4000+x*Math.sin(a)+z*Math.cos(a)]
 }
 for(const [x,z] of s.outline){
  const [u,v]=local(x,z)
  assert(original[1133][0].some(([l,r])=>Math.hypot(l-u,r-v)<.04))
 }
 for(const x of [9.24,37.76])for(const z of [-10.88,-2.72,-1.58,6.58])assert(inside([x,z],s.outline))
 for(const f of s.facets){
  assert.equal(f.length,4)
  for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
   const [x,y,z]=[0,1,2].map(k=>(f[0][k]*(10-i)*(10-j)+f[1][k]*i*(10-j)+f[2][k]*i*j+f[3][k]*(10-i)*j)/100)
   const g=elevation(terrain,...local(x,z))
   assert(g>s.ground-s.depth&&g<s.ground+y)
  }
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

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,lightLandmark,sitePlace} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

function ground(grid,x,z){
 const u=(x+1000)*.064,v=(z+1000)*.064,i=Math.floor(u),j=Math.floor(v)
 const row=k=>grid[k][i]*(1-u+i)+grid[k][i+1]*(u-i)
 return row(j)*(1-v+j)+row(j+1)*(v-j)
}
for(const [id,idx,models,x,z] of [['x6z3',60,sites,12000,6000],['gangnam',2947,gangnamLandmarks,0,0]]){
 test('국기원 '+id+' 원본 행과 상업 레이어, 외곽선과 네 단계의 기초·지붕·조명',()=>{
  const source=JSON.parse(readFileSync('public/tiles/'+id+'.json'))
  const tile=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const b=source.buildings[idx]
  assert.deepEqual(b,tile.buildings[idx])
  assert.deepEqual(b.slice(1,5),[3,'철근콘크리트구조',null,'제1종근린생활시설'])
  assert.ok(replacements(id,source.buildings).has(b))
  const owners=models.filter(s=>s.rows[id]?.includes(idx))
  assert.deepEqual(owners.map(s=>s.id),['kukkiwon'])
  const s=grounded(owners[0],tile.anchors)
  assert.equal(s.layer,'business')
  assert.equal(buildingLayer(b),s.layer)
  assert.equal(s.floors,3)
  assert.equal(s.height,17.5)
  assert.equal(models.filter(q=>sitePlace(q).name==='국기원').length,1)
  assert.ok(sitePlace(s).alias.includes('태권도장'))
  const a=s.angle*Math.PI/180,c=Math.cos(a),t=Math.sin(a)
  assert.equal(s.outline.length,b[0].length)
  for(const [u,v] of b[0]){
   assert.ok(s.outline.some(([r,h])=>Math.hypot(s.x+r*c-h*t-x-u,s.z+r*t+h*c-z-v)<.08))
   const y=ground(tile.terrain,u,v)
   assert.ok(s.ground-s.depth<y&&y<s.ground+2)
  }
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level)
   const bounds=new Box3().setFromObject(group)
   assert.ok(Math.abs(bounds.max.y-s.ground-s.height)<.001)
   assert.ok(Math.abs(bounds.min.y-s.ground+s.depth)<.001)
   assert.equal(group.children.length,2)
   assert.ok(group.children.every(m=>m.castShadow&&m.receiveShadow))
   lightLandmark(group,1)
   assert.ok(group.userData.lamp.emissiveIntensity>0)
   lightLandmark(group,0)
   assert.equal(group.userData.lamp.emissiveIntensity,0)
  }
 })
}

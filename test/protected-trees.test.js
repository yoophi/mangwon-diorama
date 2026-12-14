import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import trees from '../src/protected-data.json' with {type:'json'}
import {at} from '../src/metro-grid.js'
import {localPosition,inside,elevation,mangwonAreas} from '../src/geography.js'
import {profile} from '../src/protected-species.js'

test('보호수 대장 개체와 자연유산을 구별하고 해지·미지정 개체를 제외한다',()=>{
 assert.equal(trees.length,204)
 assert.equal(new Set(trees.map(t=>t.code)).size,204)
 assert.equal(new Set(trees.map(t=>t.district)).size,24)
 assert.equal(new Set(trees.map(t=>t.species)).size,16)
 assert.equal(trees.filter(t=>t.code.startsWith('서')).length,203)
 assert.equal(trees.find(t=>t.code==='자연유산33').age,600)
 assert.equal(trees.filter(t=>t.code.startsWith('서25-3')).length,2)
 assert.ok(!trees.some(t=>['서2-13','서22-21','서23-4'].includes(t.code)))
 for(const t of trees){
  const {width,colors}=profile(t)
  assert.ok(t.age>0&&t.height>0&&t.girth>=.9&&t.girth<10&&width>0&&colors.length>=3,t.code)
  if(t.crown)assert.equal(width,t.crown)
  const [x,z]=localPosition(...(t.anchor||[t.lat,t.lng]))
  assert.ok(Math.abs(Math.hypot(x-t.x,z-t.z)-t.move)<.08&&t.move<=75,t.code)
  assert.ok(trees.every(p=>p===t||Math.hypot(t.x-p.x,t.z-p.z)>=6),t.code)
 }
})

test('모든 보호수 줄기가 건물·수면·차도 밖에 있으며 해당 지형 높이에 놓인다',()=>{
 const tiles=Object.groupBy(trees,t=>at(t.x,t.z).id)
 for(const [id,rows] of Object.entries(tiles)){
  const d=JSON.parse(readFileSync(id==='c'?'public/map.json':'public/tiles/'+id+'.json'))
  const water=(id==='c'?mangwonAreas(d):d.areas).filter(([,k])=>k==='water'||k==='swimming_pool')
  for(const t of rows){
   const q=at(t.x,t.z),x=t.x-q.x,z=t.z-q.z
   assert.ok(Math.abs(elevation(d.terrain,x,z)-t.y)<.051,t.code)
   assert.ok(!water.some(([p])=>inside([x,z],p)),t.code)
   assert.ok(!d.buildings.some(([p])=>inside([x,z],p)),t.code)
   for(const [line,w] of d.roads)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,e]=line[i],u=c-a,v=e-b
    const k=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
    assert.ok(Math.hypot(a+k*u-x,b+k*v-z)>w/2+t.girth/(2*Math.PI),t.code)
   }
  }
 }
})

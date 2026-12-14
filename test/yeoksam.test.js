import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {elevation} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

for(const [id,models,x,z,i,j] of [['x6z3',sites,12000,6000,2808,2069],['gangnam',gangnamLandmarks,0,0,2945,3373]]){
 test(id+' 과학기술회관과 도서관의 원본 행, 레이어, 네 단계 높이와 기초',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const source=JSON.parse(readFileSync('public/tiles/'+id+'.json'))
  const skip=replacements(id,buildings)
  for(const [row,name,key,layer,floors,height] of [
   [i,'한국과학기술회관','science-centre','other',13,57.04],
   [j,'국립어린이청소년도서관','youth-library','business',4,20.9]
  ]){
   const b=buildings[row]
   assert.deepEqual(b,source.buildings[row])
   assert(skip.has(b))
   const owners=models.filter(m=>m.rows[id]?.includes(row))
   assert.deepEqual(owners.map(m=>m.id),[key])
   const s=grounded(owners[0],anchors)
   assert.equal(sitePlace(s).name,name)
   assert.equal(s.layer,layer)
   assert.equal(buildingLayer(b),layer)
   assert.equal(s.floors,floors)
   assert.equal(s.height,height)
   const a=s.angle*Math.PI/180,c=Math.cos(a),t=Math.sin(a)
   for(const [u,v] of b[0]){
    const h=elevation(terrain,u,v)
    assert(s.ground-s.depth<h&&h<s.ground+4)
    assert(s.outline.some(([i,j],k)=>{
     const [r,q]=s.outline[(k+1)%s.outline.length]
     const X=u+x-s.x,Z=v+z-s.z,dx=X*c+Z*t-i,dz=Z*c-X*t-j
     const f=Math.max(0,Math.min(1,(dx*(r-i)+dz*(q-j))/((r-i)**2+(q-j)**2)))
     return Math.hypot(dx-f*(r-i),dz-f*(q-j))<.76
    }))
   }
   for(const level of [1,1.5,2,3]){
    const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
    assert.ok(Math.abs(bounds.max.y-s.ground-height)<.001)
    assert.ok(Math.abs(bounds.min.y-s.ground+s.depth)<.001)
    if(row===i)assert(group.children.some(m=>m.geometry.attributes.position.array.some((v,k)=>k%3===1&&Math.abs(v-52.87)<.001)))
   }
  }
  if(id==='x6z3')for(const row of [3545,4824])assert(!skip.has(buildings[row]))
 })
}

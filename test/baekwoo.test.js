import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {buildingSeams} from '../scripts/building-seams.js'
import {elevation,inside} from '../src/geography.js'
import {sites,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'

const data=id=>JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
const chunk=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'.bin')))
const site=sites.find(s=>s.id==='baekwoo')
test('백우빌딩은 두 행과 보행 윤곽을 보존하고 서울 전역에서 한 동으로 나타난다',()=>{
 assert.deepEqual(site.rows,{x7z2:[596],x6z2:[2673]})
 assert.deepEqual([site.layer,site.floors,site.height,site.source],['business',5,16.4,'estimate'])
 assert.match(sitePlace(site).alias,/삼성동 116 봉은사로 466/)
 for(const [t,[id]] of Object.entries(site.rows)){
  const d=data(t),row=d.buildings[id]
  assert.equal(grounded(site,d.anchors).ground,site.ground)
  assert.deepEqual(row,JSON.parse(readFileSync('public/tiles/'+t+'.json')).buildings[id])
  assert.equal(buildingLayer(row),site.layer)
  assert.equal(sites.filter(s=>s.rows[t]?.includes(id)).length,1)
  assert(replacements(t,d.buildings).has(row))
  assert(!d.joins[id])
  if(t==='x7z2')assert(inside([-992.69,791.79],row[0]))
  assert.deepEqual(chunk(t+'-walk')[id],row[0])
  assert(!chunk(t).some(b=>b[5]===id))
  for(let i=0;i<4;i++)assert(!chunk(t+'-m'+i).some(p=>p.houses.some(h=>h[0]===id)))
  for(let i=0;i<16;i++)assert(!chunk(t+'-'+i).buildingRows?.includes(id))
  for(const [x,z] of row[0]){
   const h=elevation(d.terrain,x,z)
   assert(site.ground-site.depth<h&&h<site.ground+2)
  }
 }
 for(const level of [1,1.5,2,3]){
  const g=makeLandmark(site,level),b=new Box3().setFromObject(g)
  assert(Math.abs(b.max.y-site.ground-site.height)<.001)
  assert(Math.abs(b.min.y-site.ground+site.depth)<.001)
  assert(b.min.x<13000&&b.max.x>13000)
  if(level===1)continue
  lightLandmark(g,1);assert(g.userData.lamp.emissiveIntensity>0)
  lightLandmark(g,0);assert.equal(g.userData.lamp.emissiveIntensity,0)
 }
})

test('봉은사로72길 이웃 건물은 양쪽 마감과 지붕선이 같고 중거리까지 원래 모서리를 쓴다',()=>{
 const west=data('x6z2'),east=data('x7z2')
 for(const [i,j] of [[1981,419],[3471,787],[675,0],[1345,204],[4163,963],[4176,969],[4921,1156]]){
  const a=west.joins[i],b=east.joins[j]
  assert.notEqual(a.primary,b.primary)
  for(const k of ['y','angle','finish'])assert.equal(a[k],b[k])
  for(const [t,d,id,part,m] of [['x6z2',west,i,15,3],['x7z2',east,j,12,2]]){
   const detail=chunk(t+'-'+part),mid=chunk(t+'-m'+m).find(p=>p.i===part)
   const n=mid.houses.findIndex(h=>h[0]===id)
   assert.deepEqual(mid.houses[n][8],d.joins[id].outline??d.buildings[id][0])
   assert.equal(mid.finishes[n],a.finish)
   assert.deepEqual(detail.joins[id],d.joins[id])
   if(!d.joins[id].primary)assert(!chunk(t).some(h=>h[5]===id))
  }
 }
})

test('다른 용도, 어긋난 절단선, 이미 전용 모형이 있는 건물은 연결하지 않는다',()=>{
 for(const kind of ['use','offset','custom']){
  const seams=buildingSeams()
  seams.collect({id:'a',x:0,z:0},[[[[990,0],[1000,0],[1000,8]],3,'',null,'업무시설']],new Set())
  seams.collect({id:'b',x:2000,z:0},[[[[-1000,0],[-990,0],[-1000,kind==='offset'?8.01:8]],3,'',null,kind==='use'?'공동주택':'업무시설']],new Set(kind==='custom'?[0]:[]))
  assert.equal(seams.resolve(()=>20).size,0)
 }
})

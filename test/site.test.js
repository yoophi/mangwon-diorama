import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {parks} from '../src/parks.js'
const read=name=>JSON.parse(readFileSync('dist/'+name+'.json'))
const map=read('map')
test('지형 격자와 표고차',()=>{
 assert.equal(map.terrain.length,129)
 for(const row of map.terrain)assert.ok(row.length===129 && row.every(Number.isFinite))
 assert.ok(Math.max(...map.terrain.flat())-Math.min(...map.terrain.flat())>60)
})
test('좌표 범위와 주소별 건물 연결',()=>{
 const shops=read('places'),trees=read('trees')
 assert.equal(shops.length,14);assert.equal(parks.length,4)
 for(const {x,z,source} of [...shops,...parks]){
  assert.ok(Math.abs(x)<1000&&Math.abs(z)<1000)
  assert.equal(new URL(source).protocol,'https:')
 }
 for(const {x,z,index} of shops){
  const [p]=map.buildings[index]
  assert.ok(p.some(([u,v])=>Math.hypot(u-x,v-z)<20))
 }
 assert.equal(trees.length,2405)
 assert.ok(trees.every(([x,z,s])=>Math.abs(x)<1000&&Math.abs(z)<1000&&s!=='공분'))
})
test('브라우저 번들과 계절별 대체 화면',()=>{
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)assert.ok(statSync('dist/shots/'+i+'-'+j+'.webp').size>10000)
 for(const file of ['ground.webp','viewer.js','mangwon.html'])assert.ok(statSync('dist/'+file).size>10000)
 assert.match(readFileSync('dist/mangwon.html','utf8'),/src="viewer\.js(?:\?v=[\w.-]+)?"/)
})
test('용지의 색상과 분류가 범례와 일치한다',()=>{
 const {classes,polygons,lots}=read('land')
 assert.equal(classes.length,10)
 assert.equal(polygons.length,112)
 assert.equal(Object.keys(lots).length,5016)
 const parcels=read('parcels')
 for(const [i,c] of Object.entries(lots)){
  assert.equal(parcels[i][0],'대')
  assert.ok([0,1,9].includes(c))
 }
 assert.equal(new Set(classes.map(([,color])=>color)).size,10)
 for(const [i,points] of polygons){
  assert.ok(classes[i] && points.length>=3)
  assert.ok(points.every(([x,z])=>Math.abs(x)<=1000 && Math.abs(z)<=1000))
 }
})
test('시작 페이지와 기존 metro 주소가 서울 전체 지도를 직접 연다',()=>{
 const home=readFileSync('dist/index.html','utf8')
 assert.equal(home,readFileSync('dist/metro.html','utf8'))
 assert.match(home,/src="metro\.js(?:\?v=[\w.-]+)?"/)
 assert.doesNotMatch(home,/src="viewer\.js/)
 assert.match(readFileSync('dist/atlas.js','utf8'),/mangwon\.html/)
})

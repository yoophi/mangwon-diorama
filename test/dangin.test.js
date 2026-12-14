import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {danginSites,danginOpen} from '../src/dangin-sites.js'
import {replacements} from '../src/landmark-sites.js'
import {sitePlace} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'
import {inside} from '../src/geography.js'
import area from '../scripts/dangin-ground.json' with {type:'json'}

const chunk=key=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/se-'+key+'.bin')))
const raw=JSON.parse(readFileSync('public/tiles/se.json'))
const tile=JSON.parse(readFileSync('dist/tiles/se.json'))
const cells=Array.from({length:16},(_,i)=>chunk(i))

test('당인리 지상동은 원본 행과 레이어를 유지하고 통합사무동과 굴뚝은 독립 배치한다',()=>{
 const rows=danginSites.flatMap(s=>s.rows.se||[])
 assert.equal(new Set(rows.concat([...danginOpen])).size,23)
 const replaced=replacements('se',raw.buildings)
 for(const i of rows.concat([...danginOpen])){
  assert(replaced.has(raw.buildings[i]))
  assert.deepEqual(tile.buildings[i],raw.buildings[i])
  assert(!cells.some(c=>c.buildingRows?.includes(i)))
 }
 for(const s of danginSites){
  for(const i of s.rows.se||[])assert.equal(s.layer,buildingLayer(raw.buildings[i]))
 }
 const byType=type=>danginSites.find(s=>s.profile===type)
 assert.deepEqual(byType('west').rows.se,[170])
 assert.deepEqual(byType('east').rows.se,[157])
 assert.equal(byType('sports').height,26.5)
 assert.equal(byType('office').height,68)
 assert.match(sitePlace(byType('office')).alias,/당인리발전소/)
 assert.deepEqual([byType('chimney').height,byType('flue').height],[61,75])
})

test('마포새빛문화숲 잔디광장은 걸어서 통과하고 새 건물의 기초는 피한다',()=>{
 const walk=chunk('walk')
 assert(inside([-672,-787],raw.buildings[160][0]))
 assert(!walk.some(r=>inside([-672,-787],r)))
 for(const i of danginOpen)assert(!walk.some(r=>JSON.stringify(r)===JSON.stringify(raw.buildings[i][0])))
 for(const r of area.walk)assert(walk.some(p=>JSON.stringify(p)===JSON.stringify(r)))
 const trees=cells.flatMap(c=>c.trees)
 assert.equal(area.trees.length,69)
 for(const [i,p] of area.trees.entries()){
  assert.equal(trees.filter(q=>p[0]===q[0]&&p[1]===q[1]).length,1)
  assert(!walk.some(r=>inside(p,r)))
  assert(area.trees.slice(0,i).every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=7))
 }
})

test('발전소와 공원의 색 면이 500m 경계 양쪽 중간·상세 지도에 전달된다',()=>{
 const middle=[0,1,2,3].flatMap(i=>chunk('m'+i))
 for(const cell of middle)assert.deepEqual(cell.siteCover,cells[cell.i].siteCover)
 const surfaces=new Set(cells.flatMap(c=>c.siteCover||[]).map(p=>JSON.stringify(p)))
 assert.equal(area.cover.length,76)
 for(const p of area.cover)assert(surfaces.has(JSON.stringify(p)))
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {localSites} from '../src/neighbourhood-sites.js'
import {sites,grounded} from '../src/landmark-sites.js'
import {buildingLayer} from '../src/model-layers.js'
import {elevation} from '../src/geography.js'
import {sitePlace} from '../src/landmarks.js'

test('선유도와 망원동의 원본 행과 지도 레이어, 기초 높이',()=>{
 assert.deepEqual(localSites.map(s=>[s.rows[s.tile][0],s.height]),[
  [1461,6.89],[2693,26.8],[2694,9.9],[1432,12.6],[1694,13.2],[2953,14.5],
  [815,14.9],[2762,18.2],[1430,17.3],[3708,13.1],
  [1512,27.7],[2946,6.9],[813,10],[5401,42.8],
  [4059,3.8],[1431,3.2],[2761,2.9],[1868,6.4]])
 for(const tile of ['s','c']){
  const path=tile==='s'?'tiles/s.json':'map.json'
  const d=JSON.parse(readFileSync('dist/'+path)),raw=JSON.parse(readFileSync('public/'+path))
  for(const m of localSites.filter(s=>s.tile===tile)){
   const s=grounded(m,d.anchors),i=s.rows[tile][0],row=d.buildings[i]
   assert.deepEqual(row,raw.buildings[i])
   assert.equal(buildingLayer(row),s.layer)
   assert.deepEqual(sites.filter(v=>v.rows[tile]?.includes(i)).map(v=>v.id),[s.id])
   assert(sitePlace(s).alias.includes(s.address))
   for(const [x,z] of row[0]){
    const h=elevation(d.terrain,x,z)
    assert(h>s.ground-s.depth&&h<s.ground+s.height)
   }
  }
 }
})

test('망원동 네 곳의 검색 이름과 원본 용도, 높이의 근거를 보존한다',()=>{
 const find=i=>localSites.find(s=>s.rows.c?.includes(i))
 const dorm=find(1512),row=find(2946),villa=find(813),block=find(5401)
 assert.equal(dorm.layer,'business')
 assert.match(sitePlace(dorm).alias,/롯데장학재단기숙사/)
 assert.match(sitePlace(villa).alias,/비동/)
 assert.match(sitePlace(row).name,/무지개그린빌라/)
 assert.deepEqual([dorm,row,villa,block].map(s=>s.source),['register','estimate','estimate','register'])
 assert.deepEqual(block.towers.map(t=>[t.floors,t.height]),[[10,32.6],[13,42.8],[13,42.8]])
 assert.equal(find(4453),undefined)
})

test('동교로1길 네 동의 추정 모형에 대장 층수를 부여하지 않고 걷기 윤곽을 유지한다',()=>{
 const outlines=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 const original=JSON.parse(readFileSync('public/map.json')).buildings
 for(const [i,n,profile] of [[4059,19,'panelShed'],[1431,17,'panelYard'],[2761,21,'containerRow'],[1868,33,'greenBank']]){
  const s=localSites.find(v=>v.rows.c?.includes(i))
  assert.deepEqual([s.layer,s.source,s.floors,s.profile],['other','estimate',0,profile])
  assert.ok(sitePlace(s).alias.includes('동교로1길 '+n))
  assert.deepEqual(outlines[i],original[i][0])
  const a=s.angle*Math.PI/180,c=Math.cos(a),r=Math.sin(a)
  for(const [x,z] of original[i][0]){
   assert.ok(s.outline.some(([u,v])=>Math.hypot(s.x+u*c-v*r-x,s.z+u*r+v*c-z)<.05))
  }
 }
})

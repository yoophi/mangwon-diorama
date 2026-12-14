import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {localSites} from '../src/neighbourhood-sites.js'
import {sites,grounded} from '../src/landmark-sites.js'
import {buildingLayer} from '../src/model-layers.js'
import {elevation} from '../src/geography.js'
import {sitePlace} from '../src/landmarks.js'

test('선유도와 망원동의 열 개 원본 행과 지도 레이어, 기초 높이',()=>{
 assert.deepEqual(localSites.map(s=>[s.rows[s.tile][0],s.height]),[
  [1461,6.89],[2693,26.8],[2694,9.9],[1432,12.6],[1694,13.2],[2953,14.5],
  [815,14.9],[2762,18.2],[1430,17.3],[3708,13.1]])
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

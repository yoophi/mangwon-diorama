import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {regions} from '../src/regions.js'
import {at} from '../src/metro-grid.js'
import {inside} from '../src/geography.js'
import {vectorPaths} from '../src/ngii-water.js'

test('하천은 섬의 내곽선을 유지하며 세류와 보충 중심선의 양 끝을 닫지 않는다',()=>{
 const shell=[[0,0],[4,0],[4,4],[0,4]],hole=[[1,1],[1,2],[2,1]]
 const d=vectorPaths([[[shell,hole]],[],[[[0,1],[0,3]]],[[[0,3],[0,4]]]])
 assert.deepEqual(d,['M0,0L4,0L4,4L0,4ZM1,1L1,2L2,1Z','','M0,1L0,3','M0,3L0,4'])
 assert.throws(()=>vectorPaths([[],[],[],[[[0,4]]]]),/하천/)
})

const root='dist/hydro/'
test('서울 전역 벡터에 유효한 하천 면과 선이 있으며 호수는 별도로 유지한다',
 {skip:!existsSync(root+'report.json')},()=>{
 const report=JSON.parse(readFileSync(root+'report.json'))
 const data=JSON.parse(gunzipSync(readFileSync(root+'vectors.bin')))
 assert.equal(data.version,1)
 assert.match(data.source,/국토지리정보원.*CC BY/)
 assert.ok(existsSync(root+'land.webp'))
 for(const key of ['N3A_E0032111','N3L_E0020000']){
  const source=report[key]
  assert.equal(source.epsg,5179)
  assert.equal(source.grid.duplicateIds+source.grid.duplicateShapes,0)
  assert.ok(source.seoul.count>0&&source.grid.count>=source.seoul.count)
 }
 let polygons=0,lines=0
 for(const q of regions){
  const groups=data.tiles[q.id]
  assert.ok(groups&&groups.length===4)
  const check=([x,z])=>Number.isFinite(x+z)&&Math.max(Math.abs(x-q.x),Math.abs(z-q.z))<=1000.01
  for(const p of [...groups[0],...groups[1]]){
   polygons++
   assert.ok(p.length&&p.every(r=>r.length>=3&&r.every(check)))
  }
  for(const p of [...groups[2],...groups[3]]){
   lines++
   assert.ok(p.every(check)&&p.some(([x,z])=>x!==p[0][0]||z!==p[0][1]))
  }
 }
 assert.deepEqual(report.geometry,{polygons,lines,duplicateM:0,overlapM:0,duplicateM2:0})
 const has=(x,z,type)=>data.tiles[at(x,z).id][type].some(([p,...holes])=>
  inside([x,z],p)&&!holes.some(h=>inside([x,z],h)))
 for(const [x,z] of [[-655,640],[15213,5941],[12951,-771],[7500,-1435],[14412,-7980]]){
  assert.ok(has(x,z,0)&&!has(x,z,1),'river '+x+','+z)
 }
 for(const [x,z] of [[17833,4845],[17700,4995],[17700,5005],[15229,1724]]){
  assert.ok(!has(x,z,0)&&has(x,z,1),'lake '+x+','+z)
 }
 assert.equal(has(2800,3750,0),false)
})

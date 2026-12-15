import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {at,left,north} from '../src/metro-grid.js'
import {roadCandidates,nearbyTiles,findRoads,roadPrompt} from '../src/road-prompt.js'
import ids from '../scripts/road-ids.json' with {type:'json'}

const point={x:10850,z:6010,y:29.83}
const tile=at(point.x,point.z)
const pose='#v=10850,29,6010,-0.34,1.57,150'
const target={point,pose,lod:3,surface:'지형',context:'여름 · 14:30'}

test('crossing selection reads the clicked district only and offers the carriageway before the footway',async t=>{
 const requests=[]
 t.mock.method(globalThis,'fetch',async url=>{
  requests.push(url)
  return new Response(readFileSync('dist/'+url.split('?')[0]))
 })
 const {candidates,incomplete}=await findRoads(point,.2,new AbortController().signal)
 assert.equal(incomplete,false)
 assert.equal(requests.length,1)
 const [road]=candidates
 assert.equal(road.label,'강남대로')
 assert.equal(road.tile,tile.id)
 assert.ok(candidates.some(r=>r.details.includes('footway')))
 const d=JSON.parse(readFileSync('dist/tiles/x5z3.json'))
 assert.equal(d.roads[road.i][2],road.label)
 assert.equal(ids[tile.id][road.i],road.osm)
 const report=roadPrompt({...target,road},'급경사·지면 높이','  차도가 떠요. ')
 for(const s of [pose,'LOD 3','public/tiles/x5z3.json','roads['+road.i+']','급경사','차도가 떠요.','10850.00','6010.00','OSM way '+road.osm])assert.ok(report.includes(s),s)
 assert.doesNotMatch(report,/buildings\[|undefined/)
})

test('near a seam retain the clicked district and the correct adjacent road row separately',()=>{
 const p={x:1001,z:0,y:0}
 assert.deepEqual(nearbyTiles(p).map(q=>q.id),['e','c'])
 assert.equal(nearbyTiles({x:999,z:999}).length,4)
 assert.equal(nearbyTiles({x:left,z:north}).length,1)
 assert.deepEqual(nearbyTiles({x:left-1,z:north}),[])
 const [road]=roadCandidates(at(0,0),[[[[980,0],[980,0],[1000,0]],8,'',true,'primary_link',0,[2,2,'1220003800']]],p,2)
 assert.equal(road.j,2)
 assert.equal(road.x,1000)
 assert.equal(road.distance,1)
 const report=roadPrompt({...target,point:p,road,surface:'평면 도로'},'도로 연결·끊김','')
 for(const s of ['구역 e','public/map.json','roads[0]','[1] → [2]','연결로','일방통행','2차로','1220003800','평면 도로'])assert.ok(report.includes(s))
 assert.doesNotMatch(report,/OSM way|관찰 내용/)
})

test('do not invent a road reference for missing roads or a failed download',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}))
 const result=await findRoads(point,.2,new AbortController().signal)
 assert.deepEqual(result,{candidates:[],incomplete:true})
 const report=roadPrompt(target,'도로 누락·중복','새 길이 빠졌습니다.')
 assert.match(report,/새 길이 빠졌습니다/)
 assert.doesNotMatch(report,/roads\[|TOPIS|OSM way|undefined/)
 assert.deepEqual(roadCandidates(tile,[[[[0,0],[0,1]],6,'',false,'primary']],point,3),[])
})

test('debug index keeps original road rows and the displayed geometry after sparse changes',()=>{
 for(const id of ['c','x4z2','x1z4']){
  const data=JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/'+id)+'.json'))
  const {roads:rows}=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'-roads.bin')))
  assert.equal(rows.length,data.roads.length)
  for(const [i,row] of rows.entries()){
   assert.deepEqual(row.slice(0,5),data.roads[i])
   assert.equal(row[5],ids[id][i])
   assert.deepEqual(row[6],data.roadInfo[i]??null)
  }
 }
})

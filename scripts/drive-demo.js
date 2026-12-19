// Local simulation only. Each NGII tile carries complete, overlapping road rows.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {regions} from '../src/regions.js'
import {stations} from '../src/subway.js'
import {walkTiles} from '../src/walk-detour.js'
import {addRoads,roadGraph,traceRoads,driveConflicts} from '../src/drive-network.js'

const root='dist/ngii-roads/'
const roads=new Map()
for(const q of regions)addRoads(roads,q,JSON.parse(gunzipSync(readFileSync(root+q.id+'.bin'))))
const nodes=roadGraph(roads)
function nearest(name){
 const {x,z}=stations.find(s=>s.name===name)
 let best=50,result
 for(const p of nodes.values()){
  const d=Math.hypot(p.x-x,p.z-z)
  if(d<best){best=d;result=p}
 }
 if(!result)throw Error(name+' 인근에 출발 가능한 도로가 없습니다.')
 console.log(name,best.toFixed(1)+' m')
 return result
}
const start=nearest('망원역'),goal=nearest('강남역')
// A 2D line can pass under a building, but this simulation stays on the ground.
// Replan only after checking the actual offset driving line against building rings.
function check(points,segments){
 const polygons=[]
 for(const q of walkTiles(points,1)){
  const shapes=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+q.id+'-walk.bin')))
  for(const poly of shapes)polygons.push(poly.map(([x,z])=>[x+q.x,z+q.z]))
 }
 return driveConflicts({points,segments},polygons)
}
function plan(){
 const excluded=new Set()
 for(let pass=0;pass<12;pass++){
  const {points,segments,error}=traceRoads([start,goal],excluded)
  if(error)throw Error(error)
  const blocked=check(points,segments)
  console.log(segments.length,'구간',segments.at(-1).until.toFixed(1),'m',blocked.size,'차단')
  if(!blocked.size)return {points,segments}
  for(const id of blocked)excluded.add(id)
 }
 throw Error('건물과 겹치지 않는 경로를 찾지 못했습니다.')
}
writeFileSync(root+'drive.json',JSON.stringify(plan()))

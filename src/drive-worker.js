import {addRoads,roadPlanner,driveConflicts} from './drive-network.js'
import {walkTiles} from './walk-detour.js'
import {dataVersion} from './metro-grid.js'

async function readTiles(tiles,path,accept){
 async function next(){
  while(tiles.length){
   const q=tiles.pop(),r=await fetch(path(q.id))
   if(!r.ok)throw Error(String(r.status))
   const rows=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
   accept(q,rows)
  }
 }
 await Promise.all(Array.from({length:4},next))
}

async function plan(locations){
 const buildings=new Map()
 // Keep short trips local. Widen the search for detours such as river crossings.
 for(const margin of [2000,6500]){
  const roads=new Map()
  await readTiles(walkTiles(locations,margin),id=>'ngii-roads/'+id+'.bin',
   (q,rows)=>addRoads(roads,q,rows))
  const find=roadPlanner(roads)
  let blocked
  for(let pass=0;pass<12;pass++){
   const trip=find(locations,blocked)
   if(trip.error){
    if(margin===6500)return trip
    break
   }
   const tiles=walkTiles(trip.points,1)
   await readTiles(tiles.filter(q=>!buildings.has(q.id)),id=>'metro-data/'+id+'-walk.bin'+dataVersion,
    (q,rows)=>buildings.set(q.id,rows.map(poly=>poly.map(([x,z])=>[q.x+x,q.z+z]))))
   blocked=driveConflicts(trip,tiles.flatMap(q=>buildings.get(q.id)))
   if(!blocked.size)return {path:trip.points,marks:trip.marks,segments:trip.segments,gaps:trip.gaps}
  }
 }
 return {error:'건물을 피할 수 있는 도로를 찾지 못했습니다. 지점을 옮겨 주세요.'}
}

self.onmessage=async({data:{points}})=>{
 try{self.postMessage(await plan(points))}
 catch{self.postMessage({error:'도로 또는 건물 자료를 불러오지 못했습니다. 다시 시도해 주세요.'})}
}

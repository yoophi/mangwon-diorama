import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {prepareIlgam} from '../src/ilgam.js'
import {prepareCampuses} from '../src/campuses.js'
import {inside,elevation} from '../src/geography.js'
import {at,chunkHeight,left,north,width} from '../src/metro-grid.js'

const q=at(15275,1570)
const source=()=>JSON.parse(readFileSync('public/tiles/'+q.id+'.json'))
const water=source().areas.filter(([p,k])=>k==='water'&&p[0][0]<0).map(([p])=>p)
function checkSurface(height){
 // Include both sides of the 500 m chunk seam and the narrow shore triangles.
 for(const p of water){
  for(const [x,z] of p)assert.equal(+height(x,z).toFixed(3),26,[x,z].join())
  for(let z=-572;z<-235;z+=4)for(let x=-866;x<-615;x+=4){
   if(inside([x,z],p))assert.equal(+height(x,z).toFixed(3),26,[x,z].join())
  }
 }
}
test('건국대 일감호의 두 수면은 평평하고 섬, 한강과 타일 경계는 보존된다',()=>{
 assert.equal(water.length,2)
 const d=source(),before=source()
 prepareIlgam(d)
 const prepared=structuredClone(d.terrain)
 prepareCampuses(q,d)
 assert.deepEqual(d.terrain,prepared)
 assert.deepEqual(d.areas,before.areas)
 assert(!water.some(p=>inside([-710,-315],p)))
 d.terrain.forEach((row,j)=>row.forEach((y,i)=>{
  if(!i||i===128||j===0||j>=56||i>=32)assert.equal(y,before.terrain[j][i])
 }))
 checkSurface((x,z)=>elevation(d.terrain,x,z))
})
test('일감호의 전경·거리 윤곽·상세 조각은 같은 수면 높이를 사용한다',()=>{
 const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+q.id+'-'+id+'.bin')))
 for(const cells of [[read(0),read(4)],read('m0')]){
  checkSurface((x,z)=>chunkHeight(cells.find(d=>d.x===-1000&&d.z===(z< -500?-1000:-500)),x,z))
 }
 const height=readFileSync('dist/metro-height.bin')
 const grid=Array.from({length:17},(_,j)=>Array.from({length:17},(_,i)=>{
  const row=(q.z-1000-north)/125+j,col=(q.x-1000-left)/125+i
  return height.readUInt16LE(2*(row*(width/125+1)+col))/10
 }))
 checkSurface((x,z)=>elevation(grid,x,z))
})

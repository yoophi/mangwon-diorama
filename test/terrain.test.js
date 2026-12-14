import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {riverSites} from '../src/han-crossings.js'
import {at,chunkHeight,left,north,width} from '../src/metro-grid.js'
import {grounded,sites} from '../src/landmark-sites.js'
import {elevation} from '../src/geography.js'

const grid=(q,dir='dist')=>JSON.parse(readFileSync(dir+'/'+(q.id==='c'?'map':'tiles/'+q.id)+'.json')).terrain
const overview=readFileSync('dist/metro-height.bin')
const coarse=(x,z)=>overview.readUInt16LE(2*((z-north)/125*(width/125+1)+(x-left)/125))/10
const step=2000/128

test('여의도공원 동쪽 교차로와 업무지구 도로에 급경사가 생기지 않는다',()=>{
 const q=at(1750,3547),h=grid(q)
 let peak=0,rise=0
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const x=q.x-1000+i*step,z=q.z-1000+j*step
  if(x<1500||x>1950||z<3300||z>3700)continue
  peak=Math.max(peak,h[j][i])
  rise=Math.max(rise,Math.abs(h[j][i+1]-h[j][i]),Math.abs(h[j+1][i]-h[j][i]))
 }
 assert.ok(peak<35&&rise<4,JSON.stringify({peak,rise}))
})

test('도심과 수변의 고립된 돌출을 전경과 상세 구역에서 함께 보정한다',()=>{
 for(const [x,z,limit] of [[1750,3500,35],[-1828.125,421.875,20],[2484.375,2906.25,22],[-2375,2625,35],[17500,7500,45],[24625,-2875,35],[15343.75,1562.5,35],[24609.375,-2921.875,35]]){
  const q=at(x,z),u=x-q.x,v=z-q.z,id=Math.floor((u+1000)/500)+4*Math.floor((v+1000)/500)
  const chunk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+q.id+'-'+id+'.bin')))
  const h=elevation(grid(q),u,v)
  assert.ok(h<limit,JSON.stringify({x,z,h}))
  assert.equal(chunkHeight(chunk,u,v),h)
  if(x%125===0&&z%125===0)assert.equal(coarse(x,z),h)
 }
})

test('숲의 실제 봉우리와 능선은 유지한다',()=>{
 for(const [x,z] of [[4750,-1250],[1625,-1500],[4500,-4750],[0,-3625],[-5625,-2250]]){
  const q=at(x,z)
  assert.equal(coarse(x,z),elevation(grid(q,'public'),x-q.x,z-q.z))
 }
})

test('여의도 전용 건물 바닥과 중간 단계의 지형이 상세 지형을 따른다',()=>{
 const q=at(1750,3547)
 const {terrain,anchors}=JSON.parse(readFileSync('dist/tiles/'+q.id+'.json'))
 const entry=JSON.parse(readFileSync('dist/metro-data/index.json')).find(t=>t.id===q.id)
 assert.deepEqual(entry.anchors,anchors)
 const towers=sites.filter(s=>s.yeouido&&Math.hypot(s.x-1750,s.z-3547)<190)
 assert.ok(towers.length>10)
 for(const s of towers){
  const y=elevation(terrain,s.x-q.x,s.z-q.z)
  assert.ok(Math.abs(grounded(s,anchors).ground-y)<.1,s.name)
 }
 const parts=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+q.id+'-m0.bin')))
 const part=parts.find(p=>p.x===-500&&p.z===-500)
 assert.equal(chunkHeight(part,-250,-437.5),Math.round(elevation(terrain,-250,-437.5)))
})

test('한강 교량 29개의 상판 가운데와 양쪽 가장자리를 지면이 뚫지 않는다',()=>{
 const maps=new Map()
 for(const s of riverSites){
  for(let t=0;t<s.line.length;t+=5)for(const side of [-.5,0,.5]){
   const [x,z]=s.line.at(t,side*s.deckWidth),q=at(x,z)
   if(!maps.has(q))maps.set(q,grid(q))
   const y=elevation(maps.get(q),x-q.x,z-q.z)
   assert.ok(y<s.altitude(t),s.name+' '+t+'m '+side+' / '+y+'m')
  }
 }
})

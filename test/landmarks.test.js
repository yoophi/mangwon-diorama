import {civicSites} from '../src/civic-sites.js'
import {fireSites} from '../src/fire-sites.js'
import {danginSites} from '../src/dangin-sites.js'
import {parishSites} from "../src/parish-sites.js"
import {hospitalSites} from '../src/hospital-sites.js'
import {largeSites} from '../src/large-sites.js'
import {localSites} from '../src/neighbourhood-sites.js'
import {boroughHalls} from '../src/borough-sites.js'
import {commercial,gangnamCommercial} from '../src/commercial-sites.js'
import {yeouido} from '../src/yeouido-sites.js'
import {parkSites} from '../src/park-sites.js'
import {waterfront} from '../src/waterfront-sites.js'
import {tourSites,gangnamTour} from '../src/tour-sites.js'
import {riverSites} from '../src/han-crossings.js'
import {citySites,gangnamSites} from '../src/city-sites.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3} from 'three'
import {sites,replacements} from '../src/landmark-sites.js'
import {makeLandmark,lightLandmark} from '../src/landmarks.js'
import {regions} from '../src/regions.js'

test('전용 모형의 모든 단계는 삼각형 예산 안에서 같은 좌표와 유효한 형상을 사용한다',()=>{
 assert.equal(sites.length,78+civicSites.length+fireSites.length+danginSites.length+parishSites.length+largeSites.length+hospitalSites.length+localSites.length+commercial.length+boroughHalls.length+parkSites.length+waterfront.length+citySites.length+riverSites.length+tourSites.length+yeouido.length)
 assert.equal(new Set(sites.map(s=>s.name)).size,sites.length)
 for(const site of sites)for(const [level,limit] of [[1,300],[1.5,1500],[2,8000],[3,20000]]){
  const group=makeLandmark(site,level)
  lightLandmark(group,1)
  const bounds=new Box3().setFromObject(group)
  assert(!bounds.isEmpty())
  assert.deepEqual(group.position.toArray(),[site.x,site.ground,site.z])
  if(site.hospital||site.large||site.localSite||site.yeoksam||site.commercial){
   assert(Math.abs(bounds.max.y-site.ground-site.height)<.01,site.id)
   assert(Math.abs(bounds.min.y-site.ground+site.depth)<.01,site.id)
   assert(group.children.length<=2&&group.children.every(m=>m.castShadow&&m.receiveShadow))
   if(level!==1)assert(group.userData.lamp.emissiveIntensity>0)
  }
  let triangles=0
  for(const m of group.children){
   const g=m.geometry
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
   assert(g.index.array.every(i=>i<g.attributes.position.count))
   triangles+=g.index.count/3
  }
  assert(triangles>0&&triangles<=limit,site.id+' / '+level)
  if(['lotte','namsan','parc','parc2'].includes(site.id))assert(Math.abs(bounds.max.y-site.ground-site.height)<.6)
 }
})
test('등록된 원본 조각은 대상과 가까우며 세 가지 지도 자료에서 일반 건물로 남지 않는다',()=>{
 const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'.bin')))
 for(const id of new Set(sites.flatMap(s=>Object.keys(s.rows)))){
  const {x,z}=regions.find(r=>r.id===id)
  const {buildings}=JSON.parse(readFileSync(id==='c'?'public/map.json':'public/tiles/'+id+'.json'))
  const skip=replacements(id,buildings)
  const coarse=read(id),mid=[0,1,2,3].flatMap(i=>read(id+'-m'+i)).flatMap(d=>d.houses)
  const detail=new Set(Array.from({length:16},(_,i)=>read(id+'-'+i)).flatMap(d=>d.buildings).map(b=>JSON.stringify(b[0])))
  for(const s of sites)for(const i of s.rows[id]||[]){
   const b=buildings[i]
   assert(skip.has(b))
   assert(b[0].some(([u,v])=>Math.hypot(u+x-s.x,v+z-s.z)<s.width),s.id)
   assert(!coarse.some(r=>r[5]===i))
   assert(!mid.some(r=>r[0]===i))
   assert(!detail.has(JSON.stringify(b[0])))
  }
 }
})
test('서초사옥 세 동의 대장 높이 및 강남 별도 구역과의 중복 제거',()=>{
 const d=JSON.parse(readFileSync('public/tiles/gangnam.json'))
 assert.deepEqual(gangnamSites.map(s=>s.height),[149.82,150,199.28])
 const removed=replacements('gangnam',d.buildings)
 assert.equal(removed.size,21+civicSites.filter(s=>s.gangnam).length+gangnamCommercial.flatMap(s=>s.rows.gangnam).length)
 for(const s of gangnamTour){
  const row=d.buildings[s.rows.gangnam[0]]
  assert(removed.has(row))
  assert.equal(row[3],s.height)
  assert.equal(row[1],s.floors)
 }
 for(const s of gangnamSites){
  const b=d.buildings[s.rows.gangnam[0]]
  assert.equal(b[3],s.height)
  assert.equal(b[1],s.floors)
  for(const level of [1,1.5,2,3]){
   const bounds=new Box3().setFromObject(makeLandmark(s,level))
   assert.ok(Math.abs(bounds.max.y-s.ground-s.height)<.05)
  }
 }
})
test('투어 100곳은 각 단계에서 등록 높이와 일치하며 동일 위치에 다른 모형이 없다',()=>{
 const seen=new Set()
 for(const s of sites)for(const [tile,indices] of Object.entries(s.rows))for(const i of indices){
  const k=tile+':'+i
  assert(!seen.has(k),k)
  seen.add(k)
 }
 for(const s of tourSites)for(const level of [1,1.5,2,3]){
  const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
  assert(Math.abs(bounds.max.y-s.ground-(s.hotelHeight||s.height))<.06,s.name)
  assert(bounds.min.y<s.ground,s.name)
  assert(group.children.length<=2)
 }
})

test('검사소와 주요 지붕은 네 단계에서 마감재가 같은 깊이를 차지하지 않는다',async()=>{
 const {execFileSync}=await import('node:child_process')
 const ids=['local-33881766','parc','parc2','gimpo','times','hall-jongno','large-33920499','yd-33975410']
 const conflicts=execFileSync(process.execPath,['scripts/check-roofs.mjs',...ids],{encoding:'utf8'})
 assert.equal(conflicts,'')
})

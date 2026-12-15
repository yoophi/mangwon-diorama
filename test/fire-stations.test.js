import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fireSites,firePose} from '../src/fire-sites.js'
import {fireMatches,firePoints} from '../src/fire-search.js'
import {sitePlace} from '../src/landmarks.js'
import {gangnamLandmarks,replacements} from '../src/landmark-sites.js'
import {buildingLayer} from '../src/model-layers.js'

const places=fireSites.map(sitePlace)
test('소방서와 같은 청사의 센터는 검색 이름만 다르고 이동 위치는 한 곳이다',()=>{
 const all=fireMatches(places,'')
 assert.equal(all.length,151)
 assert.equal(new Set(all.map(q=>q.x+','+q.z)).size,151)
 assert.equal(fireMatches(places,'서울','hq').length,25)
 assert.equal(fireMatches(places,'경기','hq').length,7)
 assert.equal(fireMatches(places,'서울','center').length,120)
 assert.equal(fireMatches(places,'경기','center').length,31)
 const [mapo]=fireMatches(places,'마포구 창전로 76','hq')
 const [sinsu]=fireMatches(places,'신수안전센터','center')
 assert.equal(sinsu.name,'신수119안전센터')
 assert.equal(sinsu.site,mapo.site)
 assert.equal(mapo.name,'마포소방서')
 assert.equal(fireMatches(places,'마포구').length,6)
 assert.deepEqual(firePoints.map(s=>s.name),['장위119안전센터','가락119안전센터'])
 assert(firePoints.every(q=>q.approximate&&!q.site))
})

test('도로를 향한 차고와 지붕 설비가 유효하며 경계와 강남 별도 지도의 원본 행을 보존한다',()=>{
 const grouped=new Map()
 for(const s of fireSites){
  assert(s.address&&s.related&&s.floors>0&&s.roof[2]>0)
  assert(['map','register','osm','estimate'].includes(s.source))
  const [x,z]=s.outline[s.front],[a,b]=s.outline[(s.front+1)%s.outline.length]
  assert(Math.hypot(a-x,b-z)>=5,s.id)
  assert(Object.values(firePose(s,1.6)).every(Number.isFinite))
  for(const [tile,ids] of Object.entries(s.rows)){
   if(!grouped.has(tile))grouped.set(tile,[])
   for(const i of ids)grouped.get(tile).push([i,s])
  }
 }
 assert.equal([...grouped.values()].flat().length,152)
 for(const [tile,entries] of grouped){
  const {buildings}=JSON.parse(readFileSync('public/tiles/'+tile+'.json'))
  for(const [i,s] of entries){
   assert.equal(buildingLayer(buildings[i]),s.layer,s.name)
   if(s.source==='map')assert.equal(s.height,buildings[i][3])
  }
 }
 const [seocho]=gangnamLandmarks.filter(s=>s.fire)
 assert.equal(seocho.name,'서초119안전센터')
 // Approach from the open side of Hyoryeong-ro, clear of Seocho Grand Xi.
 const pose=firePose(seocho,1.6)
 assert(pose.a < -3 && pose.e > .45)
 assert.deepEqual(seocho.rows,{gangnam:[510]})
 const {buildings}=JSON.parse(readFileSync('public/tiles/gangnam.json'))
 assert(replacements('gangnam',buildings).has(buildings[510]))
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {civicCategory,civicMatches,civicSites,civicPoints} from '../src/civic-sites.js'
import {streetPose} from '../src/street-facing.js'
import {gangnamLandmarks,sites} from '../src/landmark-sites.js'
import {sitePlace} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'
import {left,right,north,south} from '../src/metro-grid.js'

const places=sites.map(sitePlace)
const search=(kind,q='',filter)=>civicMatches(places,kind,q,filter)

test('경찰서, 지구대·파출소, 주민센터 명부와 검색 별칭을 보존한다',()=>{
 const all=[...civicSites,...civicPoints]
 assert.equal(new Set(all.map(s=>s.id)).size,928)
 assert.equal(new Set(all.map(s=>s.name)).size,928)
 assert.equal(new Set(all.map(s=>s.x+','+s.z)).size,922)
 for(const s of all){
  assert(s.address&&s.x>=left&&s.x<right&&s.z>=north&&s.z<south,s.name)
  if(s.host)assert.equal(s.site.id,s.host)
 }
 for(const [kind,seoul,gg] of [['police',31,11],['patrol',243,69],['office',427,147]]){
  const matches=search(kind)
  assert.equal(matches.length,seoul+gg)
  assert.equal(matches.filter(s=>s.detail.startsWith('서울')).length,seoul)
  assert.equal(matches.filter(s=>s.detail.startsWith('경기')).length,gg)
 }
 assert.equal(search('patrol','','지구대').length,138)
 assert.equal(search('patrol','','파출소').length,174)
 assert.equal(search('police','마포경찰서')[0].site.id,'civic-h9')
 assert.equal(search('patrol','망원로2길 63')[0].site.id,'civic-p74')
 assert.equal(search('office','마포구').length,16)
 for(const word of ['주민센터','동사무소','행정복지센터'])assert.equal(civicCategory(word),'office')
 for(const name of ['망원1동주민센터','망원1동사무소','망원1동행정복지센터'])
  assert.equal(search('office','마포구 '+name)[0].site.id,'civic-d203')
 const shared=search('patrol','화양지구대')[0]
 assert.equal(shared.site,search('office','화양동주민센터')[0].site)
 assert.equal(shared.name,'화양지구대')
 assert.equal(civicPoints.filter(p=>p.host).length,6)
 assert.equal(search('police','서울중부경찰서')[0].address,'중구 퇴계로 67')
 assert(!search('office','하안1동')[0].site)
})

test('청사마다 원본 레이어와 행을 보존하고 두 지도에서 같은 행을 두 번 대체하지 않는다',()=>{
 const city=civicSites.flatMap(s=>Object.values(s.rows).flat())
 assert.equal(city.length,820)
 assert.equal(civicSites.length,803)
 assert.equal(gangnamLandmarks.filter(s=>s.civic).length,6)
 const groups=new Map()
 for(const s of [...sites,...gangnamLandmarks]){
  for(const [t,ids] of Object.entries(s.rows)){
   if(!groups.has(t))groups.set(t,new Map())
   const rows=groups.get(t)
   for(const i of ids){
    if(s.civic||rows.get(i)?.civic)assert(!rows.has(i),t+':'+i)
    rows.set(i,s)
   }
  }
 }
 for(const [t,rows] of groups){
  if(![...rows.values()].some(s=>s.civic))continue
  const {buildings,apartments}=JSON.parse(readFileSync('dist/'+(t==='c'?'map':'tiles/'+t)+'.json'))
  for(const [i,s] of rows){
   if(!s.civic)continue
   assert.equal(buildingLayer(buildings[i]),s.layer,s.name)
   assert(!apartments?.[i]&&!buildings[i][6],s.name)
   if(s.source==='map'&&t!=='gangnam')assert.equal(s.height,buildings[i][3])
   assert(Object.values(streetPose(s,1.6)).every(Number.isFinite))
  }
 }
})

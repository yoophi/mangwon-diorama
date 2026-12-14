import parishPlanting from '../scripts/parish-planting.json' with {type:'json'}
import schoolSites from '../scripts/school-sites.json' with {type:'json'}
import {gunzipSync} from 'node:zlib'
import {chunkHeight} from '../src/metro-grid.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {sites} from '../src/landmark-sites.js'
import surfaces from '../src/olympic-surface.json' with {type:'json'}
import {roseSite,roseMatch} from '../src/rose-site.js'
import beds from '../src/olympic-roses.json' with {type:'json'}
import {olympicTrees} from '../scripts/olympic-trees.js'
import nodes from '../scripts/olympic-tree-nodes.json' with {type:'json'}
import {makeLandmark,lightLandmark,sitePlace} from '../src/landmarks.js'
import {inside} from '../src/geography.js'
import {prepareParks} from '../scripts/park-pads.js'
import groves from '../scripts/olympic-groves.json' with {type:'json'}

const lone=sites.find(s=>s.id==='park-tree')
test('나홀로나무는 전용 모형 하나로 높이와 수관 비율, 단계별 삼각형 예산을 지킨다',()=>{
 assert.deepEqual([lone.x,lone.z,lone.tile,lone.rows],[19163.2,3603,'x10z2',{}])
 assert.equal(sites.filter(s=>Math.hypot(s.x-lone.x,s.z-lone.z)<1).length,1)
 for(const [level,budget] of [[1,300],[1.5,1500],[2,8000],[3,20000]]){
  const model=makeLandmark(lone,level),b=new Box3().setFromObject(model)
  assert.equal(model.children.length,1)
  const g=model.children[0].geometry
  assert(g.index.count/3<=budget)
  assert(g.index.array.every(i=>i<g.attributes.position.count))
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  assert.equal(b.max.y-lone.ground,10)
  assert(b.max.x-b.min.x>6.7&&b.max.x-b.min.x<8.5)
  assert(b.max.z-b.min.z>6&&b.max.z-b.min.z<7.5)
 }
})

test('올림픽공원 두 조각의 군락은 경계 안에서 한 번만 배치하고 잔디밭과 가로수를 보존한다',()=>{
 const key=(x,z)=>x.toFixed(2)+','+z.toFixed(2)
 assert.equal(groves.length,7826)
 assert.deepEqual(olympicTrees.map(([x,z])=>[x,z]),groves)
 const remaining=new Map(olympicTrees.map(([x,z,kind])=>[key(x,z),kind]))
 assert.equal(remaining.size,groves.length)
 assert.equal(nodes.length,15)
 for(const [,x,z] of nodes)assert(remaining.has(key(x,z)))
 assert.equal(new Set(remaining.values()).size,7)
 for(const [id,area,x] of [['x9z2',12,18000],['x10z2',8,20000]]){
  const read=dir=>JSON.parse(readFileSync(dir+'/tiles/'+id+'.json'))
  const source=read('public'),d=read('dist')
  assert.deepEqual(d.street,source.street)
  assert.deepEqual(d.canopy,source.canopy)
  const outside=data=>data.trees.filter(p=>!inside(p,d.areas[area][0]))
  const {fields,trees}=schoolSites[id]
  assert(trees.every(p=>!inside(p,d.areas[area][0])))
  const parishTrees=parishPlanting[id]?.trees||[]
  assert(parishTrees.every(p=>!inside(p,d.areas[area][0])))
  assert.deepEqual(outside(d),[...outside(source).filter(p=>!fields.some(([ring])=>inside(p,ring))),...trees,...parishTrees])
  const saved=d.trees
  prepareParks({id,x,z:4000},d)
  assert.deepEqual(d.trees,saved)
  for(const [u,v,kind] of d.trees){
   assert(Math.hypot(x+u-lone.x,4000+v-lone.z)>80)
   if(inside([u,v],d.areas[area][0])){
    const point=key(x+u,4000+v)
    assert.equal(remaining.get(point),kind)
    assert(remaining.delete(point))
   }
  }
 }
 assert.equal(remaining.size,0)
})

test('항공사진의 공터와 농장, 장미광장을 비우고 밀집한 숲에서도 식재 간격을 지킨다',()=>{
 const clear=surfaces.filter(([,kind])=>['clearing','farm','grassland','pitch'].includes(kind))
 assert.deepEqual(clear.filter(([,k])=>k==='clearing').map(p=>p[0]),['core88','eastPlaza','westPlaza'])
 for(const [id,,ring] of clear)assert(!groves.some(p=>inside(p,ring)),String(id))
 const lawn=surfaces.find(([id])=>id===469354406)[2]
 assert(groves.some(p=>inside(p,lawn)))
 for(const [i,[x,z]] of groves.entries()){
  assert(Math.hypot(x-roseSite.x,z-roseSite.z)>43)
  for(let j=i-1;j>=0&&z-groves[j][1]<6;j--){
   assert(Math.hypot(x-groves[j][0],z-groves[j][1])>=6)
  }
 }
})

test('장미광장의 화단과 품종명은 원본 ID를 보존하며 같은 이름의 여러 화단도 검색한다',()=>{
 const rows=beds.flatMap(b=>b.roses)
 assert.deepEqual(beds.map(b=>b.roses.length),[6,12,18,16,14,16,12,13,16,21,28,10])
 assert.equal(new Set(rows.map(r=>r[0])).size,182)
 assert.equal(new Set(rows.map(r=>r[1])).size,153)
 const {alias}=sitePlace(roseSite)
 for(const [,name,color,hue] of rows)assert(alias.includes(name)&&color&&hue)
 assert.match(roseMatch('섬머 레이디'),/헤파이토스화단 · 섬머레이디 · 옅은 핑크/)
 assert.match(roseMatch('핑크 스와니'),/외 \d+건/)
 assert.equal(roseMatch('제우스'),'제우스화단 · 장미 6종')
})

test('장미광장의 계절 전환은 네 단계의 모형을 유지하고 꽃 색만 갱신한다',()=>{
 for(const [level,budget] of [[1,300],[1.5,1500],[2,8000],[3,20000]]){
  const model=makeLandmark(roseSite,level)
  assert.equal(new Box3().setFromObject(model).max.y-roseSite.ground,24)
  assert(model.children.reduce((n,m)=>n+m.geometry.index.count/3,0)<=budget)
  const g=model.children.at(-1).geometry
  assert(g.index.array.every(i=>i<g.attributes.position.count))
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  const colors=g.attributes.color,spring=colors.array.slice()
  lightLandmark(model,.6,3)
  assert.notDeepEqual(colors.array,spring)
  const version=colors.version
  lightLandmark(model,.1,3)
  assert.equal(colors.version,version)
  lightLandmark(model,0,0)
  assert.deepEqual(colors.array,spring)
 }
})

test('중간 단계의 지면이 장미광장 화단과 진입로를 가리지 않는다',()=>{
 const pack=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x10z2-m2.bin')))
 const d=pack.find(p=>p.i===13)
 const a=roseSite.angle*Math.PI/180
 for(const r of [0,12,25,38,41])for(let i=0;i<48;i++){
  const u=i*Math.PI/24
  const y=chunkHeight(d,roseSite.x-20000+r*Math.cos(u),roseSite.z-4000+r*Math.sin(u))
  assert(Math.abs(y-roseSite.ground)<.17,'ground '+y)
 }
 for(let z=-125;z<-44;z++)for(const x of [-6,0,6]){
  const y=chunkHeight(d,roseSite.x-20000+x*Math.cos(a)-z*Math.sin(a),roseSite.z-4000+x*Math.sin(a)+z*Math.cos(a))
  assert(y<roseSite.ground+Math.max(0,-z-46)*.043+.43,'path '+z+' ground '+y)
 }
})

test('평화의광장 포장면에서 원래 수경 시설의 윤곽을 그대로 비운다',()=>{
 const [,,square,pond]=surfaces.find(([id])=>id===473971980)
 const {areas}=JSON.parse(readFileSync('public/tiles/x9z2.json'))
 const water=areas.filter(([,k])=>k==='water').map(([r])=>r.map(([x,z])=>[18000+x,4000+z]))
 assert(water.some(p=>JSON.stringify(p)===JSON.stringify(pond)))
 assert(pond.every(p=>inside(p,square)))
})

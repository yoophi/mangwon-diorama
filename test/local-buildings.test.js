import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {localSites} from '../src/neighbourhood-sites.js'
import {sites,grounded} from '../src/landmark-sites.js'
import {buildingLayer} from '../src/model-layers.js'
import {elevation} from '../src/geography.js'
import {sitePlace} from '../src/landmarks.js'

test('선유도와 망원동의 원본 행과 지도 레이어, 기초 높이',()=>{
 assert.deepEqual(localSites.map(s=>[s.rows[s.tile][0],s.height]),[
  [1461,6.89],[2693,26.8],[2694,9.9],[1432,12.6],[1694,13.2],[2953,14.5],
  [815,14.9],[2762,18.2],[1430,17.3],[3708,13.1],
  [1512,27.7],[2946,9.2],[813,10],[5401,42.8],
  [4059,3.8],[1431,3.2],[2761,2.9],[1868,6.4],
  [883,33.15],[4480,3.8],[4061,10.5],[1874,39.9],[4392,7.2],[2656,18.03],
  [3788,19.9],[3391,122.31],[5605,164],[3747,117.8],[1626,6.9],[5195,24.31],
  [298,13],[3545,23.3],[1960,6.9],[2432,9],[5519,30.4],[725,19.6],
  [2994,52.35],[656,49.5],[657,43.8],[2134,53.65],[4571,53.65],[3011,53.65],[2680,3.6],
  [2722,4.5],[3042,33.9],[1625,5.2],[5138,9.1],[1627,3.3],
  [328,12.05],[2060,9.5],[2127,12.8],[4797,23.7],[4261,13.7],[4454,22.4],[4027,7.2],[3995,3.3]])
 for(const tile of ['s','c','n']){
  const path=tile==='c'?'map.json':'tiles/'+tile+'.json'
  const d=JSON.parse(readFileSync('dist/'+path)),raw=JSON.parse(readFileSync('public/'+path))
  for(const m of localSites.filter(s=>s.tile===tile)){
   const s=grounded(m,d.anchors),i=s.rows[tile][0],row=d.buildings[i]
   assert.deepEqual(row,raw.buildings[i])
   assert.equal(buildingLayer(row),s.layer)
   assert.deepEqual(sites.filter(v=>v.rows[tile]?.includes(i)).map(v=>v.id),[s.id])
   assert(sitePlace(s).alias.includes(s.address))
   for(const [x,z] of row[0]){
    const h=elevation(d.terrain,x,z)
    assert(h>s.ground-s.depth&&h<s.ground+s.height)
   }
  }
 }
})

test('망원동 네 곳의 검색 이름과 원본 용도, 높이의 근거를 보존한다',()=>{
 const find=i=>localSites.find(s=>s.rows.c?.includes(i))
 const dorm=find(1512),row=find(2946),villa=find(813),block=find(5401)
 assert.equal(dorm.layer,'business')
 assert.match(sitePlace(dorm).alias,/롯데장학재단기숙사/)
 assert.match(sitePlace(villa).alias,/비동/)
 assert.match(sitePlace(row).name,/무지개그린빌라/)
 assert.deepEqual([dorm,row,villa,block].map(s=>s.source),['register','estimate','estimate','register'])
 assert.deepEqual(block.towers.map(t=>[t.floors,t.height]),[[10,32.6],[13,42.8],[13,42.8]])
 assert.equal(find(4453),undefined)
})

test('동교로1길 네 동의 추정 모형에 대장 층수를 부여하지 않고 걷기 윤곽을 유지한다',()=>{
 const outlines=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 const original=JSON.parse(readFileSync('public/map.json')).buildings
 for(const [i,n,profile] of [[4059,19,'panelShed'],[1431,17,'panelYard'],[2761,21,'containerRow'],[1868,33,'greenBank']]){
  const s=localSites.find(v=>v.rows.c?.includes(i))
  assert.deepEqual([s.layer,s.source,s.floors,s.profile],['other','estimate',0,profile])
  assert.ok(sitePlace(s).alias.includes('동교로1길 '+n))
  assert.deepEqual(outlines[i],original[i][0])
  const a=s.angle*Math.PI/180,c=Math.cos(a),r=Math.sin(a)
  for(const [x,z] of original[i][0]){
   assert.ok(s.outline.some(([u,v])=>Math.hypot(s.x+u*c-v*r-x,s.z+u*r+v*c-z)<.05))
  }
 }
})

test('망원정은 한 행만 소유하고 성산초 운동장과 건물에 나무를 심지 않는다',async()=>{
 const {borderTrees,iparkTrees,field}=await import('../src/neighbourhood-ground.js')
 const {inside}=await import('../src/geography.js')
 const d=JSON.parse(readFileSync('dist/map.json'))
 const gazebos=localSites.filter(s=>sitePlace(s).alias.includes('희우정')&&s.profile==='pavilion')
 assert.deepEqual(gazebos.map(s=>s.rows.c),[[1626]])
 for(const p of [...borderTrees,...iparkTrees]){
  assert(!inside(p,field)&&!d.buildings.some(([r])=>inside(p,r)),p.join(','))
  assert.equal(d.trees.filter(t=>p[0]===t[0]&&p[1]===t[1]).length,1)
 }
})

test('마포한강아이파크 여섯 동은 원본의 업무 레이어와 개별 대장 층수를 유지한다',()=>{
 const units=localSites.filter(s=>s.profile==='ipark')
 assert.deepEqual(units.map(s=>s.rows.c[0]),[2994,656,657,2134,4571,3011])
 assert.deepEqual(units.map(s=>s.floors),[18,17,15,18,18,18])
 assert(units.every(s=>s.layer==='business'&&s.source==='register'))
})

test('성산검사소 패널은 지붕면보다 높고 어느 단계에서도 최고점을 넘지 않는다',async()=>{
 const {makeLandmark}=await import('../src/landmarks.js')
 const site=localSites.find(s=>s.id==='local-33881766')
 assert.deepEqual(site.rows,{n:[2432]})
 for(const level of [1,1.5,2,3]){
  const mesh=makeLandmark(site,level)
  const area=new Map()
  for(const m of mesh.children){
   const {index,attributes:{position:p}}=m.geometry
   for(let i=0;i<index.count;i+=3){
    const [a,b,c]=index.array.subarray(i,i+3),y=p.getY(a)
    if(y!==p.getY(b)||y!==p.getY(c))continue
    const size=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-(p.getX(c)-p.getX(a))*(p.getZ(b)-p.getZ(a)))/2
    const key=Math.round(y*100)
    area.set(key,(area.get(key)||0)+size)
   }
  }
  assert.equal(Math.max(...area.keys()),900)
  if(level>1){
   assert(area.get(876)>1500)
   assert(Math.abs(area.get(900)-(5*11+4.5*10+6*9))<.01)
  }
 }
})

test('희우정로10안길 5-6은 원본 13층 속성을 옮기지 않고 골목 윤곽과 주택 레이어를 보존한다',()=>{
 const s=localSites.find(v=>v.id==='local-33871644')
 assert.deepEqual(s.rows,{c:[2680]})
 assert.deepEqual([s.profile,s.layer,s.floors,s.height,s.source],['alleyHouse','homes',0,3.6,'estimate'])
 assert.match(sitePlace(s).alias,/희우정로10안길 5-6.*망원동 394-43/)
 const {buildings}=JSON.parse(readFileSync('public/map.json'))
 const [ring,raw]=buildings[2680]
 assert.equal(raw,13)
 assert.equal(ring.length,6)
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 assert.deepEqual(walk[2680],ring)
 const a=s.angle*Math.PI/180,c=Math.cos(a),r=Math.sin(a)
 for(const [x,z] of ring)assert(s.outline.some(([u,v])=>Math.hypot(s.x+u*c-v*r-x,s.z+u*r+v*c-z)<.05))
 assert.deepEqual(localSites.find(v=>v.profile==='blenheim').rows,{c:[5401]})
})

test('망원1차대림아파트 상가와 103동은 같은 필지의 각각 다른 동별 표제부를 쓴다',()=>{
 const raw=JSON.parse(readFileSync('public/map.json')).buildings
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 for(const [i,id,floors,height,address] of [
  [2722,'local-33875667',1,4.5,'희우정로10길 15'],
  [3042,'local-34199484',12,33.9,'망원로2길 103']
 ]){
  const s=localSites.find(m=>m.id===id)
  assert.deepEqual(s.rows,{c:[i]})
  assert.deepEqual([s.floors,s.height,s.layer,s.source],[floors,height,'business','register'])
  assert.deepEqual([raw[i][1],raw[i][4]],[2,'제1종근린생활시설'])
  assert.deepEqual(walk[i],raw[i][0])
  assert(sitePlace(s).alias.includes(address)&&sitePlace(s).alias.includes('망원동 496'))
 }
})

test('망원로2길 59는 한 행에 지상 두 층과 반지하 채광창을 구분하고 B동과 분리한다',async()=>{
 const {makeLandmark}=await import('../src/landmarks.js')
 const s=localSites.find(v=>v.id==='local-34097359')
 assert.deepEqual(s.rows,{c:[2946]})
 assert.deepEqual([s.layer,s.floors,s.source,s.height],['homes',2,'estimate',9.2])
 assert.match(sitePlace(s).alias,/405-61/)
 assert.deepEqual(localSites.find(v=>v.id==='local-34143401').rows,{c:[813]})
 const raw=JSON.parse(readFileSync('public/map.json')).buildings[2946][0]
 assert.deepEqual(JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))[2946],raw)
 const a=s.angle*Math.PI/180,c=Math.cos(a),r=Math.sin(a)
 for(const [x,z] of raw)assert(s.outline.some(([u,v])=>Math.hypot(s.x+u*c-v*r-x,s.z+u*r+v*c-z)<.05))
 for(const level of [1.5,2,3]){
  const group=makeLandmark(s,level)
  const p=group.children.find(m=>m.material===group.userData.lamp).geometry.attributes.position
  // Count the four glass vertices per opening on the street facade.
  const bands=[0,0,0]
  for(let i=0;i<p.count;i++){
   if(p.getZ(i)*c-p.getX(i)*r<3.9)continue
   const y=p.getY(i)
   bands[y<2?0:y<5?1:2]++
  }
  assert.deepEqual(bands,[32,32,32])
 }
})

test('망원정 터·주택·서편 시설의 소유 행, 높이 근거와 보행 윤곽을 분리한다',()=>{
 const raw=JSON.parse(readFileSync('public/map.json'))
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 for(const [i,id,profile,floors,source,layer] of [
  [1626,33908443,'pavilion',2,'estimate','other'],
  [1625,33908442,'sammun',0,'estimate','other'],
  [5138,33908441,'jwHouse',3,'register','homes'],
  [1627,33908445,'gardenEdge',0,'estimate','other']
 ]){
  const s=localSites.find(v=>v.id==='local-'+id)
  assert.deepEqual([s.rows,s.profile,s.floors,s.source,s.layer],[{c:[i]},profile,floors,source,layer])
  assert.match(sitePlace(s).alias,/합정동/)
  assert.deepEqual(walk[i],raw.buildings[i][0])
 }
})

test('망원정 보정 지형은 15 m 등고선과 표고점을 따르고 수관이 마당을 비워 둔다',async()=>{
 const {crowns}=await import('../scripts/mangwonjeong.js')
 const {inside}=await import('../src/geography.js')
 const d=JSON.parse(readFileSync('dist/map.json'))
 const y=(x,z)=>elevation(d.terrain,x,z)
 for(const [x,z,h] of [[76.19,595.24,15],[109.4,622.69,15],[118.88,626.76,15],[26.53,564.34,14.4],[104.51,524.24,11.02]])
  assert(Math.abs(y(x,z)-h)<.3)
 assert(y(92.65,590.67)>y(110.2,575.7)+3)
 const garden=d.areas.find(([p,k])=>k==='garden'&&inside([92.65,590.67],p))[0]
 assert.deepEqual(d.trees.filter(t=>inside(t,garden)),crowns)
 for(const t of crowns){
  assert(!d.buildings.some(([p])=>inside(t,p)))
  assert(t[2]>2&&t[2]<6)
 }
})

test('동교로8안길 경수빌딩과 이웃 네 동은 각자의 대장과 검색 주소를 쓴다',()=>{
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 const raw=JSON.parse(readFileSync('public/map.json')).buildings
 const tsv=readFileSync('scripts/local-sites.tsv','utf8').trim().split('\n').map(row=>row.split('\t'))
 for(const [i,no,reg] of [[328,'35-1','10151100275603'],[2060,'39-1','10151100275563'],
  [2127,'35','1015124671'],[4797,'31','1015124215'],[4261,'41','10151100194572']]){
  const s=localSites.find(s=>s.rows.c?.includes(i))
  assert.equal(tsv.find(r=>r[1]==='c:'+i)[2],reg)
  assert.equal(s.address,'마포구 동교로8안길 '+no)
  assert.deepEqual([s.source,s.floors,s.height],['register',raw[i][1],raw[i][3]])
  assert.deepEqual(walk[i],raw[i][0])
  assert.match(sitePlace(s).alias,/합정동/)
 }
})

test('망원로2길 75 한서교회 A동만 교체하고 탑의 창을 대장 층수에 더하지 않는다',()=>{
 const s=localSites.find(s=>s.id==='local-33875703')
 const read=suffix=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/c'+suffix+'.bin')))
 const low=read('').map(row=>row[5])
 const mid=Array.from({length:4},(_,i)=>read('-m'+i)).flat().flatMap(p=>p.houses.map(row=>row[0]))
 const high=Array.from({length:16},(_,i)=>read('-'+i)).flatMap(p=>p.buildingRows)
 for(const rows of [low,mid,high])assert(!rows.includes(4454))
 assert.equal(high.filter(i=>i===1398).length,1)
 assert.deepEqual([s.rows,s.profile,s.floors,s.layer,s.source],[{c:[4454]},'hanseo',3,'other','estimate'])
 assert.match(sitePlace(s).alias,/한서감리교회/)
 const map=JSON.parse(readFileSync('public/map.json'))
 const d=JSON.parse(readFileSync('dist/map.json'))
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 for(const i of [4454,1398]){
  assert.deepEqual(walk[i],map.buildings[i][0])
  assert.deepEqual(d.buildings[i],map.buildings[i])
 }
 assert(!s.rows.c.includes(1398))
 assert.equal(map.buildings[4454][3],null)
})

test('카페꼼마는 포은로 49의 한 동을 유지하고 두 층마다 한 칸씩 후퇴한다',async()=>{
 const {makeLandmark}=await import('../src/landmarks.js')
 const s=localSites.find(v=>v.id==='local-34151108')
 assert.deepEqual([s.rows,s.name,s.layer,s.floors,s.height,s.source],
  [{c:[5195]},'카페꼼마 합정점','business',6,24.31,'register'])
 assert.match(sitePlace(s).alias,/까페 콤마 합정점/)
 const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-walk.bin')))
 const raw=JSON.parse(readFileSync('public/map.json')).buildings
 for(const i of [5195,1572])assert.deepEqual(walk[i],raw[i][0])
 const theta=s.angle*Math.PI/180
 for(const level of [1,1.5,2,3]){
  const m=makeLandmark(s,level)
  const pos=m.children[0].geometry.attributes.position
  const width=s.outline[2][0]-s.outline[3][0]
  for(const tier of [0,1,2]){
   const top=(tier+1)*s.height/3
   let left=Infinity
   for(let i=0;i<pos.count;i++)if(Math.abs(pos.getY(i)-top)<.001)
    left=Math.min(left,pos.getX(i)*Math.cos(theta)+pos.getZ(i)*Math.sin(theta))
   assert(Math.abs(left-(s.outline[3][0]+tier*width/6))<.01)
  }
  if(level>1)assert(m.userData.lamp)
 }
})

test('대림 103동의 지붕은 겨울에만 눈이 덮이고 원래 색으로 돌아온다',async()=>{
 const {makeLandmark,lightLandmark}=await import('../src/landmarks.js')
 const s=localSites.find(s=>s.profile==='daelim103')
 for(const level of [1,1.5,2,3]){
  const m=makeLandmark(s,level)
  const colors=m.children[0].geometry.attributes.color.array
  const original=colors.slice()
  lightLandmark(m,0,3)
  assert(colors.some((c,i)=>c>original[i]))
  lightLandmark(m,0,1)
  assert.deepEqual(colors,original)
 }
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {cityModel} from '../src/city.js'
import {drawCornerPanel,drawStorePanel,storePanel,storeBrands} from '../src/store-signs.js'
import {elevation,inside} from '../src/geography.js'
import {meters} from '../src/heights.js'
import {replacements} from '../src/landmark-sites.js'
import {buildingLayer,filterBuildings} from '../src/model-layers.js'
import signs from '../scripts/store-signs.json' with {type:'json'}

const tile=id=>JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/'+id)+'.json'))

test('편의점·카페·외식 간판은 확인한 건물의 해당 층 바깥쪽 한 칸에만 붙는다',()=>{
 const totals={},lines={},levels=[0,0,0]
 assert.equal(signs.gangnam.length,131)
 const localShops=new Set(JSON.parse(readFileSync('public/places.json')).map(r=>r.index))
 for(const row of signs.c)if(localShops.has(row[0]))assert.equal(row.length,7)
 assert(!signs.x2z2.some(([id])=>id===262),'63빌딩은 별도 모형')
 for(const [id,rows] of Object.entries(signs)){
  const d=tile(id),used=new Set(),special=replacements(id,d.buildings)
  assert.equal(Object.values(d.storeSigns).flat().length,rows.length)
  for(const [i,edge,bay,brand,floor,x,z,...bands] of rows){
   const house=d.buildings[i],p=house[0],f=house[1]||2
   assert(!house[6]&&!d.apartments?.[i]&&!special.has(house))
   const key=[i,floor||1,edge,bay].join(':')
   assert(!used.has(key))
   used.add(key)
   const ref=[edge,bay,brand,floor,...bands]
   assert.deepEqual(d.storeSigns[i].find(r=>r[2]===brand&&r[3]===floor),ref)
   const bottom=p.reduce((s,q)=>s+elevation(d.terrain,...q),0)/p.length-.35
   const rise=(meters(house)+.03)/f
   const panel=storePanel(p,ref,bottom,bottom+rise*f,f)
   const {cx,cz,nx,nz,width,y,height,start,end,span,row}=panel
   const [a,b]=p[edge],[u,v]=p[(edge+1)%p.length]
   assert(row>=0&&floor>=0&&floor<=f)
   assert(Math.hypot(cx-x,cz-z)<.008,id+':'+i)
   assert(inside([cx-.01*nx,cz-.01*nz],p)&&!inside([cx+.2*nx,cz+.2*nz],p))
   assert(width>2&&width<=4.2&&start>.11&&end<Math.hypot(u-a,v-b)-.11)
   if(bands.length){
    assert.equal(d.storeSigns[i].length,1)
    if(panel.path)assert.deepEqual([id,i,...bands],['c',1062,0,0,'corner'])
    else{
     assert.equal(bands.length,2)
     assert(bands.every(n=>Number.isInteger(n)&&n>=0))
     assert(span>=width+.44&&span<=16)
    }
    if(id!=='gangnam')lines[brand]=(lines[brand]||0)+1
   }else assert(Math.abs(span-width)<1e-6)
   assert(y-height/2>bottom+(panel.floor-1)*rise&&y+height/2<bottom+panel.floor*rise)
   assert(y-height/2-elevation(d.terrain,cx,cz)>1.65)
   if(id==='gangnam')continue
   totals[brand]=(totals[brand]||0)+1
   levels[Math.min(floor,2)]++
  }
 }
 assert.deepEqual(totals,{CU:2558,'7-ELEVEN':1674,GS25:2675,emart24:555,
  STARBUCKS:473,"McDonald's":92,LOTTERIA:162,'BURGER KING':111,KFC:81})
 assert.deepEqual(lines,{CU:2173,'7-ELEVEN':1419,GS25:2286,emart24:473,
  STARBUCKS:387,"McDonald's":77,LOTTERIA:133,'BURGER KING':86,KFC:63})
 assert.deepEqual(levels,[2888,5362,131])
})

test('망원 상세 청크에서 간판과 외벽의 선택 및 레이어가 일치한다',()=>{
 const d=tile('c'),seen={}
 for(let i=0;i<16;i++){
  const cell=JSON.parse(gunzipSync(readFileSync('dist/metro-data/c-'+i+'.bin')))
  for(const [j,rows] of Object.entries(cell.storeSigns||{})){
   const id=cell.buildingRows[j]
   assert(!seen[id])
   seen[id]=rows
  }
 }
 assert.deepEqual(seen,d.storeSigns)
 const ids=[1468,290,2276],buildings=ids.map(i=>d.buildings[i])
 const storeSigns=ids.map(i=>d.storeSigns[i])
 const boxes=[]
 const {city,ends}=cityModel({D:{buildings,roads:d.roads,storeSigns},h:()=>10,skirt:false,
  rand:()=>.9,pick:a=>a[0],boxFor:()=> (...args)=>boxes.push(args),mat:()=>({}),mesh:g=>g})
 assert(boxes.every(args=>args.every(Number.isFinite)))
 assert.equal(boxes.filter(b=>b[6]===0x253439).length,3)
 const layers=filterBuildings(city,0,ends,buildings.map(buildingLayer))
 const {finish,position,uv}=city.attributes
 assert(position.array.every(Number.isFinite))
 assert.equal(finish.array.filter(x=>x===-1).length,12)
 for(let j=0;j<3;j++){
  const face=ends[j]-1
  assert.equal(layers.pick(face),j)
  const vertex=city.index.getX(face*3)
  assert.equal(finish.getX(vertex),-1)
  assert.equal(Math.floor((1-uv.getY(vertex))*storeBrands.length),j)
 }
 layers.apply({business:false})
 assert.equal(city.drawRange.count,0)
 layers.apply({business:true})
 assert.equal(city.drawRange.count,city.index.count)
})

test('방향이 반대인 외곽선과 긴 벽에서도 같은 방향과 층을 유지한다',()=>{
 const p=[[0,0],[80,0],[80,20],[0,20]]
 for(const [ring,bay] of [[p,1],[[p[1],p[0],p[3],p[2]],19]]){
  const r=storePanel(ring,[0,bay,'GS25',2],0,12,4)
  assert.equal(r.nz,-1)
  assert(Math.abs(r.cx-80/21*1.5)<1e-6)
  assert(r.y-r.height/2>3&&r.y+r.height/2<6&&r.width<80/21)
 }
})

test('도로 쪽 색띠를 연장해도 외곽 방향에 관계없이 로고 위치와 폭을 유지한다',()=>{
 const ring=[[0,0],[15.2,0],[15.2,10],[0,10]]
 for(const [p,bay,before,after] of [[ring,1,380,180],[[ring[1],ring[0],ring[3],ring[2]],2,180,380]]){
  const ref=[0,bay,'CU',1,before,after]
  const panel=storePanel(p,ref,0,9,3)
  const points=[],boxes=[]
  drawStorePanel(panel,(...b)=>boxes.push(b),(...v)=>points.push(v))
  assert.equal(points.length,4)
  assert.equal(boxes.length,1)
  const [left,,right]=points
  assert(left[4]<0&&right[4]>1)
  const metres=(right[0]-left[0])/(right[4]-left[4])
  assert(Math.abs(Math.abs(metres)-panel.width)<1e-6)
  assert(Math.abs(left[0]+(.5-left[4])*metres-panel.cx)<1e-6)
  assert(Math.abs(boxes[0][0]-(left[0]+right[0])/2)<1e-6)
  assert(Math.abs(panel.span-panel.width-5.6)<1e-6)
  const shared=storePanel(p,ref,0,9,3,false)
  assert(Math.abs(shared.span-shared.width)<1e-6)
 }
})

test('망원 CU는 모서리 출입구 중앙에 로고가 하나 있고 양쪽 도로에 색띠가 이어진다',()=>{
 const d=tile('c'),house=d.buildings[1062],p=house[0],refs=d.storeSigns[1062]
 const panel=storePanel(p,refs[0],0,6.5,2)
 assert.deepEqual(panel.edges,[2,3,4])
 const faces=[]
 drawCornerPanel(panel,(lit,vertices)=>{
  assert(vertices.flat().every(Number.isFinite))
  if(lit)faces.push(vertices)
 })
 const logos=faces.filter(([a,,b])=>(a[4]-.5)*(b[4]-.5)<0)
 assert.equal(logos.length,1)
 const [a,,b]=logos[0]
 for(const [i,axis] of [[0,0],[2,1]]){
  const center=(p[3][axis]+p[4][axis])/2
  assert(Math.abs((a[i]+b[i])/2-center-.25*[panel.nx,panel.nz][axis])<1e-6)
 }
 for(const face of faces)if(face!==logos[0]){
  assert(face.every(v=>v[4]<=.125)||face.every(v=>v[4]>=.875))
 }
 for(let i=1;i<faces.length;i++)assert.deepEqual(faces[i-1][2].slice(0,3),faces[i][1].slice(0,3))
 const boxes=[]
 const {city,ends}=cityModel({D:{buildings:[house],roads:d.roads,storeSigns:[refs]},h:()=>10,
  skirt:false,rand:()=>.9,pick:a=>a[0],boxFor:()=> (...args)=>boxes.push(args),mat:()=>({}),mesh:g=>g})
 assert(!boxes.some(b=>b[4]===.24||b[5]===.72))
 assert.equal(city.attributes.finish.array.filter(x=>x===-1).length,faces.length*4)
 const layers=filterBuildings(city,0,ends,['business'])
 assert.equal(layers.pick(ends[0]-1),0)
 layers.apply({business:false})
 assert.equal(city.drawRange.count,0)
})

test('아홉 브랜드의 일반 간판과 모서리 간판은 각자 지정된 무늬만 사용한다',()=>{
 const ring=[[0,0],[0,6],[4,10],[10,10],[10,0]]
 assert.equal(new Set(storeBrands).size,9)
 for(const [row,brand] of storeBrands.entries()){
  const ref=[1,0,brand,1],points=[]
  drawStorePanel(storePanel(ring,ref,0,9,3),()=>{},(...p)=>points.push(p))
  drawCornerPanel(storePanel(ring,[...ref,0,0,'corner'],0,9,3),(lit,v)=>{if(lit)points.push(...v)})
  assert(points.length>4)
  for(const p of points)assert.equal(Math.floor((1-p[5])*storeBrands.length),row)
 }
})

test('한 층을 공유하는 서로 다른 점포는 간판과 차양을 겹치지 않는다',()=>{
 const ring=[[1,0],[1,6],[20,6],[20,0]],house=[ring,2,'벽돌구조',6.5,'판매시설']
 const refs=[[1,3,'STARBUCKS',0],[1,1,'emart24',1]]
 const boxes=[]
 const {city}=cityModel({D:{buildings:[house],roads:[],storeSigns:[refs]},h:()=>10,skirt:false,
  rand:()=>.9,pick:a=>a[0],mat:()=>({}),mesh:g=>g,boxFor:()=> (...args)=>boxes.push(args)})
 const panels=boxes.filter(b=>b[6]===0x253439)
 const awnings=boxes.filter(b=>b[5]===.72)
 assert.equal(panels.length,2)
 assert.equal(awnings.length,3)
 for(const [x,,,w] of panels)for(const [a,,,b] of awnings)assert(Math.abs(x-a)>(w+b)/2)
 assert.equal(city.attributes.finish.array.filter(n=>n===-1).length,8)
})

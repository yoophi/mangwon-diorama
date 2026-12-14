import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {cityModel} from '../src/city.js'
import {storePanel} from '../src/store-signs.js'
import {elevation,inside} from '../src/geography.js'
import {meters} from '../src/heights.js'
import {replacements} from '../src/landmark-sites.js'
import {buildingLayer,filterBuildings} from '../src/model-layers.js'
import signs from '../scripts/store-signs.json' with {type:'json'}

const tile=id=>JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/'+id)+'.json'))

test('편의점 간판은 확인한 건물의 해당 층 바깥쪽 한 칸에만 붙는다',()=>{
 const totals={},levels=[0,0,0]
 assert.equal(signs.gangnam.length,103)
 assert(!signs.x2z2.some(([id])=>id===262),'63빌딩은 별도 모형')
 for(const [id,rows] of Object.entries(signs)){
  const d=tile(id),used=new Set(),special=replacements(id,d.buildings)
  assert.equal(Object.values(d.storeSigns).flat().length,rows.length)
  for(const [i,edge,bay,brand,floor,x,z] of rows){
   const house=d.buildings[i],p=house[0],f=house[1]||2
   assert(!house[6]&&!d.apartments?.[i]&&!special.has(house))
   const key=i+':'+(floor||1)
   assert(!used.has(key))
   used.add(key)
   const ref=[edge,bay,brand,floor]
   assert.deepEqual(d.storeSigns[i].find(r=>r[3]===floor),ref)
   const bottom=p.reduce((s,q)=>s+elevation(d.terrain,...q),0)/p.length-.35
   const rise=(meters(house)+.03)/f
   const panel=storePanel(p,ref,bottom,bottom+rise*f,f)
   const {cx,cz,nx,nz,width,y,height,along,row}=panel
   const [a,b]=p[edge],[u,v]=p[(edge+1)%p.length]
   assert(row>=0&&floor>=0&&floor<=f)
   assert(Math.hypot(cx-x,cz-z)<.008,id+':'+i)
   assert(inside([cx-.01*nx,cz-.01*nz],p)&&!inside([cx+.2*nx,cz+.2*nz],p))
   assert(width>2&&width<=4.2&&along>width/2&&along+width/2<Math.hypot(u-a,v-b))
   assert(y-height/2>bottom+(panel.floor-1)*rise&&y+height/2<bottom+panel.floor*rise)
   assert(y-height/2-elevation(d.terrain,cx,cz)>1.65)
   if(id==='gangnam')continue
   totals[brand]=(totals[brand]||0)+1
   levels[Math.min(floor,2)]++
  }
 }
 assert.deepEqual(totals,{CU:2558,'7-ELEVEN':1674,GS25:2675})
 assert.deepEqual(levels,[1913,4895,99])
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
 const ids=[1062,290,2276],buildings=ids.map(i=>d.buildings[i])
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
  assert.equal(Math.floor((1-uv.getY(vertex))*3),j)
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

import {ownersFor} from '../src/metro-stream.js'
import {replacements} from '../src/landmark-sites.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {regions} from '../src/regions.js'
import {boundaryOverlay,labelRegions} from '../src/metro-labels.js'
import {width,depth,fit,left,north,zoomLevel,modelWidth,thresholds,levels} from '../src/metro-grid.js'
test('서울 전경은 304개 구역의 실제 표고를 공유하며 모든 화면에 들어간다',()=>{
 const heights=readFileSync('dist/metro-height.bin')
 assert.equal(heights.length,305*257*2)
 for(const q of regions){
  const col=(q.x-left)/125,row=(q.z-north)/125
  assert.ok(heights.readUInt16LE(2*(row*305+col))<=8110)
 }
 for(const [w,h] of [[390,844],[1200,750],[844,390]]){
  const span=fit(w,h)
  assert.ok(span>width&&span*h/w>depth*Math.sin(.79)+600)
 }
})
import {at,encodePose,readPose,shift,minMapElevation,cityLink,cityOverview,right,south} from '../src/metro-grid.js'
test('구에서 서울 전체로 복귀할 때 중심과 각도를 고정하고 지형 전체를 화면 안에 담는다',()=>{
 for(const [w,h] of [[390,844],[844,390],[1280,800],[2560,1080]]){
  for(const [x,y,z] of [[-400,120,710],[20500,80,3600],[left,0,south],[right,640,north]]){
   for(const [a,e] of [[0,.88],[-1.35,minMapElevation],[2.14,1.5707],[Math.PI,.53]]){
    const link=cityLink({x,y,z,a,e,span:1200})
    const v=cityOverview(link.slice(2),w,h)
    assert.deepEqual([v.x,v.y,v.z],[x,y,z])
    assert.ok(Math.abs(a-v.a)<1e-7&&Math.abs(e-v.e)<1e-7)
    for(const u of [left,right])for(const b of [north,south])for(const high of [0,850]){
     const dx=u-x,dz=b-z
     const px=dx*Math.cos(a)-dz*Math.sin(a)
     const py=(dx*Math.sin(a)+dz*Math.cos(a))*Math.sin(e)+(y-high)*Math.cos(e)
     assert.ok(Math.abs(px)*2<v.span&&Math.abs(py)*2<v.span*h/w)
    }
   }
  }
 }
 for(const hash of ['#gu-11440','#city=0,0,0,1','#city=NaN,0,0,1,1','#city=0,0,0,1,0'])
  assert.equal(cityOverview(hash,1100,720),undefined)
})
test('지평선 기준 8° 시점은 공유 주소로 복원하고 그 아래 각도는 거부한다',()=>{
 assert.equal(minMapElevation*180/Math.PI,8)
 const view={x:11070,y:26.5,z:6535,a:0,e:minMapElevation,span:2000}
 const restored=readPose(encodePose(view))
 assert.ok(Math.abs(restored.e-view.e)<.000005)
 assert.equal(readPose(encodePose({...view,e:7.99*Math.PI/180})),undefined)
})
test('연속 시야를 주소로 복원하고 망원에서 동쪽 경계를 넘는다',()=>{
 const v={x:950,z:0,a:0,e:.7,span:3000,y:12}
 assert.deepEqual(readPose(encodePose(v)),v)
 assert.equal(readPose('#v=0,0,0,1,0,0'),undefined)
 assert.equal(at(v.x,0).id,'c')
 assert.equal(at(shift(v,51,0,1).x,0).id,'e')
 for(const q of regions)assert.equal(at(q.x,q.z),q)
})
import {gunzipSync} from 'node:zlib'
import {levelFor,manifest} from '../src/metro-stream.js'
test('화면별 전경은 줌 0이며 두 배 확대할 때마다 줌이 1 증가한다',()=>{
 for(const [w,h] of [[390,844],[1170,740],[1920,1080]]){
  const span=fit(w,h)
  assert.equal(zoomLevel(span,w,h),0)
  assert.equal(zoomLevel(span/4,w,h),2)
  assert.equal(zoomLevel(span*2,w,h),-1)
  assert.equal(modelWidth(w),w>1200?1200:w)
  for(const [i,m] of thresholds.entries()){
   const limit=zoomLevel(m*modelWidth(w),w,h)
   const lod=z=>levelFor(span/2**z/modelWidth(w))
   assert.equal(lod(limit-.01),levels[i])
   assert.equal(lod(limit+.01),levels[i+1])
  }
 }
})
test('상세도 전환 경계에서 작은 배율 변화로 모델을 반복 교체하지 않는다',()=>{
 assert.deepEqual([20,4,1,.2].map(m=>levelFor(m)),[0,1,2,3])
 assert.equal(levelFor(2.1,2),2)
 assert.equal(levelFor(1.9,1.5),1.5)
 assert.equal(levelFor(2.31,2),1.5)
 assert.equal(levelFor(3.5,1),1)
 assert.equal(levelFor(3.39,1),1.5)
 assert.equal(levelFor(4.5,1.5),1.5)
 assert.equal(levelFor(4.61,1.5),1)
})
test('망원과 홍대입구 32조각의 표고, 건물 소유권, 나무 수를 확인한다',()=>{
 const index=manifest(JSON.parse(readFileSync('dist/metro-data/index.json')))
 const read=p=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+p.id+'.bin')))
 const [a,b]=['c','e'].map(id=>{
  const q=index.find(q=>q.id===id)
  const parts=q.parts.map(read)
  const source=JSON.parse(readFileSync('dist/'+(id==='c'?'map':'tiles/e')+'.json'))
  assert.equal(parts.length,16)
  assert.equal(parts.reduce((n,p)=>n+p.trees.length,0),source.trees.length)
  const removed=replacements(id,source.buildings)
  const fragments=Object.values(source.apartments||{}).filter(a=>a.fragment)
  assert.equal(parts.reduce((n,p)=>n+p.buildings.length,0)+removed.size+fragments.length,source.buildings.length)
  for(const [i,p] of parts.entries()){
   if(i%4<3)assert.deepEqual(p.terrain.map(r=>r[32]),parts[i+1].terrain.map(r=>r[0]))
   if(i<12)assert.deepEqual(p.terrain[32],parts[i+4].terrain[0])
  }
  return parts
 })
 for(let i=0;i<16;i+=4)assert.deepEqual(a[i+3].terrain.map(r=>r[32]),b[i].terrain.map(r=>r[0]))
})
import {OrthographicCamera} from 'three'
import {candidates} from '../src/metro-stream.js'
test('가시 조각과 선행 준비 조각은 겹치지 않고 진행 방향을 우선한다',()=>{
 const index=manifest(JSON.parse(readFileSync('dist/metro-data/index.json')))
 const camera=new OrthographicCamera(-450,450,300,-300,1,30000)
 camera.position.set(1000,10000,0);camera.up.set(0,0,-1);camera.lookAt(1000,0,0);camera.updateMatrixWorld()
 const view={x:1000,z:0,span:900}
 const plan=x=>candidates(index,camera,view,2,{x,z:0},3)
 const east=plan(1600),west=plan(-1600)
 assert.deepEqual(east.visible,west.visible)
 assert.ok(east.visible.length>0&&east.near.length>0&&east.near.length<=3)
 assert.ok(east.near.every(p=>!east.visible.includes(p)))
 assert.ok(east.near[0].x>west.near[0].x)
})

test('서울 304개 구역에 저해상도 모델과 상세 4,864개 파일이 있고 주요 명소를 검색할 수 있다',()=>{
 const source=JSON.parse(readFileSync('dist/metro-data/index.json'))
 assert.deepEqual(source.map(q=>q.id),regions.map(q=>q.id))
 assert.equal(source.length,304)
 const read=(id,size)=>{
  const file=readFileSync('dist/metro-data/'+id+'.bin')
  assert.equal(file.length,size)
  assert.equal(file.readUInt16BE(0),0x1f8b)
  return file
 }
 const found=[]
 for(const q of source){
  read(q.id,q.size)
  assert.equal(q.cells.length,16)
  q.cells.forEach(([x,z,u,v,h,size],i)=>{
   assert.ok(x<u&&z<v&&h>0)
   const file=read(q.id+'-'+i,size)
   if(['x4z0','x2z2','x9z2','x5z-1','x-6z-8'].includes(q.id)){
    const data=JSON.parse(gunzipSync(file))
    if(data.lotte)found.push('롯데월드타워')
    if(data.golden)found.push('63빌딩')
    assert.equal(data.terrain.length,33)
   }
  })
 }
 assert.deepEqual(found.sort(),['63빌딩','롯데월드타워'])
 const names=source.flatMap(q=>q.places.map(p=>p[0]))
 for(const name of [...found,'서울월드컵경기장','남산서울타워'])assert.ok(names.includes(name))
})

test('서울 전경에는 25개 구 라벨을 제공하고 근접 화면에서는 선택한 구만 유지한다',()=>{
 const areas=labelRegions(0)
 assert.equal(areas.length,25)
 assert.equal(new Set(areas.map(q=>q.code)).size,25)
 assert.equal(labelRegions(2,areas[5])[0],areas[5])
 assert.equal(labelRegions(2,areas[5]).length,25)
 assert.deepEqual(labelRegions(3),[])
 assert.deepEqual(labelRegions(4,areas[5]),[areas[5]])
})

test('자치구 경계를 끄면 선택 정보가 남아 있어도 모든 선과 강조를 지운다',t=>{
 const paths=[]
 const document={createElementNS(){
  const path={setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
   classList:{toggle(k,v){path[k]=v}}}
  return path
 }}
 for(const [key,value] of Object.entries({document,innerWidth:1100,innerHeight:760})){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key)
  t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]})
  globalThis[key]=value
 }
 const render=boundaryOverlay({append:p=>paths.push(p)},()=>0)
 const view={x:0,y:0,z:0,a:0,e:.6,span:30000}
 const selected=labelRegions(0)[0]
 render(view,selected,true,false)
 assert.equal(paths.filter(p=>p.d).length,25)
 assert.equal(paths.filter(p=>p.active).length,1)
 render(view,selected,false,false)
 assert.ok(paths.every(p=>!p.d&&!p.active))
})

test('준비된 칸만 교체하고 지연·실패·역방향 이동 시 기존 소유자를 유지한다',()=>{
 const c={id:'c'},p={id:'c-0'},q={id:'c-1'}
 const coarse={mesh:{}},fine={mesh:{}}
 const cache=new Map([[c.id,coarse],[p.id,fine],[q.id,{worker:{}}]])
 const shown=ownersFor(new Map([[p,p],[q,q]]),cache,new Map([[p,coarse],[q,coarse]]))
 assert.equal(shown.get(p),fine)
 assert.equal(shown.get(q),coarse)
 cache.delete(c.id)
 const reversed=ownersFor(new Map([[p,c]]),cache,shown)
 assert.equal(reversed.get(p),fine)
 assert.equal(reversed.has(q),false)
})

import {middleGeometry} from '../src/metro-middle.js'
test('거리 윤곽은 1 km 묶음을 500 m 단위로 나누고 망원·홍대 대표 건물을 보존한다',()=>{
 const source=JSON.parse(readFileSync('dist/metro-data/index.json'))
 const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'.bin')))
 for(const id of ['c','e']){
  const tile=source.find(t=>t.id===id)
  assert.equal(tile.middle.length,4)
  assert.ok(tile.middle.reduce((n,s)=>n+s,0)<tile.cells.reduce((n,c)=>n+c[5],0)*.25)
  const parts=tile.middle.flatMap((_,i)=>read(id+'-m'+i))
  assert.equal(new Set(parts.map(d=>d.i)).size,16)
  const owners=new Map()
  for(const part of parts){
   assert.equal(part.terrain.length,17)
   for(const [uid] of part.houses){
    assert.ok(!owners.has(uid))
    owners.set(uid,part.i)
   }
   middleGeometry(part)
   assert.ok(part.city.attributes.position[0].every(Number.isFinite))
   assert.equal(part.city.index.length,3*(part.city.ends.at(-1)||0))
  }
  for(const [,,,,i,uid] of read(id))assert.equal(owners.get(uid),i)
 }
})

import {transitionCells,alignEdges} from '../src/metro-transition.js'
import {PlaneGeometry} from 'three'
test('중간 단계 교체는 동시 한도를 지키며 역방향으로 이어지고 동작 줄이기에서 즉시 끝난다',()=>{
 const cells=v=>new Map([[1,v],[2,v]]),fades=new Map()
 const shown=cells('mid')
 assert.equal(transitionCells(cells('low'),shown,fades,100,1),1)
 assert.equal(shown.get(2),'low')
 assert.equal(transitionCells(shown,cells('low'),fades,150,1),0)
 assert.deepEqual(fades.get(1),{from:'mid',start:0,reverse:true})
 transitionCells(cells('low'),cells('low'),fades,200,1)
 assert.equal(fades.size,0)
 transitionCells(cells('low'),cells('mid'),fades,300,2)
 assert.equal(fades.size,2)
 const fine=cells('high')
 assert.equal(transitionCells(cells('mid'),fine,fades,325,0),0)
 assert.equal(fades.size,0)
 assert.deepEqual(fine,cells('high'))
})
test('상세 경계는 이웃의 중간 표고를 보간하고 이웃이 바뀌면 원래 표고를 복원한다',()=>{
 const floor=n=>({geometry:new PlaneGeometry(500,500,n,n).rotateX(-Math.PI/2)})
 const a={x:0,z:0},b={x:500,z:0},fine=floor(32),mid=floor(16)
 const pos=fine.geometry.attributes.position
 pos.setY(65,7)
 mid.geometry.attributes.position.setY(17,10)
 const floors=new Map([[a,fine],[b,mid]])
 alignEdges(floors,()=>0)
 assert.equal(pos.getY(65),5)
 assert.equal(pos.getY(98),10)
 floors.set(b,floor(32))
 alignEdges(floors,()=>0)
 assert.equal(pos.getY(65),7)
})

import {allocateCells} from '../src/metro-stream.js'
test('캐시 목표와 조각 한도에 맞춰 중심 상세, 같은 중간 묶음, 외곽 시가지 순으로 배정한다',()=>{
 const coarse={},pack={middle:true,cost:15},edge={middle:true,cost:10}
 const cells=[pack,pack,pack,edge].map(midPack=>({coarse,midPack,cost:45}))
 const mid=p=>p.midPack
 const plan=(max,packs,cap)=>allocateCells(cells,2,mid,max,packs,cap)
 assert.deepEqual([...plan(1,1,300).targets.values()],[cells[0],pack,pack,coarse])
 assert.equal(plan(4,2,100).reason,'캐시 목표')
 assert.deepEqual([...plan(4,2,100).targets.values()],[cells[0],pack,pack,edge])
 assert.deepEqual([...allocateCells(cells,1.5,p=>p.coarse,4,2,100).targets.values()],cells.map(()=>coarse))
})

test('서울 304구역 중간 모델의 전체 묶음과 칸 소유권, 총 압축 크기를 검증한다',()=>{
 const source=JSON.parse(readFileSync('dist/metro-data/index.json'))
 assert.deepEqual(source.map(t=>t.id),regions.map(q=>q.id))
 let bytes=0,full=0,landmarks=0
 const index=manifest(source)
 for(const [i,tile] of source.entries()){
  assert.equal(tile.middle.length,4)
  const cells=new Set(),buildings=new Set()
  for(const [j,size] of tile.middle.entries()){
   const id=tile.id+'-m'+j
   const blob=readFileSync('dist/metro-data/'+id+'.bin')
   assert.equal(blob.length,size)
   bytes+=size
   const parts=JSON.parse(gunzipSync(blob))
   assert.equal(parts.length,4)
   for(const d of parts){
    assert.equal(index[i].parts[d.i].midPack.id,id)
    cells.add(d.i)
    if(d.tower||d.lotte||d.arena||d.golden)landmarks++
    for(const [uid] of d.houses){
     assert.ok(!buildings.has(uid))
     buildings.add(uid)
    }
   }
  }
  assert.equal(cells.size,16)
  full+=tile.cells.reduce((s,c)=>s+c[5],0)
 }
 assert.equal(landmarks,4)
 assert.ok(bytes<full*.25)
})

test('중간 파일이 없으면 기존 1과 2 사이의 전환 여유를 적용한다',()=>{
 assert.equal(levelFor(1.89,1,false),1)
 assert.equal(levelFor(1.69,1,false),2)
 assert.equal(levelFor(2.29,2,false),2)
 assert.equal(levelFor(2.31,2,false),1)
})

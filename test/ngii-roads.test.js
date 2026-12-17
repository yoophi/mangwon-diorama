import {ngiiLanes} from '../src/tile-surfaces.js'
import {ngiiCandidates,roadPrompt} from '../src/road-prompt.js'

import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {regions} from '../src/regions.js'
import {matchRoad} from '../src/gps-direction.js'
import {partition,paintNgii} from '../src/ngii-roads.js'

test('국토지리정보원 도로의 폭을 고려해 500 m 경계 양쪽에 같은 선을 배치한다',()=>{
 const path=[[-20,-3],[40,-3]]
 const row=[path,10,'',true,'RDD000',2,'RDQ006','CSU001','A0020000000TEST']
 const cells=partition([row])
 assert.deepEqual(cells.flatMap((c,i)=>c.roads.length?[i]:[]),[5,6,9,10])
 assert.equal(cells[5].roads[0],cells[10].roads[0])
 const p=matchRoad([{region:{x:0,z:0},roadCell:cells[10]}],{x:2,z:1,heading:90})
 assert.equal(p.z,-3)
 assert.equal(p.level,0)
 assert.equal(row[8],'A0020000000TEST')
})

test('국토지리정보원 도로는 실제 RVWD로 그리며 비포장과 포장을 구분한다',()=>{
 const painted=[]
 const ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},
  stroke(){painted.push([this.lineWidth,this.strokeStyle])}}
 const roads=[['RDQ006',22.6],['RDQ005',2.8]].map(([p,w])=>[[[2,2],[3,5]],w,'',false,'RDD000',1,p,'CSU002','id'])
 paintNgii(ctx,partition(roads)[10])
 assert.deepEqual(painted.map(([w])=>w),[2.8,22.6])
 assert.notEqual(painted[0][1],painted[1][1])
})

const root='dist/ngii-roads/'
const local=existsSync(root+'report.json')
test('로컬 NGII 전체 타일의 좌표, 속성, 원본 식별자, 범위 및 중복 검사',{skip:!local},()=>{
 const report=JSON.parse(readFileSync(root+'report.json'))
 assert.equal(report.parts.length,8)
 assert.ok(report.parts.every(p=>p.epsg===5179))
 assert.equal(report.parts.reduce((n,p)=>n+p.seoul,0),report.seoul)
 assert.ok(report.seoul>500000)
 const ids=new Set()
 const load=id=>JSON.parse(gunzipSync(readFileSync(root+id+'.bin')))
 for(const q of regions){
  const rows=load(q.id)
  assert.ok(report.tiles[q.id].count>0)
  assert.equal(rows.length,report.tiles[q.id].packed)
  const local=new Set()
  for(const [p,w,name,one,kind,lanes,paving,median,uid] of rows){
   assert.ok(uid.startsWith('A002')&&!local.has(uid))
   assert.ok(p.length>=2&&p.every(([x,z])=>Number.isFinite(x)&&Number.isFinite(z)))
   assert.ok(p.some(([x,z])=>x!==p[0][0]||z!==p[0][1]))
   assert.ok(w>0&&w<200&&Number.isInteger(lanes)&&lanes>0)
   assert.ok(kind.startsWith('RDD')&&paving.startsWith('RDQ')&&median.startsWith('CSU'))
   assert.ok(!name.includes('�')&&typeof one==='boolean')
   ids.add(uid);local.add(uid)
  }
 }
 assert.equal(ids.size,report.grid)
 assert.ok(load('overview').every(([width,paths])=>width>0&&paths.length>0))
})

test('공공 도로 차로 방향과 제보는 같은 UFID에 결합하고 불일치 방향을 채택하지 않는다',()=>{
 const rows=[[[[-8,0],[12,0]],12,'',false,'RDD000',3,'RDQ006','CSU001','A002XYZ']]
 const links={A002XYZ:['123','456',['A',1,'망원로'],['B',2,'망원로']]}
 const pole=[0,0,1,0,[7],'P','A002XYZ']
 const crossing=[0,0,1,0,12,'C',4,'A002XYZ']
 const cells=partition(rows,{links,poles:[pole],crossings:[crossing]})
 assert.equal(cells.flatMap(c=>c.poles).length,1)
 assert.equal(cells.flatMap(c=>c.crossings).length,4)
 const row=cells[10].roads[0]
 assert.deepEqual(ngiiLanes(row).map(([k,x])=>[k,+x.toFixed(6)]),[['dash',-2],['median',2]])
 const [road]=ngiiCandidates({id:'c',x:0,z:0},rows,links,{x:0,z:0},2)
 const text=roadPrompt({ngii:true,road,point:{x:0,y:0,z:0},pose:'#v=1'},'폭','')
 assert.match(text,/UFID A002XYZ/)
 assert.match(text,/망원로/)
 assert.match(text,/정방향 123/)
 assert.doesNotMatch(text,/OSM|road-changes|public\/map/)
 links.A002XYZ[2][1]=2
 assert.deepEqual(ngiiLanes(row).map(r=>r[0]),['dash','dash'])
})

test('NGII 부가 자료 304구역을 원본 UFID, 지주 및 횡단보도 관리번호와 전수 대조한다',
 {skip:!existsSync(root+'details/report.json')},()=>{
 const report=JSON.parse(readFileSync(root+'details/report.json'))
 const all=new Set(),cross=new Set(),poles=new Set(),coords=new Set(),refs=new Set()
 const topis=new Set(),its=new Set()
 const load=id=>JSON.parse(gunzipSync(readFileSync(root+id+'.bin')))
 for(const q of regions){
  const {crossings,links,poles:signals}=load('details/'+q.id)
  const ids=new Set(load(q.id).map(r=>r[8]))
  for(const uid of ids)all.add(uid)
  for(const [uid,[a,b,forward,reverse]] of Object.entries(links)){
   assert.ok(ids.has(uid))
   for(const id of [a,b])if(id)topis.add(id)
   for(const link of [forward,reverse])if(link)its.add(link[0])
  }
  for(const [x,z,c,s,w,id,span,uid] of crossings){
   assert.ok(Number.isFinite(x+z)&&Math.abs(Math.hypot(c,s)-1)<.001&&w>0&&span>0)
   cross.add(id);refs.add(uid)
  }
  for(const [x,z,c,s,kinds,id,uid] of signals){
   assert.ok(x>=-1000&&x<1000&&z>=-1000&&z<1000&&Math.abs(Math.hypot(c,s)-1)<.001)
   assert.ok(kinds.length&&!poles.has(id))
   poles.add(id);refs.add(uid)
   coords.add([Math.round(100*(x+q.x)),Math.round(100*(z+q.z))].join())
  }
 }
 for(const uid of refs)assert.ok(all.has(uid))
 assert.equal(cross.size,report.crossings.placed)
 assert.equal(poles.size,report.signals.placed)
 assert.equal(coords.size,poles.size)
 assert.equal(topis.size,report.topis.links)
 assert.equal(its.size,report.its.links)
})

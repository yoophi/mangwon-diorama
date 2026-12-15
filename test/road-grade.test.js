import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {at} from '../src/metro-grid.js'
import {pavementHeight} from '../src/metro-markings.js'
import {riverSites} from '../src/han-crossings.js'
import {applySections} from '../scripts/road-sections.js'
import {gradeRoads,roadSegments} from '../scripts/road-grade.js'

const cols=25,step=15.625,center=12
const grid=fn=>Float32Array.from({length:cols*cols},(_,i)=>fn(i%cols-center,Math.floor(i/cols)-center))
const options=()=>({cols,step,left:-center*step,north:-center*step,
 buildings:grid(()=>0),wood:grid(()=>0),water:grid(()=>0)})
const east=[-160,0,160,0,13],south=[0,-140,0,140,12]

test('지상 차도만 보정하고 보행로·계단·교량과 원본 선형은 보존한다',()=>{
 const s=riverSites.find(s=>s.id==='hangang'),q=at(4755,4412)
 const local=t=>{const [x,z]=s.line.at(t);return [x-q.x,z-q.z]}
 const line=[[0,0],[0,0],[20,0]]
 const roads=[[[local(700),local(810)],11],[line,6,'',false,'footway'],
  [line,6,'',false,'steps'],[line,3.5],[line,6,'',false,'secondary']]
 const copy=structuredClone(roads)
 assert.deepEqual([...roadSegments(q,roads)],[q.x,q.z,q.x+20,q.z,6])
 assert.deepEqual(roads,copy)
})

test('일정한 오르막은 유지하고 급격한 단차와 횡경사만 완화한다',()=>{
 const plane=grid(x=>40+x*1.5),h=plane.slice()
 gradeRoads(h,[east],options())
 assert.deepEqual(h,plane)
 const hill=grid((x,z)=>40+x*1.5+z*4+(x===0?8:0)),i=center*cols+center
 const mask=options()
 mask.water[i+5]=1
 mask.buildings[i-4]=1
 hill[i+5]+=6
 hill[i-4]+=6
 const old=hill.slice()
 gradeRoads(hill,[east],mask)
 assert.ok(hill[i]-40<3)
 assert.ok(Math.abs(hill[i+cols]-hill[i-cols])<2)
 assert.equal(hill[i+5],old[i+5])
 assert.ok(Math.abs(hill[i-4]-old[i-4])<=1.5)
 assert.equal(hill[i+4*cols],old[i+4*cols])
})

test('교차로와 구역 경계는 도로 순서와 분할에 관계없이 이어진다',()=>{
 const a=grid((x,z)=>12+Math.abs(x+z)*2),b=a.slice()
 gradeRoads(a,[east,south],options())
 gradeRoads(b,[south,[0,0,160,0,13],[-160,0,0,0,13]],options())
 for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<.1)
})

test('올림픽대로와 동부간선로 급경사 구간에서 구역과 서울 상세 차도의 높이가 일치한다',()=>{
 for(const [x,z,a,w] of [[3850,4202,1.276,13.4],[15327,-1260,2.718,10.2]]){
  const q=at(x,z),{terrain,roads}=JSON.parse(readFileSync('dist/tiles/'+q.id+'.json'))
  const source=JSON.parse(readFileSync('public/tiles/'+q.id+'.json'))
  applySections(q.id,{roads:source.roads,roadInfo:{}})
  assert.deepEqual(roads,source.roads)
  const chunks=new Map()
  function h(t,side=0){
   const u=x-q.x+t*Math.sin(a)+side*Math.cos(a),v=z-q.z+t*Math.cos(a)-side*Math.sin(a)
   const i=Math.floor((u+1000)/500),j=Math.floor((v+1000)/500),id=i+j*4
   if(!chunks.has(id)){
    const part=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+q.id+'-'+id+'.bin')))
    assert.deepEqual(part.terrain,terrain.slice(32*j,32*j+33).map(r=>r.slice(32*i,32*i+33)))
    chunks.set(id,part)
   }
   return pavementHeight(chunks.get(id),u,v)
  }
  for(let t=-64;t<=64;t+=8){
   assert.ok(Math.abs(h(t+16)-h(t))<.16*16)
   assert.ok(Math.abs(h(t,w/2)-h(t,-w/2))<.1*w)
  }
 }
})

test('비탈면 간선도로 보정이 옆 골목에 새로운 단차를 만들지 않는다',()=>{
 const h=grid((x,z)=>40+z*5),i=cols*center+center
 gradeRoads(h,[east,[-160,32,160,32,4.1]],options())
 assert.ok(h[i+cols]-h[i]<5)
 assert.ok(h[i+2*cols]-h[i+cols]<5.26)
})

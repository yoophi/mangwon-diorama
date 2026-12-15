import test from 'node:test'
import {exitPlaces} from '../src/station-exits.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3,Box3} from 'three'
import {sites,grounded} from '../src/landmark-sites.js'
import {makeLandmark} from '../src/landmarks.js'
import {tileTarget} from '../src/building-prompt.js'
import {elevation} from '../src/geography.js'

const complex=sites.filter(s=>s.jamsil)
const read=(root,id)=>JSON.parse(readFileSync(root+'/tiles/'+id+'.json'))
const east=read('dist','x8z2'),west=read('dist','x7z2')
const terrain=(x,z)=>x>=15000?elevation(east.terrain,x-16000,z-4000):elevation(west.terrain,x-14000,z-4000)

test('잠실 11개 원본 조각은 기존 레이어에서 10개 고유 모형으로 연결된다',()=>{
 assert.equal(complex.length,10)
 const ids={x7z2:[595,782,1153,1356,1576],x8z2:[1,2,112,113,231,411]}
 for(const [id,rows] of Object.entries(ids)){
  const data=read('public',id),target=id==='x7z2'?west:east
  for(const row of rows){
   const owners=sites.filter(s=>s.rows[id]?.includes(row))
   assert.equal(owners.length,1)
   const [s]=owners
   assert(s.jamsil)
   assert.equal(s.layer,id==='x8z2'&&[1,2,113].includes(row)?'business':'other')
   assert.deepEqual(data.buildings[row][0],target.buildings[row][0])
   assert.equal(tileTarget({id},row,data).id,s.id)
  }
 }
 assert.deepEqual(complex.find(s=>s.id==='large-34161470').rows,{x7z2:[1356]})
 assert.deepEqual(complex.find(s=>s.id==='tour-jamsilmain').rows,{x7z2:[1576],x8z2:[411]})
 assert.equal(west.anchors['tour-jamsilmain'],east.anchors['tour-jamsilmain'])
})

test('잠실 모형의 네 단계에서 기초가 지면에 닿고 두 경기장 잔디가 지형 위에 놓인다',()=>{
 for(const raw of complex){
  const s=grounded(raw,raw.tile==='x7z2'?west.anchors:east.anchors)
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level),point=new Vector3()
   assert(Math.abs(new Box3().setFromObject(group).max.y-s.ground-s.height)<.06,s.id)
   let found=false
   for(const mesh of group.children){
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
     point.fromBufferAttribute(p,i).add(group.position)
     if(point.y>s.ground-s.depth+.01)continue
     found=true
     assert(point.y<terrain(point.x,point.z),s.id)
    }
   }
   assert(found,s.id)
  }
  if(!['tour-jamsilmain','large-34161470'].includes(s.id))continue
  const baseball=s.profile==='stands',r=baseball?80:96
  for(let x=-r;x<=r;x+=2)for(let z=-r;z<=r;z+=2){
   if(x*x+z*z>r*r)continue
   const y=terrain(s.x+x-(baseball?5:0),s.z+z+(baseball?16:0))
   assert(y<s.ground+1,s.id)
  }
 }
})

test('종합운동장역 5번 출구 덮개와 남측 부속동은 도로 방향으로 이격된다',()=>{
 const gate=exitPlaces.find(p=>p.name==='종합운동장역 5번 출구')
 const s=complex.find(s=>s.id==='jamsil-34058478')
 const a=gate.angle*Math.PI/180,b=s.angle*Math.PI/180
 for(const [x,z] of s.outline){
  const dx=s.x-gate.x+x*Math.cos(b)-z*Math.sin(b)
  const dz=s.z-gate.z+x*Math.sin(b)+z*Math.cos(b)
  assert(-dx*Math.cos(a)-dz*Math.sin(a)>gate.coverLength+.3)
 }
})

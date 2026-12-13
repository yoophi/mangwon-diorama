import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {treeProfile,woodland} from '../src/trees.js'
import {frontage,facadeStyle} from '../src/facades.js'
import {lineHitsLabel} from '../src/local.js'

const read=name=>JSON.parse(readFileSync('dist/'+name+'.json'))
const {buildings,roads}=read('map')
const {junctions,paths}=read('markings')

test('포은로와 망원로 교차부의 중앙선, 가장자리, 연석은 차도 밖에서 끝난다',()=>{
 const ids=[460,471]
 assert.deepEqual(ids.map(i=>roads[i][2]),['포은로','망원로'])
 assert.ok(junctions.some(([,,connections])=>ids.every(i=>connections.includes(i))))
 for(const id of ids)for(const kind of ['center','edge','curb']){
  let nearest=Infinity
  for(const [road,type,p] of paths){
   if(road!==id||type!==kind)continue
   for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[X,Z]=p[i],dx=X-x,dz=Z-z
    const u=x-83.64,v=z+227.85
    const t=Math.max(0,Math.min(1,-(u*dx+v*dz)/(dx*dx+dz*dz)))
    nearest=Math.min(nearest,Math.hypot(u+t*dx,v+t*dz))
   }
  }
  assert.ok(nearest>4&&nearest<6.3,id+' '+kind+' '+nearest)
 }
})

test('일방통행에는 중앙선이 없고 점선 한 획은 3.6 m 이내다',()=>{
 for(const [i,kind,p] of paths){
  const [,width,,oneWay]=roads[i]
  assert.ok(width>=6&&p.length>=2)
  if(kind==='center')assert.ok(!oneWay)
  if(kind==='dash'){
   assert.ok(width>10)
   const length=p.slice(1).reduce((s,[x,z],j)=>s+Math.hypot(x-p[j][0],z-p[j][1]),0)
   assert.ok(length<=3.63)
  }
 }
})

test('가로수 위치와 이격 한도를 지키고 수종 미상과 생략 대상을 구별한다',()=>{
 const caps=read('canopy')
 const rows=read('trees').map(([x,z,name],i)=>{
  const p=treeProfile(x,z,1.25,name,caps[i])
  if(p){
   assert.ok(p.radius<=(caps[i]??5.8))
   assert.deepEqual(p,treeProfile(x,z,1.25,name,caps[i]))
  }
  return p
 })
 assert.equal(rows.filter(p=>!p).length,7)
 assert.equal(rows.filter(p=>p&&!p.deciduous).length,29)
})

test('겨울에도 가지는 남고 등록된 낙엽수만 잎이 사라진다',()=>{
 const meshes=[]
 const forest=woodland({h:()=>0,mat:()=>null,inst:g=>{
  const m={count:0,geometry:g,instanceMatrix:{}}
  meshes.push(m)
  return m
 },put:m=>m.count++})
 forest.tree(0,0,1,'은행나무')
 forest.tree(1,1,1,'기타')
 forest.tree(2,2)
 for(const [span,k,expected] of [[50,0,[0,0,3,3]],[50,3,[0,0,3,2]],[940,3,[3,2,0,0]],[940,0,[3,3,0,0]]]){
  assert.ok(forest.update(0,0,span,k))
  assert.deepEqual(meshes.map(m=>m.count),expected)
  assert.ok(!forest.update(1,1,span,k))
 }
 for(const {geometry} of meshes){
  const v=geometry.attributes.position
  for(let i=0;i<v.count;i++)assert.ok(Math.hypot(v.getX(i),v.getZ(i))<=1.00001)
 }
})

test('층수와 관계없이 용도를 반영하고 도로를 등진 벽에는 점포를 두지 않는다',()=>{
 const tall=buildings.filter(b=>b[1]>7&&b[4]!=='공동주택')
 assert.equal(tall.length,39)
 for(const b of tall)assert.notEqual(facadeStyle(b[4],b[2]),5)
 assert.equal(facadeStyle('공동주택',''),5)
 assert.equal(facadeStyle('업무시설',''),6)
 assert.equal(facadeStyle('','벽돌'),3)
 const faces=frontage([[[[-10,7],[10,7]],8,'',false,'secondary']])
 assert.ok(faces([-3,0],[3,0]))
 assert.ok(!faces([3,0],[-3,0]))
 assert.ok(!faces([0,0],[0,6]))
})

test('라벨 연결선은 다른 이름표의 사각형을 피한다',()=>{
 const label=[212,441,84]
 assert.ok(lineHitsLabel([214,318,84,214,422],label))
 assert.ok(!lineHitsLabel([110,318,84,146,422],label))
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {PlaneGeometry} from 'three'
import {appendWalls,educationIndex} from '../src/education-layer.js'
import data from '../src/education-areas.json' with {type:'json'}
import {inside} from '../src/geography.js'

const index=educationIndex(data)
function distance([x,z],[a,b],[c,d]){
 const dx=c-a,dz=d-b,t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 return Math.hypot(x-a-t*dx,z-b-t*dz)
}

test('교육기관 경계를 500 m 칸으로 나누어도 연결 길이와 출입구 틈을 유지한다',()=>{
 const walls=[...index.cells.values()].flatMap(c=>c.walls)
 const near=p=>walls.reduce((n,[a,b])=>Math.min(n,distance(p,a,b)),Infinity)
 const length=lines=>lines.reduce((s,points)=>s+points.slice(1).reduce((n,[x,z],i)=>
  n+Math.hypot(x-points[i][0],z-points[i][1]),0),0)
 assert.ok(Math.abs(length(walls)-length(data.edges))<.001)
 for(const p of [[4408.89,1074.78],[4534.88,1081.37], // 서울공덕초 후문·정문
  [15397.16,4396.58],[15538.71,4338.60], // 신천중 정문·후문
  [-575.53,1845.45], // 한강미디어고 정문
  [20151.33,4158.85],[20184.98,3785.51], // 한국체대 정문·후문
  [-51.8,-254.5]]){ // 서울동교초 남문
  const gap=near(p)
  assert.ok(gap>=2.5&&gap<12,p+' gap '+gap)
 }
 assert.ok(near([-88.6,-247.6])<1)
 assert.ok(data.areas.some(r=>inside([-70,-280],r[0])))
})

test('칸 경계가 부지 내부를 통과해도 새로운 울타리를 만들지 않는다',()=>{
 const ring=[[-10,5],[10,5],[10,20],[-10,20],[-10,5]]
 const {cells}=educationIndex({areas:[[ring]],edges:[ring]})
 assert.equal(cells.size,2)
 for(const cell of cells.values()){
  assert.deepEqual(cell.areas,[[ring]])
  assert.deepEqual(cell.edges,[ring])
  assert.ok(cell.walls.every(([[x],[u]])=>x*u>=0&&(x||u)))
 }
})

test('벽이 평지와 경사면의 삼각형을 따라 정확히 1 m 올라간다',()=>{
 const g=new PlaneGeometry(500,500,2,2)
 const pos=g.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,i===4?60:10)
 const v=[]
 appendWalls(v,[[[0,125],[500,125]]],g,0,0)
 assert.equal(v.length,4*18)
 assert.deepEqual([v[1],v[4],v[22],v[40],v[58]],[10,10,35,35,10])
 for(let i=0;i<v.length;i+=18){
  assert.equal(v[i+7]-v[i+1],1)
  assert.equal(v[i+16]-v[i+4],1)
 }
})

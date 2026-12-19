import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {boroughAt,boroughs,boroughPose,boroughLink,boroughView} from '../src/boroughs.js'
import {adjacentBoroughs} from '../src/borough-neighbors.js'
import {boroughHalls} from '../src/borough-sites.js'
import {regions} from '../src/regions.js'
import {assignment} from '../scripts/borough-buildings.js'
import {filterBorough,touches,crosses} from '../src/borough-filter.js'
import {left,right,north,south} from '../src/metro-grid.js'
const read=name=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+name+'.bin')))

test('구 전환 링크는 방위각·기울기·절대 배율만 전달하고 잘못된 값은 무시한다',()=>{
 const readView=link=>boroughView(new URL(link,'https://localhost/').searchParams)
 const view={a:-2.14,e:.4321,zoom:.058123}
 const table=boroughLink(null,{...view,x:50,y:10,z:-30})
 assert.deepEqual(readView(table+'#11440'),view)
 for(const q of boroughs)assert.deepEqual(readView(boroughLink(q,readView(table))),view)
 assert.equal(readView(boroughLink(boroughs[0])),undefined)
 for(const value of ['','0,1','0,1,0','0,1,-1','0,,1','4,1,1','0,2,1','NaN,1,1','0,1,Infinity'])
  assert.equal(readView('?view='+value),undefined)
})

test('25개 자치구의 코드와 구청·대표점, 월드 범위 및 구 전경을 대조한다',()=>{
 assert.equal(new Set(boroughs.map(q=>q.code)).size,25)
 assert.equal(boroughHalls.length,25)
 for(const h of boroughHalls)assert.ok(h.name.startsWith(boroughAt(h.x,h.z).name))
 for(const q of boroughs){
  assert.equal(boroughAt(q.x,q.z),q)
  assert.match(boroughLink(q),/atlas\.html\?gu=11\d{3}$/)
  assert.ok(q.left>=left&&q.right<=right&&q.north>=north&&q.south<=south)
  for(const [w,h] of [[390,844],[1440,900]]){
   const pose=boroughPose(q,w,h)
   assert.ok(pose.span>=q.right-q.left)
   assert.ok(pose.span*h/w>=(q.south-q.north)*Math.sin(pose.e))
  }
 }
 assert.equal(boroughAt(0,0).name,'마포구')
 assert.equal(boroughAt(left,north),undefined)
})

test('구 경계와 교차·접촉하거나 내부에 경계가 있는 건물을 제외한다',()=>{
 const p=[[0,0],[4,0],[4,4],[0,4]]
 for(const [a,b] of [[[-1,1],[6,1]],[[1,0],[3,0]],[[1,1],[3,2]],[[-1,-1],[0,0]]])
  assert.ok(touches(p,a,b))
 assert.ok(!touches(p,[-1,0],[-1,4]))
 const edges=[[[10,-10],[10,10]]]
 assert.ok(crosses(edges,0,0,34,31))
 assert.ok(!crosses(edges,0,0,4,4))
 const {owner}=assignment()
 assert.equal(owner(p),boroughAt(0,0).number)
 for(const q of boroughs){
  const [[x,z],[a,b]]=q.rings[0]
  const u=(x+a)/2,v=(z+b)/2
  assert.equal(owner(p.map(([i,j])=>[i-2+u,j-2+v])),0)
 }
})

test('인접 타일 한 조각이 다른 구에 속하면 연결 조각을 모두 제외한다',()=>{
 const {collect,finish}=assignment()
 const add=(id,x)=>collect({x:0,z:0,id},{buildings:[[[[0,0],[1,0],[x,1],[x,2]]]],joins:{0:{edges:[0]}}})
 add('a',1);add('b',20000)
 assert.deepEqual(finish(),{a:'A',b:'A'})
})

test('빌드 후 304개 타일의 행 수와 구 코드를 대조하고 세 모델 단계에서 동일하게 제외한다',()=>{
 const owners=read('boroughs'),themes=read('themes').rows
 assert.equal(Object.keys(owners).length,regions.length)
 for(const {id} of regions){
  assert.equal(owners[id].length,themes[id].length,id)
  assert.match(owners[id],/^[A-Z]*$/)
 }
 const codes='ABCBB',n=1
 assert.deepEqual(filterBorough([[0,0,0,0,0,1],[0,0,0,0,0,0]],true,false,codes,n).map(r=>r[5]),[1])
 const [mid]=filterBorough([{houses:[[1],[2],[3]],finishes:[10,20,30]}],false,true,codes,n)
 assert.deepEqual(mid,{houses:[[1],[3]],finishes:[10,30]})
 const fine=filterBorough({buildingRows:[0,2,3,4],buildings:['a','b','c','d'],storeSigns:{1:'outside',3:'inside'},specialRow:0,arena:{}},false,false,codes,n)
 assert.deepEqual(fine,{buildingRows:[3,4],buildings:['c','d'],storeSigns:{1:'inside'},specialRow:0})
})

test('구 디오라마는 경계 선분을 공유하는 서울의 인접 구만 양방향으로 연결한다',()=>{
 const graph=new Map(boroughs.map(q=>[q,adjacentBoroughs(q)]))
 let count=0
 for(const [q,neighbors] of graph){
  assert.ok(neighbors.length>0&&!neighbors.includes(q))
  assert.equal(new Set(neighbors).size,neighbors.length)
  for(const other of neighbors)assert.ok(graph.get(other).includes(q))
  count+=neighbors.length
 }
 assert.equal(count,104)
 assert.deepEqual(graph.get(boroughAt(0,0)).map(q=>q.name),['강서구','서대문구','영등포구','용산구','은평구','중구'])
 const square=(x,y)=>({rings:[[[x,y],[x+1,y],[x+1,y+1],[x,y+1]]]})
 const a=square(0,0),b=square(-1,0),corner=square(1,1)
 assert.deepEqual(adjacentBoroughs(a,[a,b,corner]),[b])
})

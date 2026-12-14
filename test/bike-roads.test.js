import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bikeNetwork,bikePlaces,drawBikes} from '../src/bike-roads.js'
import {left,right,north,south} from '../src/metro-grid.js'

const bytes=readFileSync('src/bike-lines.json')
const rows=JSON.parse(bytes)
const groups=bikeNetwork(rows)

test('자전거도로는 실제 꺾임점을 유지하고 검색 지점 22곳은 노선 위에 있다',()=>{
 assert.deepEqual(readFileSync('dist/bike-lines.json'),bytes)
 const points=new Set()
 for(const [rank,id,...path] of rows){
  assert.ok(rank>=0&&rank<=3&&id>0)
  assert.ok(path.length>=4&&path.length%2===0)
  for(let j=0;j<path.length;j+=2){
   const x=path[j]/10,z=path[j+1]/10
   assert.ok(x>=left&&x<=right&&z>=north&&z<=south)
   points.add(x+','+z)
  }
 }
 assert.equal(new Set(bikePlaces.map(q=>q.name)).size,22)
 for(const q of bikePlaces)assert.ok(points.has(q.x+','+q.z),q.name)
 assert.ok(groups[0].some(l=>l.row[1]===392816791)) // 북단 망원
 assert.ok(groups[0].some(l=>l.row[1]===1386914392)) // 남단 여의도
 assert.ok(groups[0].some(l=>l.row[1]===596516315)) // 잠수교
 assert.ok(!rows.some(([,id])=>id===633535420||id===633535421))
})

test('도시 전경은 주요 노선을 남기고 확대하면 연결로가 보이며 화면 바깥 구간은 건너뛴다',()=>{
 const network=bikeNetwork([[0,1,0,0,100,100],[1,2,20,0,20,100],[2,3,30,0,30,100],[3,4,0,100,0,150],[0,5,7000,100,8000,100]])
 for(const [m,count] of [[50,3],[1,4],[.3,4]]){
  let moves=0,ends=0
  const ctx={moveTo(){moves++},lineTo(){ends++},beginPath(){},stroke(){},setLineDash(){}}
  drawBikes(ctx,network,m,{x0:0,z0:0,x1:20,z1:20})
  assert.equal(moves,count)
  assert.equal(ends,count)
 }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {addRoads,roadGraph,roadPlanner,traceRoads,driveConflicts} from '../src/drive-network.js'

const road=(id,path,width=12,one=false)=>[path,width,'',one,null,null,null,null,id]
function network(...rows){
 const roads=new Map()
 addRoads(roads,{x:0,z:0},rows)
 return roads
}

test('중복 타일, 좁은 도로, 일방통행을 제외하고 월드 좌표 끝점으로만 연결한다',()=>{
 const roads=network(road('a',[[0,0],[100,0]]),road('b',[[50,-50],[50,50]]),
  road('c',[[0,0],[50,-50]],7.9),road('d',[[0,0],[50,50]],15,true))
 addRoads(roads,{x:2000,z:0},[road('a',[[-2000,0],[-1900,0]]),road('e',[[-1900,0],[-1800,0]])])
 assert.equal(roads.size,3)
 const nodes=roadGraph(roads)
 assert.equal(nodes.size,5)
 assert.ok(traceRoads([nodes.get('0,0'),nodes.get('50,50')]).error)
 assert.deepEqual(traceRoads([nodes.get('0,0'),nodes.get('200,0')]).points,[[0,0],[100,0],[200,0]])
})

test('같은 도로 위 출발·경유·도착을 순서대로 투영하고 역방향에서도 굴곡을 유지한다',()=>{
 const points=[[0,0],[50,0],[50,60],[100,60]]
 const places=[[10,3],[47,30],[90,61]]
 for(const reverse of [false,true]){
  const route=roadPlanner(network(road('a',points)))(reverse?[...places].reverse():places)
  const expected=[[10,0],[50,0],[50,30],[50,60],[90,60]]
  assert.deepEqual(route.points,reverse?expected.reverse():expected)
  assert.deepEqual(route.marks,[0,2,4])
  assert.deepEqual(route.gaps,reverse?[1,3,3]:[3,3,1])
  assert.equal(route.segments.at(-1).until,140)
 }
})

test('경유지까지의 경로를 이어 붙이고 건물 간섭 도로만 제외하여 다시 찾는다',()=>{
 const find=roadPlanner(network(
  road('in',[[0,0],[100,0]]),road('direct',[[100,0],[200,0]]),
  road('alt',[[100,0],[100,20],[200,20],[200,0]]),road('out',[[200,0],[300,0]])))
 const places=[[30,0],[60,0],[270,0]],first=find(places)
 const buildings=[[[140,1],[160,1],[160,4],[140,4]]]
 const blocked=driveConflicts(first,buildings)
 assert.deepEqual([...blocked],['direct'])
 const next=find(places,blocked)
 assert.ok(next.segments.some(s=>s.id==='alt'))
 assert.equal(driveConflicts(next,buildings).size,0)
 assert.deepEqual(next.marks.map(i=>next.points[i]),places)
})

test('도로가 너무 멀거나 같은 위치에 연결되면 직선 주행으로 대체하지 않는다',()=>{
 const find=roadPlanner(network(road('a',[[0,0],[100,0]])))
 assert.match(find([[10,0],[40,300]]).error,/2번 지점/)
 assert.ok(find([[10,2],[10,3]]).error)
})

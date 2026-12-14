import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Matrix4,Vector3} from 'three'
import {giantModel} from '../src/walk-giant.js'
import {walkingRadius,obstacles,avoidBuildings,walkTiles} from '../src/walk-detour.js'
import {marketWalk,route} from '../src/walk-route.js'
import {courses} from '../src/walk-courses.js'

const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
const radius=walkingRadius(0)
const clear=obstacles([box(0,0,10,10)],radius)
function safe(path,free){
 for(let i=1;i<path.length;i++)assert.ok(free(path[i-1],path[i]))
}
test('경유지 사이의 얇은 벽과 모서리, 건물 내부와 외벽 여유 폭을 검사한다',()=>{
 assert.ok(!clear([5,5]))
 assert.ok(!clear([-5,-5],[15,15]))
 assert.ok(!clear([-5,-1],[15,-1]))
 assert.ok(!clear([-1,-.4]))
 assert.ok(clear([-5,-1.2],[15,-1.2]))
 assert.ok(!obstacles([box(23,-1,23.01,1)],radius)([-900,0],[900,0]))
})
test('왕복 우회선과 원래의 경유지 번호를 분리하고 건물 안에 찍힌 점을 보정한다',()=>{
 const points=[[-5,5],[15,5],[25,5]]
 const {path,marks,adjusted}=avoidBuildings(points,clear,radius)
 assert.ok(adjusted&&path.length>3)
 assert.deepEqual(marks.map(i=>path[i]),points)
 safe(path,clear)
 const trail=route(path,marks)
 assert.equal(trail.sample(8).next,1)
 assert.equal(trail.sample(8,1.6,true).next,0)
 assert.equal(trail.sample(trail.stops[1]).next,2)
 const inside=avoidBuildings([[5,5],[20,0]],clear,radius)
 assert.ok(inside.adjusted)
 safe(inside.path,clear)
})
test('거대괴물의 키에 따라 좁은 길을 막고 탈출할 수 없는 경우 관통하지 않는다',()=>{
 const walls=[box(-20,-7,20,-2),box(-20,2,20,7)]
 assert.ok(obstacles(walls,radius)([0,0]))
 for(const h of [10,30,150])assert.ok(!obstacles(walls,walkingRadius(h))([0,0]))
 const enclosed=obstacles([...walls,box(-8,-4,-5,4),box(5,-4,8,4)],radius)
 assert.equal(avoidBuildings([[0,0],[50,0]],enclosed,radius),undefined)
})
test('경로가 통과하는 구역과 경계 건너편의 건물도 포함한다',()=>{
 assert.ok(walkTiles([[-2100,0],[2100,0]],radius).some(q=>q.id==='c'))
 assert.ok(walkTiles([[999,0],[999,20]],radius).some(q=>q.id==='e'))
})
function baked(points){
 const polygons=[]
 for(const {x,z,id} of walkTiles(points,radius)){
  const shapes=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'-walk.bin')))
  for(const p of shapes)polygons.push(p.map(([u,v])=>[x+u,z+v]))
 }
 return obstacles(polygons,radius)
}
test('망원동 실제 숙박시설과 공동주택 내부에 지정한 두 지점을 건물 밖으로 옮겨 연결한다',()=>{
 const points=[[-46.85,161.61],[-84.88,69.25]]
 const free=baked(points)
 assert.ok(points.every(p=>!free(p)))
 const result=avoidBuildings(points,free,radius)
 assert.ok(result?.adjusted)
 safe(result.path,free)
})
test('추천 산책 전 코스와 망원시장 예시는 사람 모드에서 변경 없이 통과한다',()=>{
 for(const {id,points} of [...courses,{id:'market',points:marketWalk}]){
  const result=avoidBuildings(points,baked(points),radius)
  assert.equal(result?.adjusted,false,id)
 }
})

test('거대괴물 보행 한 주기 동안 발끝과 팔까지 충돌 반경 안에 있다',()=>{
 const model=giantModel(),matrix=new Matrix4(),point=new Vector3()
 model.resize(10)
 let reach=0
 for(let i=0;i<=72;i++){
  model.move(i*.1,true)
  model.body.updateMatrixWorld(true)
  model.body.traverse(o=>{
   if(!o.isInstancedMesh)return
   for(let j=0;j<o.count;j++){
    o.getMatrixAt(j,matrix)
    matrix.premultiply(o.matrixWorld)
    for(let k=0;k<8;k++){
     point.set((k&1)-.5,((k>>1)&1)-.5,((k>>2)&1)-.5).applyMatrix4(matrix)
     reach=Math.max(reach,Math.hypot(point.x,point.z))
    }
   }
  })
 }
 assert.ok(reach>3&&reach<walkingRadius(10))
})

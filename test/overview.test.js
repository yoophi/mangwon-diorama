import test from 'node:test'
import assert from 'node:assert/strict'
import {OrthographicCamera} from 'three'
import {home,homeSpan,pose,projectedSquare} from '../src/overview.js'

test('높이 0 m인 2 km 정사각형은 기울기와 방위각에 관계없이 평행사변형으로 투영된다',()=>{
 const camera=new OrthographicCamera(-1,1,1,-1,1,8000)
 for(const [w,h] of [[1512,806],[390,844],[756,806]]){
  for(const a of [-1.576,-1.495,-Math.PI/4,0,.28,Math.PI/2]){
   for(const e of [.16,.334,Math.PI/6,1.12,Math.PI/2-.0001]){
    pose(camera,[120,0,-70,a,e],2834,2834*h/w)
    const {corners,lengths}=projectedSquare(camera,w,h)
    for(const i of [0,1]){
     assert.ok(Math.abs(lengths[i]-lengths[i+2])<1e-8)
     // The diagonals must have the same midpoint on both screen axes.
     const [p,q,r,s]=corners.map(v=>v[i])
     assert.ok(Math.abs(p+r-q-s)<1e-8)
    }
    const area=Math.abs((corners[1][0]-corners[0][0])*(corners[3][1]-corners[0][1])-
     (corners[1][1]-corners[0][1])*(corners[3][0]-corners[0][0]))
    assert.ok(Math.abs(area-(2000*w/2834)**2*Math.sin(e))<1e-6)
   }
  }
 }
})

test('전경은 네 모서리가 화면에 들어오는 대칭 투영이다',()=>{
 const camera=new OrthographicCamera(-1,1,1,-1,1,8000)
 for(const [w,h] of [[1512,806],[390,844],[756,806]]){
  const width=homeSpan(w/h)
  pose(camera,home(),width,width*h/w)
  const {corners,lengths}=projectedSquare(camera,w,h)
  assert.ok(corners.every(([x,y])=>x>0&&x<w&&y>0&&y<h))
  assert.ok(Math.max(...lengths)-Math.min(...lengths)<1e-8)
 }
})

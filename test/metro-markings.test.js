import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tileMarkings} from '../src/tile-surfaces.js'
import {markingGeometry,pavementHeight,markingOpacity} from '../src/metro-markings.js'

test('퇴계로10길과 남대문시장10길 접속부 안으로 본선 표시가 이어지지 않는다',()=>{
 const {roads}=JSON.parse(readFileSync('public/tiles/x3z0.json'))
 const lines=tileMarkings(roads).paths.filter(([i,k])=>roads[i][2]==='퇴계로'&&k!=='paving')
 assert(lines.length>20)
 for(const [x,z] of [[748,-475.7],[751.9,-464.1]]){
  for(const [,,[[a,b],[u,v]]] of lines){
   const dx=u-a,dz=v-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
   assert(Math.hypot(a+t*dx-x,b+t*dz-z)>3)
  }
 }
})

test('선형 중간에 닿는 연결로만 자르고 도로가 투영된 교차점은 보존한다',()=>{
 const {paths}=tileMarkings([
  [[[-30,0],[30,0]],13,'',true,'primary'],
  [[[0,-1.2],[0,-12]],5.2,'',true,'residential'],
  [[[18,-12],[18,12]],5.2,'',true,'residential']
 ])
 const edges=paths.filter(([i,k])=>!i&&k==='edge')
 assert.equal(edges.length,4)
 assert(edges.every(([,,[[a],[b]]])=>a>2||b< -2))
 assert(edges.some(([,,[[a],[b]]])=>a<18&&b>18))
})

test('차선은 기울어진 지면 삼각형을 따르며 청크 모서리에 선을 남기지 않는다',()=>{
 const d={x:0,z:0,terrain:[[0,5],[10,40]],roads:[[[[-150,-150],[650,650]],13,'',false,'primary']]}
 assert.equal(pavementHeight(d,250,250),7.5)
 for(const g of markingGeometry(d)){
  const p=g.attributes.position
  assert(p.count>0)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   assert(x>=0&&x<=500&&z>=0&&z<=500)
   assert(Math.abs(p.getY(i)-pavementHeight(d,x,z)-.035)<.001)
   assert(Math.abs(x-z)<10)
  }
 }
})

test('상세 단계 경계 양쪽에 연석을 유지하며 점선부터 연속적으로 흐려진다',()=>{
 const [a,b]=[590,610].map(s=>markingOpacity(s,1440))
 assert.equal(a[0],1)
 assert.equal(b[0],1)
 assert(b[1]>0&&b[1]<a[1]&&a[1]-b[1]<.2)
 assert.deepEqual(markingOpacity(1700,1440),[0,0])
})

test('완만한 곡선의 양쪽 연석과 가장자리 선은 접선 교점에서 연결된다',()=>{
 const {paths}=tileMarkings([[[[0,0],[50,0],[95,10]],13,'',true,'primary']])
 for(const kind of ['curb','edge']){
  const lines=paths.filter(p=>p[1]===kind)
  assert.equal(lines.length,4)
  for(const i of [0,1]){
   const [x,z]=lines[i][2][1],[u,v]=lines[i+2][2][0]
   assert(Math.hypot(x-u,z-v)<1e-6)
  }
 }
})

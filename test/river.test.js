import {west,north,cols,rows,step} from '../src/han-grid.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {inside} from '../src/geography.js'
const read=id=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'.bin')))
test('망원한강공원 남쪽의 한강 라벨 아래가 중간·상세 모델에서 수면이다',()=>{
 for(const d of [read('c-12'),read('c-m2').find(p=>p.i===12)]){
  assert(d.areas.some(([poly,k])=>k==='water'&&inside([-655,640],poly)),'망원 한강 라벨 아래에 수면 없음')
 }
})
test('한강을 가로지르는 각 조각에서 양쪽 물과 공원 육지를 구분한다',()=>{
 for(const [x,z,expected] of [[-850,240,true],[-413,750,true],[30,944,true],[-200,400,false],[-924,-185,false]]){
  const i=Math.floor(x/500)+2,j=Math.floor(z/500)+2,k=i+4*j
  const pack=read('c-m'+(Math.floor(i/2)+2*Math.floor(j/2)))
  for(const d of [read('c-'+k),pack.find(p=>p.i===k)]){
   const hits=d.areas.filter(([poly,kind])=>kind==='water'&&inside([x,z],poly))
   assert.equal(hits.length,Number(expected),x+','+z)
  }
 }
})

const field=gunzipSync(readFileSync('dist/han.bin'))
function sample(x,z){
 const i=(Math.floor((x-west)/step)+cols*Math.floor((z-north)/step))*2
 return {shore:field[i]*2,angle:(field[i+1]-128)/80}
}
test('한강 물길은 양 끝과 밤섬 양편까지 이어지고 망원 육지와 수영장은 제외한다',()=>{
 assert.equal(field.length,cols*rows*2)
 for(const p of [[-12500,-7930],[2010,1350],[2300,2250],[7000,4960],[15000,3520],[23500,-3000]])
  assert.ok(sample(...p).shore>50,p.join())
 for(const p of [[-200,400],[-924,-185],[11500,0]])assert.equal(sample(...p).shore,0)
 assert.ok(sample(-655,640).angle>0)
 assert.ok(sample(23500,-3000).angle<0)
})
test('500 m 조각과 2 km 구역 경계에 인위적인 물가가 생기지 않는다',()=>{
 for(const [a,b] of [[[-1005,440],[-995,440]],[[0,995],[0,1005]],[[-505,730],[-495,730]]]){
  const left=sample(...a),right=sample(...b)
  assert.ok(left.shore>100&&Math.abs(left.shore-right.shore)<24)
  assert.ok(Math.abs(left.angle-right.angle)<.08)
 }
})

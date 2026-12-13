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

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inside} from '../src/geography.js'
import {at,encodePose,readPose} from '../src/metro-grid.js'
import {campuses,campusMatches,campusPose,duplicateCampus} from '../src/campus-search.js'

test('서울 대학교 목록은 서울 안의 56개교 63개 캠퍼스를 가나다순으로 구분한다',()=>{
 const ring=JSON.parse(readFileSync('scripts/seoul-ring.json'))
 assert.equal(new Set(campuses.map(c=>c.school)).size,56)
 assert.equal(new Set(campuses.map(c=>c.name)).size,63)
 assert.equal(new Set(campuses.map(c=>c.osm)).size,63)
 for(const [i,c] of campuses.entries()){
  assert.ok(!i||campuses[i-1].name.localeCompare(c.name,'ko')<0)
  assert.ok(inside(c.center,ring)&&at(c.x,c.z),c.name)
  assert.ok(c.gu.endsWith('구'))
  assert.ok(campusMatches(c.name).includes(c))
  assert.ok(campusMatches(c.gu).includes(c))
  for(const aspect of [390/844,1,1.8]){
   const pose=readPose(encodePose({...campusPose(c,aspect),y:15}))
   assert.deepEqual([pose.x,pose.z],c.center)
   assert.ok(pose.span>=c.extent[0]&&pose.span/aspect>=c.extent[1]*Math.sin(pose.e))
  }
 }
})
test('일반 검색과 대학교 필터는 약칭·띄어쓰기·복수 캠퍼스·자치구를 인식한다',()=>{
 const names=s=>campusMatches(s).map(c=>c.name)
 for(const term of ['대학교','대학','캠퍼스','서울 소재 대학교'])assert.equal(names(term).length,63)
 for(const term of ['서울 대학교','서울대','snu'])assert.deepEqual(names(term),['서울대학교 관악캠퍼스','서울대학교 연건캠퍼스'])
 assert.deepEqual(names('서울대연건'),['서울대학교 연건캠퍼스'])
 assert.deepEqual(names('연대 신촌'),['연세대학교 신촌캠퍼스'])
 assert.deepEqual(names('건대'),['건국대학교 서울캠퍼스'])
 assert.deepEqual(names('마포구 대학'),['서강대학교','홍익대학교 서울캠퍼스'])
 assert.deepEqual(names('서대문구 이대'),['이화여자대학교'])
 assert.equal(names('한예종').length,3)
 for(const term of ['서울대입구역','홍대입구','없는 학교'])assert.deepEqual(names(term),[])
})
test('이름이 중복된 일반 명소만 제외하고 역과 부속시설은 유지한다',()=>{
 assert(duplicateCampus({name:'한성대학교',poi:true}))
 assert(!duplicateCampus({name:'한성대입구',lines:['4']}))
 assert(!duplicateCampus({name:'고려대학교박물관',poi:true}))
 assert(!duplicateCampus({name:'홍대입구 AK플라자',site:{},poi:true}))
})
test('캠퍼스 검색 결과마다 지도에서 같은 학교의 폴리곤을 선택한다',()=>{
 const shapes=JSON.parse(readFileSync('src/campuses.json'))
 assert.equal(shapes.length,campuses.length)
 for(const shape of shapes){
  const campus=campuses.find(c=>c.osm===shape.osm)
  assert.equal(campus?.name,shape.name)
  assert.deepEqual(campus.center,shape.center)
  for(const point of shape.polygons.flat(2)){
   assert.ok(point.every((v,i)=>2*Math.abs(v-campus.center[i])<=campus.extent[i]),shape.name)
  }
 }
})

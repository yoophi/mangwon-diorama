import test from 'node:test'
import assert from 'node:assert/strict'
import {courses} from '../src/walk-courses.js'
import {courseMatches,courseCategory,coursePose} from '../src/course-search.js'
import {directionMarks} from '../src/course-preview.js'

test('추천 산책 검색은 실제 걷기에 쓰는 코스를 같은 순서로 돌려준다',()=>{
 for(const query of ['추천 산책','서울 추천 산책 코스','산책','걷기 좋은 길']){
  assert.ok(courseCategory(query))
  assert.deepEqual(courseMatches(query).map(q=>q.course),courses)
 }
 for(const course of courses){
  const [q]=courseMatches(course.name)
  assert.equal(q.course,course)
  for(const key of ['area','kind','start','end'])assert.ok(courseMatches(course[key]).includes(q))
 }
 assert.equal(courseMatches('마포구 산책 코스').length,4)
 assert.equal(courseMatches('서초구 물길').length,2)
 assert.equal(courseMatches('청계 광장')[0].course.id,'cheonggye')
 assert.equal(courseMatches('여의도한강공원')[0].course.id,'yeouido')
 assert.equal(courseMatches('없는 길').length,0)
})

test('가로와 세로 화면에서 추천 산책의 모든 경유지가 미리보기 안에 들어온다',()=>{
 const height=(x,z)=>170+50*Math.sin(x*.01)*Math.cos(z*.01)
 for(const c of courses){
  for(const [w,h] of [[1512,839],[844,390],[667,375],[568,320],[390,844],[320,568]]){
   const pose=coursePose(c,w,h,height)
   const {x,y,z,a,e,span}=pose
   assert.equal(a,0)
   const points=c.points.map(([u,v])=>{
    const px=w/2+(u-x)*w/span
    const py=h/2+((v-z)*Math.sin(e)-(height(u,v)-y)*Math.cos(e))*w/span
    assert.ok(px>40&&px<w-40,c.name)
    assert.ok(py>110&&py<h-100,c.name)
    if(w<600&&h>=540)assert.ok(py+37<h-160,c.name+' 하단 코스 정보')
    if(w>=760)assert.ok(py+37<h-92,c.name+' 가로 화면 걷기 버튼')
    return [px,py]
   })
   const arrows=directionMarks(points)
   assert.match(arrows,/^M/)
   assert.doesNotMatch(arrows,/NaN|Infinity/)
  }
 }
})
test('경로 화살표 간격은 짧은 선분과 중복 좌표를 지나도 일정하다',()=>{
 const straight=directionMarks([[0,0],[400,0]])
 assert.equal(directionMarks([[0,0],[40,0],[40,0],[80,0],[330,0],[400,0]]),straight)
 assert.equal(straight.split('M').length-1,3)
 assert.equal(directionMarks([[0,0],[20,0]]),'')
})

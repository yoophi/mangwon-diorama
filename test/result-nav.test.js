import test from 'node:test'
import assert from 'node:assert/strict'
import {campusMatches} from '../src/campus-search.js'
import {resultIndex,resultNavigation} from '../src/result-nav.js'

test('검색 순서는 처음과 끝이 이어지고 결과가 한 곳이면 이동하지 않는다',()=>{
 for(const count of [1,2,63,100,304]){
  assert.equal(resultIndex(0,count,'prev'),count-1)
  assert.equal(resultIndex(count-1,count,'next'),0)
  for(let i=0;i<count;i++){
   const next=resultIndex(i,count,'next')
   assert.equal(resultIndex(next,count,'prev'),i)
  }
 }
 assert.equal(resultIndex(0,1,'random'),0)
})

test('무작위 이동은 현재 항목 외의 모든 결과를 같은 비율로 선택한다',()=>{
 for(const n of [2,3,63,304]){
  for(let i=0;i<n;i++){
   const choices=new Set()
   for(let j=0;j<n-1;j++)choices.add(resultIndex(i,n,'random',()=>(j+.5)/(n-1)))
   assert.equal(choices.size,n-1)
   assert.ok(!choices.has(i))
   assert.ok([...choices].every(k=>k>=0&&k<n))
  }
 }
})

test('필터 결과 안에서 이동하고 검색으로 돌아가면 마지막 항목에 초점을 맞춘다',()=>{
 const steps=['prev','next','random'].map(step=>({dataset:{step}}))
 const bar={hidden:true,querySelectorAll:()=>steps}
 const dialog={open:true,close(){this.open=false},showModal(){this.open=true}}
 let focused
 const button=()=>({
  focus(){focused=this},scrollIntoView(){this.visible=true},
  setAttribute(key,value){this[key]=value},removeAttribute(key){delete this[key]}
 })
 const list={children:[button(),button()],scrollTop:90,querySelector(){return this.children.find(b=>b['aria-current'])}}
 const controls={dialog,'#resultNav':bar,'#results':list,'#resultName':{},'#resultCount':{},'#returnSearch':button(),'#endResults':button(),'#scene':button()}
 const visited=[]
 const nav=resultNavigation(id=>controls[id],q=>visited.push(q.name),()=>{})
 const matches=campusMatches('서울대')
 nav.start(matches,1)
 assert.ok(!bar.hidden&&!dialog.open)
 assert.equal(nav.current,matches[1])
 steps[2].onclick()
 assert.deepEqual(visited,['서울대학교 연건캠퍼스','서울대학교 관악캠퍼스'])
 assert.equal(controls['#resultCount'].textContent,'관악구 · 1 / 2')
 list.scrollTop=0
 controls['#returnSearch'].onclick()
 assert.ok(bar.hidden&&dialog.open)
 assert.equal(list.scrollTop,90)
 assert.equal(focused,list.children[0])
 assert.ok(focused.visible&&focused['aria-current']==='true')
 nav.start(matches,0)
 steps[1].onclick()
 nav.resume()
 assert.equal(focused,list.children[1])
 assert.ok(!list.children[0]['aria-current'])
 // The last search result is outside the first page until returning from a jump.
 nav.start([{name:'첫 건물'},{name:'중간 건물'},{name:'끝 건물'}],0,i=>{
  assert.equal(i,2)
  list.children.push(button())
 })
 steps[0].onclick()
 nav.resume()
 assert.equal(focused,list.children[2])
 nav.start(campusMatches('홍대'),0)
 assert.ok(steps.every(b=>b.disabled))
 controls['#endResults'].onclick()
 assert.ok(bar.hidden&&!dialog.open&&!nav.current)
 assert.equal(focused,controls['#scene'])
})

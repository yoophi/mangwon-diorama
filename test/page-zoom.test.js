import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {lockPageZoom} from '../src/page-zoom.js'

test('서울·망원·구역 지도는 기기 배율을 1로 고정한다',()=>{
 for(const page of ['index','metro','atlas','mangwon','seoul']){
  const html=readFileSync('dist/'+page+'.html','utf8')
  const viewport=html.match(/name="viewport" content="([^"]+)"/)[1].split(',')
  for(const value of ['initial-scale=1','minimum-scale=1','maximum-scale=1','user-scalable=no']){
   assert.ok(viewport.includes(value),page+' '+value)
  }
  assert.doesNotMatch(html,/touch-action:[^;}]*pinch-zoom/)
 }
})

test('페이지 확대는 막고 지도 입력과 한 손가락 스크롤은 전달한다',()=>{
 const target=new EventTarget()
 lockPageZoom(target)
 const send=(type,props={})=>{
  const event=Object.assign(new Event(type,{cancelable:true}),props)
  target.dispatchEvent(event)
  return event.defaultPrevented
 }
 let wheels=0
 target.addEventListener('wheel',()=>wheels++)
 for(const modifier of ['ctrlKey','metaKey']){
  for(const key of ['+','=','-','0'])assert.ok(send('keydown',{key,[modifier]:true}))
  assert.ok(send('wheel',{[modifier]:true}))
  assert.ok(!send('keydown',{key:'c',[modifier]:true}))
 }
 assert.ok(!send('wheel'))
 assert.equal(wheels,3)
 for(const key of ['+','-','0'])assert.ok(!send('keydown',{key}))
 assert.ok(!send('touchmove',{touches:[{}]}))
 assert.ok(send('touchmove',{touches:[{},{}]}))
 assert.ok(send('gesturestart'))
 assert.ok(send('gesturechange'))
 assert.ok(!send('dblclick'))
})

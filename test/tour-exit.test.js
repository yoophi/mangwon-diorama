import test from 'node:test'
import assert from 'node:assert/strict'
import {playLabel} from '../src/tour-controls.js'
import {tourExit} from '../src/tour-exit.js'

test('이동 종료 버튼과 Esc는 같은 동작을 한 번 실행하고 지도 시점과 다른 설정을 보존한다',t=>{
 const events=new EventTarget()
 let exits=0,focus=0
 const state={pinned:true}
 const globals={
  window:events,
  document:{
   createElement:()=>({setAttribute(key,value){this[key]=value},click(){this.onclick()}}),
   getElementById:id=>id==='menuToggle'?{focus(){focus++}}:null
  },
  location:{href:''},
  history:{state,replaceState(saved,_,url){
   assert.equal(saved,state)
   location.href=url.href
  }}
 }
 for(const [key,value] of Object.entries(globals)){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key])
 }
 function keydown(key,repeat=false){
  events.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key,repeat}))
 }
 for(const [mode,param] of [['walk','walk'],['cruise','cruise'],['train','trip'],['drive','drive']]){
  const controller=new AbortController()
  const hud={id:mode+'Hud',hidden:true,append(button){this.button=button}}
  const open=()=>{location.href='https://example.org/map/?theme=use&'+param+'=1#v=42'}
  open()
  tourExit(hud,()=>{exits++;hud.hidden=true},param,controller.signal)
  const before=exits
  assert.equal(hud.button.id,mode+'Exit')
  assert.equal(hud.button['aria-label'],'종료')
  assert.match(hud.button.innerHTML,/<\/svg>$/)
  keydown('Escape')
  hud.hidden=false
  keydown('Enter')
  keydown('Escape',true)
  assert.equal(exits,before)
  for(const action of [()=>hud.button.click(),()=>keydown('Escape')]){
   open()
   hud.hidden=false
   action()
   assert.equal(hud.hidden,true)
   assert.equal(location.href,'https://example.org/map/?theme=use#v=42')
  }
  controller.abort()
  hud.hidden=false
  keydown('Escape')
  assert.equal(exits,before+2)
  assert.equal(focus,exits)
 }
})

test('재생 버튼은 일시정지, 계속, 다시 시작을 음성 안내와 아이콘으로 구별한다',()=>{
 const button={setAttribute(key,value){this[key]=value}}
 const icons=new Set()
 for(const label of ['일시 정지','계속 이동','다시 출발']){
  playLabel(button,label)
  assert.equal(button['aria-label'],label)
  assert.equal(button.title,label)
  icons.add(button.innerHTML)
 }
 assert.equal(icons.size,3)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {walkSettings,saveWalkSetting} from '../src/walk-settings.js'

const load=(query='')=>walkSettings(new URLSearchParams(query))
const defaults={character:'m',passThrough:false,height:0,mode:'rear',tilt:60}
function storage(t){
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const values=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:key=>values.get(key)??null,setItem:(key,v)=>values.set(key,v)
 }})
 t.after(()=>{
  if(original)Object.defineProperty(globalThis,'localStorage',original)
  else delete globalThis.localStorage
 })
}
test('크기와 시점, 각도는 다시 읽어도 유지하고 링크 설정은 다른 항목을 덮어쓰지 않는다',t=>{
 storage(t)
 assert.deepEqual(load(),defaults)
 for(const height of [10,150,0,30]){
  saveWalkSetting('height',height)
  assert.equal(load().height,height)
 }
 saveWalkSetting('camera','bird')
 saveWalkSetting('tilt',77)
 assert.deepEqual(load('giant=0&camera=first'),{character:'m',passThrough:false,height:0,mode:'first',tilt:77})
 assert.deepEqual(load('giant=10'),{character:'m',passThrough:false,height:10,mode:'bird',tilt:77})
 assert.deepEqual(load(),{character:'m',passThrough:false,height:30,mode:'bird',tilt:77})
 saveWalkSetting('camera','rear')
 assert.deepEqual(load(),{character:'m',passThrough:false,height:30,mode:'rear',tilt:77})
})
test('저장소가 차단되거나 설정이 훼손되어도 기본 보행과 공유 링크는 동작한다',t=>{
 storage(t)
 for(const key of ['height','camera','tilt','passThrough'])saveWalkSetting(key,'999')
 assert.deepEqual(load('camera=no&giant=-1'),defaults)
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('blocked')}})
 saveWalkSetting('height',10)
 assert.deepEqual(load(),defaults)
 assert.deepEqual(load('camera=bird&giant=150'),{character:'m',passThrough:false,height:150,mode:'bird',tilt:60})
})
test('건물 통과는 기본적으로 끄고 사용자가 선택한 값만 기억한다',t=>{
 storage(t)
 assert.equal(load().passThrough,false)
 saveWalkSetting('passThrough',true)
 assert.equal(load('camera=bird&giant=150').passThrough,true)
 saveWalkSetting('passThrough',false)
 assert.equal(load().passThrough,false)
})
test('선택한 걷기 캐릭터를 보존하고 유효한 링크로만 일시 변경한다',t=>{
 storage(t)
 saveWalkSetting('character','q')
 assert.equal(load('giant=30').character,'q')
 assert.equal(load('character=j').character,'j')
 assert.equal(load('character=bad').character,'q')
 saveWalkSetting('character','bad')
 assert.equal(load().character,'m')
})

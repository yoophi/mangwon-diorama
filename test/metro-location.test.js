import test from 'node:test'
import assert from 'node:assert/strict'
import {locationControl} from '../src/metro-location.js'

function browser(t,storage){
 const events={},calls=[],cleared=[]
 const geolocation={
  watchPosition(ok,fail){return calls.push({ok,fail})-1},
  clearWatch(id){cleared.push(id)}
 }
 const listener={addEventListener(name,fn){events[name]=fn}}
 const document={...listener,hidden:false}
 const globals={document,window:{...listener,isSecureContext:true},navigator:{geolocation},localStorage:storage,innerWidth:800,innerHeight:600}
 for(const [key,value] of Object.entries(globals)){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]})
 }
 function load(){
  const button={setAttribute(_,value){button.pressed=value}}
  document.querySelector=id=>id==='#locate'?button:{}
  const gps=locationControl({span:400},{update(){},begin(){},gpsOverlay(){}})
  gps.stop() // Initial URL navigation precedes restoring the preference.
  gps.restore()
  return {gps,button}
 }
 return {load,events,calls,cleared,document}
}

test('GPS 설정만 저장하고 새로고침과 탭 복귀 시 한 번만 감시한다',t=>{
 const data=new Map()
 const {load,events,calls,cleared,document}=browser(t,{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
 const first=load()
 assert.equal(calls.length,0)
 first.button.onclick()
 calls[0].ok({coords:{latitude:37.5552,longitude:126.9035,accuracy:5,heading:90,speed:2}})
 document.hidden=true
 events.visibilitychange()
 events.pagehide()
 assert.deepEqual(cleared,[0])
 assert.deepEqual([...data],[['metro.gps.enabled','true']])
 const second=load()
 assert.equal(calls.length,1)
 document.hidden=false
 events.visibilitychange()
 events.pageshow()
 assert.equal(second.button.pressed,'true')
 assert.equal(calls.length,2)
 second.button.onclick()
 assert.equal(second.button.pressed,'false')
 assert.deepEqual(cleared,[0,1])
 assert.equal(data.get('metro.gps.enabled'),'false')
 events.pagehide()
 assert.ok(!load().gps.active)
 assert.equal(calls.length,2)
})

test('저장소에 접근할 수 없어도 직접 GPS를 켜고 지도 이동으로 끌 수 있다',t=>{
 const blocked=()=>{throw Error('blocked')}
 const {load,events}=browser(t,{getItem:blocked,setItem:blocked})
 const {gps,button}=load()
 assert.ok(!gps.active)
 button.onclick()
 assert.ok(gps.active)
 gps.stop()
 events.pageshow()
 assert.ok(!gps.active)
})

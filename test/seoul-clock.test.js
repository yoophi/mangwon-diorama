import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clockKey,declination,sceneClock,seoulNow,seasonOf} from '../src/seoul-clock.js'

function fixture(){
 let t=Date.parse('2026-02-28T14:59:00Z')
 const data=new Map()
 let writes=0
 const store=()=>({
  getItem:k=>data.get(k)??null,
  setItem(k,v){writes++;data.set(k,v)},
  removeItem:k=>data.delete(k)
 })
 return {load:()=>sceneClock({now:()=>t,store}),data,writes:()=>writes,step:ms=>{t+=ms}}
}

test('서울 시간의 자정, 윤일, 계절과 해가 바뀌는 순간을 따른다',()=>{
 assert.deepEqual(seoulNow(Date.parse('2027-12-31T15:00Z')),{date:'2028-01-01',minutes:0,quarter:3})
 assert.equal(seoulNow(Date.parse('2028-02-28T15:00Z')).date,'2028-02-29')
 assert.deepEqual(Array.from({length:12},(_,i)=>seasonOf('2026-'+String(i+1).padStart(2,'0')+'-01')),[3,3,0,0,0,1,1,1,2,2,2,3])
 const f=fixture(),clock=f.load()
 assert.deepEqual(clock.state,{live:true,day:false,date:'2026-02-28',minutes:1439,quarter:3})
 assert.equal(clock.sync(),false)
 f.step(60000)
 assert.equal(clock.sync(),true)
 assert.deepEqual(clock.state,{live:true,day:false,date:'2026-03-01',minutes:0,quarter:0})
 f.step(13*3600000)
 clock.sync()
 assert.equal(clock.state.minutes,780)
 assert.equal(f.writes(),0)
})

test('날짜·시각·계절을 고르면 고정하고 재방문과 실시간 복귀를 구분한다',()=>{
 const f=fixture(),clock=f.load()
 clock.selectDate('2026-06-21')
 assert.equal(clock.state.quarter,1)
 assert.equal(clock.state.live,false)
 clock.selectTime(1367)
 clock.selectSeason(2)
 f.step(86400000)
 assert.equal(clock.sync(),false)
 const next=f.load()
 assert.deepEqual(next.state,{live:false,day:false,date:'2026-06-21',minutes:1367,quarter:2})
 next.selectDate('2026-12-21')
 assert.equal(next.state.quarter,3)
 assert.equal(next.state.minutes,1367)
 next.live()
 assert.deepEqual(next.state,{live:true,day:false,date:'2026-03-01',minutes:1439,quarter:0})
 assert.equal(f.data.has(clockKey),false)
 clock.restore()
 assert.deepEqual(clock.state,next.state)
})

test('타임랩스 일시정지 시에만 최종 시각을 저장하고 실시간 복귀 시 재생을 멈춘다',()=>{
 const f=fixture(),clock=f.load()
 clock.play(true)
 for(let i=0;i<60;i++)clock.advance(1/60,120)
 assert.equal(clock.state.live,false)
 assert.equal(f.writes(),1)
 clock.play(false)
 assert.equal(f.writes(),2)
 assert.equal(f.load().state.minutes,clock.state.minutes)
 assert.ok(Math.abs(clock.state.minutes-11)<=1)
 clock.play(true)
 clock.live()
 assert.equal(clock.state.day,false)
 clock.play(true,true)
 assert.equal(f.load().state.live,true)
})

test('잘못된 날짜와 저장값은 무시하고 저장소가 막혀도 수동 설정이 동작한다',()=>{
 const f=fixture()
 for(const invalid of ['{','null','{}','{"date":"2026-02-29","minutes":0,"quarter":3}','{"date":"2026-12-01","minutes":1440,"quarter":3}']){
  f.data.set(clockKey,invalid)
  assert.equal(f.load().state.live,true)
 }
 const clock=sceneClock({store(){throw Error('blocked')}})
 clock.selectDate('2026-02-31')
 clock.selectTime(NaN)
 clock.selectSeason(4)
 assert.equal(clock.state.live,true)
 clock.selectTime(0)
 assert.equal(clock.state.minutes,0)
 clock.live()
 assert.equal(clock.state.live,true)
})

test('태양 기울기는 날짜별로 변하며 다른 계절을 직접 고르면 해당 계절 조명을 사용한다',()=>{
 assert.ok(declination('2026-06-21',1)>0)
 assert.ok(declination('2026-12-21',3)<0)
 assert.notEqual(declination('2026-03-01',0),declination('2026-05-01',0))
 assert.ok(declination('2026-12-21',1)>0)
})

test('서울 전경·구역·망원 지도에서 날짜 설정과 시각을 제공한다',()=>{
 for(const page of ['index','metro','atlas','mangwon']){
  const html=readFileSync('dist/'+page+'.html','utf8')
  for(const id of ['clockSettings','time','dayPlay','seasons',page==='atlas'||page==='mangwon'?'clockButton':'liveStamp']){
   assert.equal(html.split('id="'+id+'"').length,2,page+' '+id)
  }
  assert.ok(html.includes('clock.css'))
  assert.ok(!html.includes('14:30'))
 }
})

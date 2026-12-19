import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,HemisphereLight} from 'three'
import {solarDay,solarPosition} from '../src/seoul-clock.js'
import {applyLighting} from '../src/metro-time.js'
import {cityModel} from '../src/city.js'

test('서울의 남중과 고도가 날짜를 따르고 계절 미리보기는 대표일을 쓴다',()=>{
 const summer=solarDay('2026-06-21')
 assert.ok(Math.abs(summer.noon-753.4)<.2)
 assert.ok(Math.abs(solarDay('2026-11-03').noon-736)<1)
 assert.ok(Math.abs(solarDay('2026-02-11').noon-766)<1)
 assert.deepEqual(solarDay('2026-12-21',1),summer)
 const noon=solarPosition(summer,summer.noon)
 assert.ok(Math.abs(Math.asin(noon.y)*180/Math.PI-75.9)<.15)
 assert.ok(noon.z>0&&Math.abs(noon.x)<1e-8)
 assert.ok(Math.abs(solarPosition(solarDay('2026-09-23'),1080).y-.087)<.002)
})

test('슬라이더의 일출·일몰과 광원 방향이 일치하며 수평선 아래 직접광은 없다',()=>{
 const sun=new DirectionalLight(),sky=new HemisphereLight()
 for(const date of ['2024-02-29','2026-06-21','2026-09-23','2026-12-21']){
  const solar=solarDay(date)
  for(const minutes of [solar.dawn,solar.dusk]){
   assert.ok(Math.abs(solarPosition(solar,minutes).y)<1e-10)
  }
  for(let minutes=0;minutes<1440;minutes++){
   const state={solar,minutes}
   applyLighting(sun,sky,state)
   assert.ok(Math.abs(sun.position.length()-1)<1e-8)
   assert.ok(state.dark>=0&&state.dark<=1)
   if(minutes<solar.dawn||minutes>solar.dusk)assert.equal(sun.intensity,0)
   else assert.ok(sun.intensity>0)
  }
  assert.ok(solarPosition(solar,solar.dawn).x>0&&solarPosition(solar,solar.dusk).x<0)
 }
})

test('해가 낮을 때 직사광은 더 따뜻하고 하늘색과 밝기는 점진적으로 바뀐다',()=>{
 const sun=new DirectionalLight(),sky=new HemisphereLight(),solar=solarDay('2026-09-23')
 const samples=[]
 for(let minutes=solar.dawn-60;minutes<=solar.noon;minutes++){
  applyLighting(sun,sky,{solar,minutes})
  samples.push([sun.color.b,sun.intensity,sky.color.r,sky.intensity])
 }
 assert.ok(samples[90][0]<samples.at(-1)[0])
 samples.slice(1).forEach((v,i)=>v.forEach((n,j)=>assert.ok(Math.abs(n-samples[i][j])<.06)))
})

test('난간 표식은 기존 32cm 상단 벽에만 남고 지붕과 창문은 구분된다',()=>{
 const ring=[[0,0],[0,12],[18,12],[18,0]]
 const {city,ends}=cityModel({D:{buildings:[[ring,3,'벽돌구조',10,'판매시설']],roads:[]},skirt:false,
  h:()=>0,rand:()=>.9,pick:a=>a[0],mat:()=>({}),mesh:g=>g,boxFor:()=>()=>{}})
 const {uv,position}=city.attributes
 const heights=[]
 for(let i=0;i<uv.count;i++)if(uv.getX(i)===-1.25)heights.push(position.getY(i))
 assert.equal(heights.length,16)
 assert.ok(Math.abs(Math.min(...heights)-9.68)<1e-5)
 assert.equal(Math.max(...heights),10)
 assert.equal(ends[0],city.index.count/3)
})

test('같은 태양 고도에서 아침은 금빛, 저녁은 붉은빛을 띠며 낮과 밤에는 색이 복원된다',()=>{
 const sun=new DirectionalLight(),sky=new HemisphereLight()
 const solar=solarDay('2026-09-23')
 function sample(minutes){
  applyLighting(sun,sky,{solar,minutes})
  return {light:sun.intensity,sun:sun.color.clone(),sky:sky.color.clone(),ground:sky.groundColor.clone()}
 }
 const morning=sample(solar.dawn+30),evening=sample(solar.dusk-30)
 assert.ok(Math.abs(morning.light-evening.light)<1e-8)
 assert.ok(morning.sun.g>evening.sun.g&&morning.sky.g>evening.sky.g)
 assert.ok(morning.ground.r>evening.ground.r)
 assert.equal(sample(solar.noon).sun.getHex(),0xfff6e8)
 assert.equal(sample(0).sky.getHex(),0x88a7db)
 assert.deepEqual(sample(solar.dawn+30),morning)
})

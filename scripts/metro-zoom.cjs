// CHROME_CHANNEL=chrome node scripts/metro-zoom.cjs http://127.0.0.1:4177/
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height,span] of [[1512,806,2800],[390,844,910]]){
  const p=await browser.newPage({viewport:{width,height}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,300))})
  const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/')
  await p.goto(url+'#v=1000,20,0,0,0.79,'+span)
  const ready=lod=>p.waitForFunction(lod=>{
   const d=document.body.dataset
   return +d.lod===lod&&+d.visible&&d.visible===d.wanted&&d.covered===d.cells&&!+d.fallback&&!+d.blending&&!+d.queued
  },lod)
  await ready(1.5)
  await p.mouse.move(width/2,height/2)
  await p.evaluate(()=>{
   window.samples=[]
   new MutationObserver(()=>{
    const d=document.body.dataset
    samples.push([+d.lod,+d.mb,+d.blending,+d.covered,+d.cells,d.counts])
   }).observe(document.body,{attributes:true,attributeFilter:['data-lod']})
  })
  const mb=[]
  for(let i=0;i<10;i++){
   if(i===9)await p.emulateMedia({reducedMotion:'reduce'})
   for(const [delta,lod] of [[-185,2],[185,1.5]]){
    await p.mouse.wheel(0,delta)
    await ready(lod)
    const d=await p.evaluate(()=>({...document.body.dataset}))
    assert.ok(+d.counts.split(',')[lod===2?2:1]>0)
    mb.push(+d.mb)
   }
  }
  await p.waitForTimeout(400)
  const samples=await p.evaluate(()=>window.samples)
  const changes=samples.map(s=>s[0]).filter((x,i,a)=>!i||a[i-1]!==x)
  if(changes[0]===1.5)changes.shift()
  assert.deepEqual(changes,Array.from({length:20},(_,i)=>i%2?1.5:2))
  const last=samples.findLastIndex(s=>s[0]===2)
  assert.ok(samples.slice(last).every(s=>!s[2]))
  assert.ok(samples.some(s=>s[2]))
  assert.deepEqual(errors,[])
  await p.click('#menuToggle')
  await p.click('#home')
  await p.waitForFunction(()=>document.body.dataset.cached==='0')
  console.log({width,changes:changes.length,peak:Math.max(...samples.map(s=>s[1])),mb,overviewCache:0})
  await p.close()
 }
 }finally{await browser.close()}
})()

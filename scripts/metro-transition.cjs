const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1512,height:806}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/')
  const state=()=>p.evaluate(()=>({...document.body.dataset}))
  let release,fail=true
  const gate=new Promise(resolve=>release=resolve)
  await p.context().route(/\/metro-data\/[a-z0-9-]+-\d+\.bin\?/,async route=>{
   await gate
   if(fail){fail=false;return route.fulfill({status:503,body:'retry'})}
   return route.continue()
  })
  await p.goto(url+'#v=1000,20,0,0,0.79,2460')
  const ready=()=>p.waitForFunction(()=>{
   const d=document.body.dataset
   return +d.visible&&d.visible===d.wanted&&d.covered===d.cells&&!+d.blending&&!+d.queued
  })
  await ready()
  await p.mouse.move(756,403);await p.mouse.wheel(0,-100)
  await p.waitForFunction(()=>document.body.dataset.lod==='2')
  await p.waitForTimeout(600)
  const waiting=await state()
  assert.ok(+waiting.cells>0&&waiting.fallback===waiting.cells)
  release()
  await p.waitForFunction(()=>document.body.dataset.failed==='1')
  const failed=await state()
  assert.equal(failed.covered,failed.cells)
  assert.ok(+failed.fallback>0)
  await ready()
  assert.equal((await state()).fallback,'0')
  assert.deepEqual(errors,[])
  console.log('Delayed and failed requests kept all '+waiting.cells+' cells covered until retry completed')
 }finally{await browser.close()}
})()

const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1512,height:806}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/')
  const pose='#v=1000,20,0,0,0.79,2950'
  let requests=0,fail=true
  await p.context().route(/\/metro-data\/[^/]+-m[0-3]\.bin/,route=>{
   requests++
   if(fail){fail=false;return route.fulfill({status:404,body:'missing'})}
   return route.continue()
  })
  await p.goto(url.href)
  await p.waitForFunction(()=>document.body.dataset.lod==='0')
  assert.equal(await p.isVisible('#debugPanel'),false)
  await p.goto(url+'?mid=0'+pose)
  await p.waitForFunction(()=>document.body.dataset.lod==='1'&&+document.body.dataset.covered)
  assert.equal(requests,0)
  await p.goto(url+'?mid=1'+pose)
  await p.waitForFunction(()=>{
   const d=document.body.dataset
   return +d.failed&&+d.counts.split(',')[0]&&+d.counts.split(',')[1]&&d.covered===d.cells
  })
  await p.waitForFunction(()=>{
   const d=document.body.dataset
   return d.failed==='0'&&d.counts==='0,'+d.cells+',0'&&!+d.blending&&!+d.queued
  })
  assert.deepEqual(errors,[])
  console.log('No intermediate requests on overview or mid=0. Missing pack fell back to LOD 1 and recovered.')
 }finally{await browser.close()}
})()

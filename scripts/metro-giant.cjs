const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  for(const [width,height] of [[1170,740],[390,844]]){
   const p=await b.newPage({viewport:{width,height}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
   const url=new URL('metro.html?walk=market&giant=150',process.argv[2]||'http://127.0.0.1:4177/')
   await p.goto(url.href)
   await p.waitForSelector('#walkStart:enabled')
   assert.equal(await p.inputValue('#walkSize'),'150')
   const click=id=>p.click('#'+id)
   await click('walkStart')
   const position=()=>p.locator('#walkSeek').evaluate(el=>el.valueAsNumber)
   const moved=from=>p.waitForFunction(n=>document.querySelector('#walkSeek').valueAsNumber>n+1,from)
   await moved(0)
   assert.equal(await p.innerText('#ridePace'),'47.1 km/h')
   await p.selectOption('#rideSize','30')
   await moved(await position())
   await click('walkPlay')
   const paused=await position()
   for(const [h,kmh] of [['10','12.2'],['30','21.0'],['150','47.1'],['0','4.9']]){
    await p.selectOption('#rideSize',h)
    assert.equal(await p.innerText('#ridePace'),kmh+' km/h')
    for(const id of ['walkFirst','walkBird','walkRear']){
     await click(id)
     await p.waitForSelector('#walkWaiting',{state:'hidden'})
     assert.equal(await p.getAttribute('#'+id,'aria-pressed'),'true')
     assert.equal(await position(),paused)
    }
   }
   await click('walkSpeed')
   await p.selectOption('#rideSize','150')
   assert.equal(await p.innerText('#ridePace'),'94.1 km/h')
   await click('walkPlay')
   await moved(paused)
   await click('walkMap')
   assert.equal(await p.inputValue('#walkSize'),'150')
   assert.equal(await p.isVisible('#rideInfo'),false)
   assert.deepEqual(errors,[])
   console.log(width,'giant scale, speed, camera and exit OK')
   await p.close()
  }
 }finally{await b.close()}
})()

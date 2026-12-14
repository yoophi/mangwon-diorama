const {chromium}=require('playwright')
const assert=require('node:assert/strict')

;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:756,height:806},deviceScaleFactor:1.75})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(new URL('mangwon.html',process.argv[2]||'http://127.0.0.1:4177/').href)
  await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
  const click=async id=>{
   await p.evaluate(id=>document.getElementById(id).click(),id)
   await p.waitForTimeout(1050)
  }
  const shot=async name=>{
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',scale:'css',quality:94})
  }
  await click('play')
  await click('planeMode')
  const lengths=()=>p.evaluate(()=>['nsLength','ewLength'].map(id=>
   document.getElementById(id).innerText.match(/[0-9.]+/g).map(Number)))
  const parallel=async()=>{
   const [[n,s],[e,w]]=await lengths()
   assert.ok(n>0&&e>0)
   assert.equal(n,s)
   assert.equal(e,w)
   return [n,e]
  }
  const [n,e]=await parallel()
  assert.equal(n,e)
  await p.mouse.move(340,410)
  await p.mouse.down()
  await p.mouse.move(472,372)
  await p.mouse.up()
  await p.waitForTimeout(350)
  const tilted=await parallel()
  assert.ok(tilted[1]>tilted[0]*2)
  await shot('plane')
  await click('planeMode')
  await click('planeMode')
  assert.deepEqual(await parallel(),tilted)
  await p.keyboard.press('Escape')
  assert.equal(await p.getAttribute('#planeMode','aria-pressed'),'false')
  await click('v1')
  await p.mouse.click(284,162)
  assert.match(await p.innerText('#localInfo'),/대장 26.23 m/)
  await click('dismiss')
  await click('v3')
  // Reproduce the Poeun-ro junction, then zoom around its centre.
  await p.evaluate(()=>{
   for(const [x,y,n] of [[222,208,4],[137,81,2]])for(let i=0;i<n;i++)
    document.querySelector('#scene').dispatchEvent(new WheelEvent('wheel',{clientX:x,clientY:y,deltaY:-195}))
  })
  await p.mouse.move(380,240)
  await p.mouse.down()
  await p.mouse.move(380,410)
  await p.mouse.up()
  await p.waitForTimeout(400)
  await shot('vertical')
  let width=487*Math.exp(-.39*6)
  for(const target of [920,940]){
   const delta=500*Math.log(target/width)
   await p.evaluate(delta=>{
    const n=Math.ceil(Math.abs(delta)/195)
    for(let i=0;i<n;i++)document.querySelector('#scene').dispatchEvent(new WheelEvent('wheel',{clientX:378,clientY:403,deltaY:delta/n}))
   },delta)
   await p.waitForTimeout(350)
   const pixels=await p.locator('#bar').evaluate(el=>parseFloat(el.style.width))
   const meters=parseFloat(await p.innerText('#scale span'))
   assert.ok(Math.abs(756*meters/pixels-target)<.1)
   await shot('span-'+target)
   width=target
  }
  for(const id of ['roads','heightMode','landMode']){
   await click(id)
   assert.equal(await p.getAttribute('#'+id,'aria-pressed'),'true')
   await shot(id)
  }
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
  assert.match(download.suggestedFilename(),/용지.*\.png$/)
  assert.equal(await download.failure(),null)
  await click('landMode')
  await click('v0')
  await p.setViewportSize({width:390,height:844})
  await p.waitForTimeout(500)
  await shot('mobile-check')
  for(const name of ['⑥ 망원역','망원시장','망리단길'])assert.ok(await p.locator('#labels').getByText(name,{exact:true}).isVisible(),name)
  assert.deepEqual(errors,[])
  console.log('Orthographic projection, building, vertical view, 920/940 m, road, terrain, land, PNG and mobile labels OK')
 }finally{await browser.close()}
})()

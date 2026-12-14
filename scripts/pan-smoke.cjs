const {chromium}=require('playwright')
const assert=require('node:assert/strict')

;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1200,height:800},reducedMotion:'reduce'})
  const url=process.argv[2]||'http://127.0.0.1:4177/'
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const {keyboard,mouse}=page
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  async function drag(button,dx,dy){
   await mouse.move(560,400)
   await mouse.down({button})
   await mouse.move(560+dx,400+dy,{steps:4})
   await mouse.up({button})
   await settle()
  }
  // A right drag in the opposite direction must restore the original view.
  async function compare(snapshot){
   const start=await snapshot()
   await keyboard.down('Space')
   await drag('left',38,16)
   await keyboard.down('Space') // repeated keydown during a hold
   await drag('left',22,12)
   await keyboard.up('Space')
   assert.notDeepEqual(await snapshot(),start)
   await drag('right',-60,-28)
   assert.deepEqual(await snapshot(),start)
  }
  await page.goto(url+'mangwon.html')
  await page.waitForSelector('#loading',{state:'hidden',timeout:60000})
  const play=()=>page.getAttribute('#play','aria-label')
  const running=await play()
  await page.click('#planeMode')
  await page.waitForSelector('#ewLength')
  const grid=()=>page.locator('#profilePoints').evaluate(c=>{
   const row=c.getContext('2d').getImageData(0,c.height/2,c.width,1).data
   return row.findIndex((value,i)=>i%4===3&&value>128)
  })
  const lengths=()=>page.innerText('#planeKey')
  const initial=await lengths()
  await compare(grid)
  assert.equal(await lengths(),initial)
  assert.equal(await play(),running)
  await keyboard.down('Space')
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await keyboard.up('Space')
  assert.equal(await play(),running)
  await drag('left',42,19)
  assert.notEqual(await lengths(),initial)
  await keyboard.press('Escape')
  await page.waitForTimeout(900)
  await page.focus('#scene')
  await keyboard.press('Space')
  const paused=await play()
  assert.notEqual(paused,running)
  const view=()=>page.evaluate(()=>[
   document.querySelector('#north svg').style.transform,
   document.querySelector('#bar').style.width,
   document.querySelector('#labels button:not([hidden])').style.left
  ])
  await compare(view)
  assert.equal(await play(),paused)
  await keyboard.press('Space')
  assert.equal(await play(),running)
  console.log('Mangwon plane, 3D, repeated drags, rotation and playback OK')

  await page.goto(url+'atlas.html')
  await page.waitForSelector('body[data-ready="c"]',{state:'attached',timeout:90000})
  await page.click('#plus')
  await settle()
  const markers=()=>page.locator('#pins button').evaluateAll(nodes=>nodes.map(b=>[
   b.textContent,Math.round(parseFloat(b.style.left)),Math.round(parseFloat(b.style.top))
  ]))
  await compare(markers)
  assert.deepEqual(errors,[])
  console.log('Atlas Space drag and right drag OK')
 }finally{await browser.close()}
})()

const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const {regions,bounds,radius}=await import('../src/regions.js')
 const {cols,rows,west,north}=bounds(radius)
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  const root=process.argv[2]||'http://127.0.0.1:4177/'
  const p=await browser.newPage({viewport:{width:1280,height:820},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const ready=id=>p.waitForSelector('body[data-ready="'+id+'"]',{state:'attached',timeout:60000})
  async function verifyMap(id){
   await p.waitForSelector('body[data-ready="true"]')
   assert.equal(await p.getAttribute('#table','href'),'./seoul.html#'+id)
   await p.click('#menuToggle')
   await p.click('#table')
   await p.waitForSelector('#map .cell[aria-current][data-id="'+id+'"]')
   await p.waitForFunction(()=>document.querySelector('#map').clientHeight>0)
   assert.equal(await p.locator('#map .cell').count(),regions.length)
   const {width,height}=await p.locator('#map').boundingBox()
   assert.ok(Math.abs(width/cols-height/rows)<.01)
   const links=await p.locator('#map').evaluate(el=>{
    const {x,y,width,height}=el.getBoundingClientRect()
    return [...el.querySelectorAll(".cell")].map(a=>{
     const r=a.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2
     return [a.hash,a.textContent,(cx-x)/width,(cy-y)/height,document.elementFromPoint(cx,cy)?.closest('.cell')===a]
    })
   })
   for(const q of regions){
    const col=west+q.x/2000,row=north+q.z/2000
    const [hash,name,u,v,canClick]=links[row*cols+col]
    assert.equal(hash,'#'+q.id)
    assert.equal(name,q.name)
    assert.ok(Math.abs(u*cols-col-.5)<.01&&Math.abs(v*rows-row-.5)<.01&&canClick,q.name)
   }
  }
  await p.goto(root+'mangwon.html')
  await p.click('#expandMap')
  await verifyMap('c')
  await p.locator('#map [aria-current]').focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.evaluate(()=>document.activeElement.hash),'#e')
  await p.click('#modelLayers')
  await p.click('#show-ground')
  for(const key of ['business','homes','other','trees','traffic']){
   assert.equal(await p.isEnabled('#show-'+key),false)
  }
  assert.ok(await p.isVisible('#surfaces .roads'))
  assert.ok(!await p.isVisible('#surfaces .homes'))
  assert.equal(await p.locator('#map.noGround .cell').count(),regions.length)
  await p.click('#modelClose')
  await p.click('#more')
  const map=p.locator('#map')
  const start=await map.boundingBox()
  await p.mouse.move(850,420);await p.mouse.down();await p.mouse.move(715,315,{steps:5});await p.mouse.up()
  assert.ok((await map.boundingBox()).x<start.x-100)
  await p.click('#fit')
  await map.locator('[data-id="x4z0"]').click()
  await ready('x4z0')
  assert.equal(await p.textContent('h1'),'남산·충무로')
  await p.click('#modelLayers')
  assert.equal(await p.isChecked('#show-ground'),false)
  assert.equal(await p.isDisabled('#show-business'),true)
  await p.click('#show-ground')
  await p.click('[data-preset="all"]')
  await p.click('#modelClose')
  await p.setViewportSize({width:390,height:844})
  await p.locator('#expandMap').click()
  await verifyMap('x4z0')
  await p.click('#more')
  await p.waitForFunction(()=>document.querySelector('#surfaces canvas').getContext('2d').getImageData(0,0,2432,2048).data.some(n=>n>0))
  await p.click('#fit')
  await p.fill('#query','없는 곳')
  assert.equal(await p.locator('.places a').count(),0)
  await p.fill('#query','잠실 나루')
  assert.equal(await p.locator('.cell.match').count(),1)
  await p.press('#query','Enter')
  await ready('x9z2')
  await p.locator('#expandMap').click()
  await verifyMap('x9z2')
  await map.locator('.cell').first().click()
  await ready('x-6z-8')
  assert.equal(await p.textContent('h1'),'황룡산공원')
  assert.deepEqual(errors,[])
  console.log('Seoul map: all 304 links and cell centres, pan, keyboard, search, desktop and mobile 3D navigation OK')
 }finally{await browser.close()}
})()

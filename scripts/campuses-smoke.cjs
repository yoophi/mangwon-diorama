const {chromium}=require('playwright')
const assert=require('node:assert/strict')

;(async()=>{
 const {campuses}=await import('../src/campuses.js')
 const base=process.argv[2]||'http://127.0.0.1:4177/'
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  for(const width of [1200,390]){
   const page=await browser.newPage({viewport:{width,height:width===390?844:780},reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
   await page.goto(base+'metro.html')
   await page.waitForSelector('#walk:enabled',{state:'attached'})
   await page.click('#menuToggle')
   await page.click('#pins')
   await page.click('#menuClose')
   for(const term of ['홍대','연세대','서울대학교 관악']){
    const c=campuses.find(c=>c.name.startsWith(term)||c.alias.includes(term))
    await page.click('#search')
    await page.click('#findCampuses')
    const results=page.locator('#results')
    assert.equal(await results.locator('button').count(),campuses.length)
    assert(await results.evaluate(el=>el.scrollWidth<=el.clientWidth))
    await page.fill('#query',term)
    await results.getByRole('button',{name:c.name,exact:true}).click()
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await page.waitForFunction(([x,z])=>{
     const [a,,b]=location.hash.slice(3).split(',').map(Number),d=document.body.dataset
     return a===x&&b===z&&+d.visible>0&&d.visible===d.wanted&&!+d.blending
    },c.center)
    assert.equal(await page.innerText('#retry'),'')
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+term+width+'.jpg'})
   }
   await page.click('#menuToggle')
   await page.click('#modelLayers')
   await page.click('[data-preset="roads"]')
   await page.waitForFunction(()=>!document.querySelector('#labels').textContent.includes('서울대학교 관악'))
   await page.click('#show-ground')
   await page.click('[data-preset="all"]')
   await page.click('#modelClose')
   if(width===1200){
    await page.goto(base+'atlas.html#e')
    await page.waitForSelector('body[data-ready="e"]',{state:'attached'})
    await page.click('#near')
    await page.fill('#body input','홍문관')
    await page.locator('#list button').first().click()
    assert.match(await page.innerText('#card'),/홍문관/)
   }
   assert.deepEqual(errors,[])
   console.log(width,'campus search, focus and layers OK')
   await page.close()
  }
 }finally{await browser.close()}
})()

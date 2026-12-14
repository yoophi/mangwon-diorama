const {chromium}=require('playwright')
const assert=require('node:assert/strict')

;(async()=>{
 const base=process.argv[2]||'http://127.0.0.1:4177/'
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  for(const width of [1080,390]){
   const page=await browser.newPage({viewport:{width,height:width===390?844:760},reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
   await page.addInitScript(()=>localStorage.setItem('seoul-tour.clock.v1',JSON.stringify({date:'2026-07-15',minutes:820,quarter:1})))
   await page.goto(base)
   await page.waitForSelector('#walk:enabled',{state:'attached'})
   await page.click('#search')
   await page.click('#findSchools')
   assert.match(await page.innerText('#campusSummary'),/1,821개교 · 초 871 · 중 526 · 고 424/)
   for(const [term,name] of [['마포구 동교초','서울동교초등학교'],['성서중','성서중학교'],['홍익대학교사범대학부속여자고','홍익대학교사범대학부속여자고등학교']]){
    await page.fill('#query',term)
    assert(await page.locator('#results').evaluate(el=>el.scrollWidth<=el.clientWidth))
    await page.locator('#results').getByRole('button',{name,exact:true}).click()
    await page.waitForFunction(()=>{
     const d=document.body.dataset
     return +d.visible>0&&d.visible===d.wanted&&!+d.blending&&location.hash.startsWith('#v=')
    })
    assert.equal(await page.innerText('#resultName'),name)
    assert.equal(await page.innerText('#retry'),'')
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+width+'.jpg'})
    await page.click('#returnSearch')
    assert.equal(await page.inputValue('#query'),term)
   }
   await page.fill('#query','고등학교')
   assert.match(await page.innerText('#campusSummary'),/^424개교/)
   await page.click('#close')
   await page.click('#menuToggle')
   await page.click('#modelLayers')
   await page.click('[data-preset="roads"]')
   await page.click('#show-ground')
   await page.click('[data-preset="all"]')
   await page.click('#modelClose')
   if(width===1080){
    await page.goto(base+'atlas.html#c')
    await page.waitForSelector('body[data-ready="c"]',{state:'attached'})
    await page.goto(base+'mangwon.html')
    await page.waitForSelector('#loading',{state:'hidden'})
   }
   assert.deepEqual(errors,[])
   console.log(width,'school search, navigation and layer controls OK')
   await page.close()
  }
 }finally{await browser.close()}
})()

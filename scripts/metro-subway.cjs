const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1170,height:740},hasTouch:mobile,reducedMotion:'reduce'})
   page.setDefaultTimeout(12000)
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/')
   await page.goto(url.href+'#v=1700,28,60,0,0.9,'+(mobile?3200:5370))
   await page.waitForSelector('body[data-ready]')
   const station=name=>page.locator('#labels .station').filter({hasText:name})
   assert.equal(await page.locator('#labels button').count(),0)
   await page.click('#menuToggle')
   await page.waitForSelector('#tracks',{state:'hidden'})
   await page.click('#subway')
   await page.waitForSelector('#tracks')
   assert.equal(await station('홍대입구역').locator('span').count(),3)
   // Capture the current frame atomically. Streaming can replace the
   // label nodes between locator resolution and a computed-style read.
   const colors=await page.evaluate(()=>[...document.querySelectorAll('#labels .station[title^="홍대입구역"] span')].map(b=>getComputedStyle(b).backgroundColor))
   assert.equal(new Set(colors).size,3)
   const canvasColors=()=>page.evaluate(()=>{
    const c=document.querySelector('#tracks'),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data
    const colors=new Set()
    for(let i=0;i<p.length;i+=4)if(p[i+3]===255)colors.add(p[i]*65536+p[i+1]*256+p[i+2])
    return [colors.has(0x00a84d),colors.has(0xcd7c2f)]
   })
   assert.deepEqual(await canvasColors(),[true,true])
   await page.click('#lineChoice')
   assert.equal(await page.locator('#lineMenu button').count(),20)
   await page.getByRole('button',{name:'6호선',exact:true}).click()
   await station('홍대입구역').waitFor({state:'detached'})
   await station('합정역').waitFor()
   assert.equal(await station('합정역').locator('span').count(),2)
   assert.deepEqual(await canvasColors(),[false,true])
   await page.click('#menuToggle')
   await page.click('#pins')
   await page.waitForFunction(()=>!document.querySelector('#labels').childElementCount)
   assert.deepEqual(await canvasColors(),[false,true])
   await page.click('#pins')
   await page.click('#search')
   await page.fill('#query','신촌역')
   assert.equal(await page.locator('#results .station').count(),2)
   await page.fill('#query','강남역')
   await page.locator('#results .station').first().click()
   await station('강남역').waitFor()
   assert.equal(await page.innerText('#lineChoice'),'전체 노선')
   await page.click('#subwayClose')
   await page.waitForSelector('#tracks',{state:'hidden'})
   assert.equal(await page.locator('#labels button').count(),0)
   assert.deepEqual(errors,[])
   console.log(mobile?'mobile':'desktop','subway OK')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})

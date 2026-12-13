const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  for(const id of ['gangnam','mangwon']){
   const page=await b.newPage({viewport:{width:960,height:710},reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
   page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,250));errors.push(m.text().slice(0,100))}})
   const solo=id==='gangnam'
   await page.goto((process.argv[2]||'http://127.0.0.1:4177/')+'atlas.html'+(solo?'?gangnam':''))
   await page.waitForSelector('body[data-ready="'+(solo?'gangnam':'c')+'"]',{timeout:150000,state:'attached'})
   const snap=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png',timeout:90000})}
   await snap(id)
   if(!solo){
    assert.equal(await page.locator('#grid button:enabled').count(),8)
    await page.click('#n',{timeout:60000})
    await page.waitForSelector('body[data-ready="n"]',{state:'attached',timeout:90000})
    assert.equal(await page.locator('#grid button').count(),8)
    await snap('north')
   }else{
    await page.locator('#views button').nth(1).click()
    assert.match(await page.innerText('#card'),/98.79/)
    await snap('focus')
   }
   const change=await page.evaluate(async()=>{
    const $=s=>document.querySelector(s),counts=[]
    for(const n of [180,900]){
     $('#time').value=n;$('#time').dispatchEvent(new Event('input'))
     await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
     counts.push($('#volume').textContent)
    }
    $('#near').click();$('#body input').value='화장실';$('#body input').dispatchEvent(new Event('input'))
    const n=document.querySelectorAll('#list small').length
    $('#close').click();return [counts,n]
   })
   console.log(id,change,errors)
   assert.notEqual(change[0][0],change[0][1]);assert.ok(change[1]>20)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await b.close()}
})()

const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const {sites}=await import('../src/landmark-sites.js')
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
  const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/')
  for(const width of [1200,390]){
   const p=await b.newPage({viewport:{width,height:width===390?844:760},reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))})
   p.setDefaultTimeout(12000)
   await p.goto(url.href)
   await p.waitForSelector('#walk:enabled')
   await p.click('#pins')
   for(const site of sites){
    await p.click('#search')
    await p.click('#findSites')
    assert.equal(await p.locator('#results button').count(),sites.length)
    await p.getByRole('button',{name:site.name,exact:true}).click()
    await p.waitForFunction(s=>{
     const d=document.body.dataset
     const [x,,z]=location.hash.slice(3).split(',').map(Number)
     return x===s.x&&z===s.z&&d.landmarks.split(',').includes(s.id)&&+d.visible>0&&d.visible===d.wanted&&!+d.blending
    },site)
    const seen=await p.evaluate(()=>document.body.dataset.landmarks.split(','))
    assert.equal(seen.length,new Set(seen).size)
   }
   await p.click('#modelLayers')
   await p.click('[data-preset="roads"]')
   await p.waitForFunction(()=>document.body.dataset.landmarks==='')
   await p.click('#show-ground')
   await p.click('[data-preset="all"]')
   await p.click('#modelClose')
   await p.waitForFunction(()=>document.body.dataset.landmarks.includes('garden'))
   assert.deepEqual(errors,[])
   console.log(width,sites.length,'locations and layer restoration OK')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

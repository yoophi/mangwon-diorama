const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const {regions,radius}=await import('../src/regions.js')
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto((process.argv[2]||'http://127.0.0.1:4177/')+'atlas.html')
  const ready=id=>p.waitForSelector('body[data-ready="'+id+'"]',{state:'attached',timeout:90000})
  await ready('c')
  await p.getByText('구역표',{exact:true}).click()
  assert.equal(await p.locator('.chooser button').count(),regions.length)
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/chooser.png'})
  assert.ok(await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=innerWidth))
  const corner=regions.find(t=>t.x===-radius*2000&&t.z===-radius*2000)
  await p.locator('.chooser button').first().click();await ready(corner.id)
  assert.equal(await p.locator('#grid button:disabled').count(),5)
  await p.click('[data-to=labels]')
  assert.ok(await p.locator('dialog').isVisible())
  assert.deepEqual(errors,[]);console.log('chooser',regions.length,corner.id,'OK')
 }finally{await b.close()}
})()

const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1040,height:760},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto((process.argv[2]||'http://127.0.0.1:4177/')+'atlas.html#x4z0')
  await p.locator('#pins button',{hasText:'남산서울타워'}).first().click({timeout:60000})
  assert.match(await p.innerText('#card'),/236\.7/)
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/tower.png'})
  console.log('N Seoul Tower OK')
  await p.goto((process.argv[2]||'http://127.0.0.1:4177/')+'atlas.html#x9z2')
  await p.waitForFunction(()=>document.body.dataset.ready==='x9z2')
  await p.locator('#pins button',{hasText:'롯데월드타워'}).first().click({timeout:60000})
  assert.match(await p.innerText('#card'),/123층 · 대장 555/)
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/lotte.png'})
  assert.deepEqual(errors,[]);console.log('Lotte Tower OK')
 }finally{await b.close()}
})()

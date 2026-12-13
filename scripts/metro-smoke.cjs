const {chromium}=require('playwright'), assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
 for(const touch of [false,true]){
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1170,height:740},hasTouch:touch})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(9000)
 const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/').href
 await p.goto(url)
 await p.waitForSelector('body[data-ready]',{state:'attached'})
 const pose=async()=>p.evaluate(()=>location.hash.slice(3).split(',').map(Number))
 await p.waitForTimeout(500)
 const from=await pose()
 const [x,y]=touch?[128,460]:[380,410]
 if(touch){await p.touchscreen.tap(x,y);await p.touchscreen.tap(x,y)}
 else await p.mouse.dblclick(x,y)
 await p.waitForTimeout(800)
 const to=await pose()
 assert.deepEqual(to.slice(3),from.slice(3))
 assert.ok(Math.abs(to[0]-from[0])>500)
 const dx=(to[0]-from[0])*(touch?390:1170)/from[5]
 const dy=((to[2]-from[2])*Math.sin(from[4])-(to[1]-from[1])*Math.cos(from[4]))*(touch?390:1170)/from[5]
 assert.ok(Math.abs(dx+(touch?195:585)-x)<1)
 assert.ok(Math.abs(dy+(touch?422:370)-y)<1)
 await p.click('#back');await p.waitForTimeout(950)
 assert.deepEqual(await pose(),from)
 await p.click('#search');await p.fill('#query','홍대입구');await p.keyboard.press('Enter');await p.waitForTimeout(1000)
 assert.equal(await p.innerText('h1'),'홍대입구')
 assert.equal(await p.locator('dialog').isVisible(),false)
 if(!touch){
  // Both methods must preserve an oblique, rotated pose and must not toggle playback.
  await p.goto(url+'#v=7493,340,436,-0.5,0.75,1050')
  await p.waitForFunction(()=>{const d=document.body.dataset;return +d.visible&&d.wanted===d.visible})
  const before=await p.getAttribute('#play','aria-label')
  let v=await pose()
  const diff=[]
  for(const button of ['left','right']){
   if(button==='left')await p.keyboard.down('Space')
   await p.mouse.move(495,510);await p.mouse.down({button})
   await p.mouse.move(560,553,{steps:5});await p.mouse.up({button})
   if(button==='left')await p.keyboard.up('Space')
   await p.waitForTimeout(400)
   const dest=await pose()
   assert.deepEqual(v.slice(3),dest.slice(3));diff.push([dest[0]-v[0],dest[2]-v[2]])
   v=dest
  }
  assert.equal(await p.getAttribute('#play','aria-label'),before)
  assert.ok(Math.abs(diff[0][0])>10&&diff[0].every((n,i)=>Math.abs(n-diff[1][i])<.01))
  await p.click('#relief')
  await p.waitForSelector('body[data-cached="0"]')
  assert.equal(await p.innerText('#quality'),'서울 표고')
  await p.click('#relief')
  await p.click('#timeToggle')
  await p.click('#s3')
  await p.locator('#time').press('Home')
  await p.waitForSelector('body.night')
  await p.click('#modelLayers')
  await p.click('[data-preset="roads"]')
  for(const k of ['business','homes','trees','traffic'])assert.ok(await p.isDisabled('#show-'+k))
  assert.ok(await p.isDisabled('[data-preset="all"]'))
  await p.click('#show-ground')
  await p.click('[data-preset="all"]')
  await p.click('#modelClose')
  await p.click('#search')
  await p.fill('#query','롯데월드타워')
  await p.keyboard.press('Enter')
  await p.waitForFunction(()=>document.querySelector('h1').textContent==='잠실나루')
  await p.waitForFunction(()=>{const d=document.body.dataset;return +d.visible&&d.wanted===d.visible&&d.failed==='0'})
 }
 assert.deepEqual(errors,[])
 console.log(touch?'Double tap and search OK':'Double click, Space and secondary drag, terrain, time, layers and landmark OK')
 await p.close()
 }
 }finally{await b.close()}
})()

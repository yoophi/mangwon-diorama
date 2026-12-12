const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:930,height:720},reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,150));errors.push(m.text().slice(0,90))}})
  await p.goto((process.argv[2]||'http://127.0.0.1:4177/')+'atlas.html')
  for(const id of ['c','nw','n','ne','e','se','s','sw','w','c']){
   if(await p.locator('body').getAttribute('data-ready')!==id&&!(id==='c'&&!await p.locator('body').getAttribute('data-ready')))await p.click('#'+id,{timeout:70000})
   await p.waitForSelector('body[data-ready="'+id+'"]',{state:'attached',timeout:80000})
   const count=await p.locator('#grid button:enabled').count()
   assert.equal(count,id==='c'?8:id.length===2?3:5)
   if(process.env.SHOTS&&['c','nw','se'].includes(id))await p.screenshot({path:process.env.SHOTS+'/area-'+id+'.png',timeout:90000})
   console.log(id,count,await p.innerText('#volume'))
   if(id==='nw')await p.setViewportSize({width:390,height:844})
   if(id==='sw')await p.setViewportSize({width:930,height:720})
   assert.deepEqual(errors,[])
  }
 }finally{await b.close()}
})()

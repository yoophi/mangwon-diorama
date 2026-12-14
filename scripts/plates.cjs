// Regenerate the non-WebGL gallery from the local Mangwon build.
const {chromium}=require('playwright')
const {writeFileSync}=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:930}})
  await page.goto(new URL('mangwon.html',process.argv[2]||'http://127.0.0.1:4177/').href)
  await page.waitForSelector('#loading',{state:'hidden',timeout:60000})
  await page.evaluate(()=>document.querySelector('#play').click())
  for(const [k,sunset] of [1102,1155,1060,1034].entries()){
   for(const [j,minutes] of [870,sunset,1280].entries()){
    const data=await page.evaluate(async({k,minutes})=>{
     if(document.body.classList.contains('flat'))throw Error('WebGL unavailable')
     document.querySelector('#s'+k).click()
     const time=document.querySelector('#time')
     time.value=minutes
     time.dispatchEvent(new Event('input'))
     await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
     return document.querySelector('#scene').toDataURL('image/webp',.92).split(',')[1]
    },{k,minutes})
    const image=Buffer.from(data,'base64')
    if(image.length<10000||image.toString('ascii',8,12)!=='WEBP')throw Error('Invalid capture')
    writeFileSync('public/shots/'+k+'-'+j+'.webp',image)
   }
  }
 }finally{await browser.close()}
})()

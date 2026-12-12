const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const {regions,radius,neighbors}=await import('../src/regions.js')
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:930,height:720},reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,150));errors.push(m.text().slice(0,90))}})
  await p.goto((process.argv[2]||'http://127.0.0.1:4177/')+'atlas.html')
  const ids=['c']
  const start=process.env.OUTER_ONLY?radius:1
  for(let k=1;k<start;k++)ids.push(regions.find(t=>t.x===-2000*k&&t.z===-2000*k).id)
  for(let r=start;r<=radius;r++){
   const point=(x,z)=>ids.push(regions.find(t=>t.x===x*2000&&t.z===z*2000).id)
   for(let x=-r;x<r;x++)point(x,-r)
   for(let z=-r;z<r;z++)point(r,z)
   for(let x=r;x>-r;x--)point(x,r)
   for(let z=r;z>-r;z--)point(-r,z)
   if(r<radius)point(-r,-r)
  }
  for(let k=radius-1;k>=0;k--)ids.push(regions.find(t=>t.x===-k*2000&&t.z===-k*2000).id)
  for(const id of ids){
   if(await p.locator('body').getAttribute('data-ready')!==id&&!(id==='c'&&!await p.locator('body').getAttribute('data-ready')))await p.click('#'+id,{timeout:70000})
   await p.waitForSelector('body[data-ready="'+id+'"]',{state:'attached',timeout:80000})
   const count=await p.locator('#grid button:enabled').count()
   assert.equal(count,neighbors(regions.find(t=>t.id===id)).filter(n=>n.target&&!n.center).length)
   if(process.env.SHOTS&&['c','nw','se','x3z-1','x3z1','x-3z-3'].includes(id))await p.screenshot({path:process.env.SHOTS+'/area-'+id+'.png',timeout:90000})
   console.log(id,count,await p.innerText('#volume'))
   if(id==='nw')await p.setViewportSize({width:390,height:844})
   if(id==='sw'||id==='x3z-1')await p.setViewportSize({width:930,height:720})
   assert.deepEqual(errors,[])
  }
 }finally{await b.close()}
})()

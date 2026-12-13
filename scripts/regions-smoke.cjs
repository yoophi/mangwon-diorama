const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const {regions,radius,neighbors,bounds}=await import('../src/regions.js')
 const ids=['c']
 let x=0,z=0
 function go(i,j){
  while(x!==i||z!==j){
   x+=Math.sign(i-x);z+=Math.sign(j-z)
   ids.push(regions.find(t=>t.x===x*2000&&t.z===z*2000).id)
  }
 }
 const start=process.env.OUTER_ONLY?radius:1
 for(let r=start;r<=radius;r++){
  const {west,east,north,south}=bounds(r)
  if(north===r)go(-west,-north)
  go(east,-north);go(east,south)
  if(south===r)go(-west,south)
  if(west===r)go(-west,1-north)
 }
 go(0,0)
 for(const t of regions)if(Math.max(Math.abs(t.x),Math.abs(t.z))>=2000*start)assert.ok(ids.includes(t.id),t.id)
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const desktop={width:930,height:720},mobile={width:390,height:844}
  const p=await b.newPage({viewport:desktop,reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,150));errors.push(m.text().slice(0,90))}})
  await p.goto((process.argv[2]||'http://127.0.0.1:4177/')+'atlas.html')
  const {north,east,west}=bounds(radius)
  const checked=new Set()
  for(const [i,id] of ids.entries()){
   if(i===1||i===ids.length-1)await p.click('#'+id,{timeout:70000})
   else if(i)await p.evaluate(id=>document.getElementById(id).click(),id)
   await p.waitForFunction(id=>document.body.dataset.ready===id,id,{timeout:80000})
   const [count,volume,title]=await p.evaluate(()=>[document.querySelectorAll('#grid button:enabled').length,document.querySelector('#volume').textContent,document.querySelector('h1').textContent])
   const q=regions.find(t=>t.id===id)
   assert.equal(title,q.name)
   if(process.env.CHECK_LAYERS&&!checked.has(id)){
    const ok=await p.evaluate(async()=>{
     const $=s=>document.querySelector(s)
     const frame=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
     $('#modelLayers').click()
     await Promise.resolve()
     $('#show-ground').click()
     await frame()
     const locked=['homes','business','other','trees','traffic'].every(k=>{
      const input=$('#show-'+k)
      return input.disabled&&!input.checked
     })
     const roads=$('#show-roads').checked&&!$('#pins').children.length
     $('#show-ground').click()
     const clear=!$('#show-homes').checked&&!$('#show-business').checked
     $('[data-preset="all"]').click()
     $('#modelClose').click()
     await frame()
     return locked&&roads&&clear&&$('#show-business').checked
    })
    assert.ok(ok,id)
    checked.add(id)
   }
   assert.equal(count,neighbors(q).filter(n=>n.target&&!n.center).length)
   if(process.env.SHOTS&&['x'+east+'z0','x'+east+'z-'+north,'x-'+west+'z-'+north].includes(id))await p.screenshot({path:process.env.SHOTS+'/area-'+id+'.png',timeout:90000})
   console.log(id,count,volume)
   if(i===0)await p.setViewportSize(mobile)
   if(id==='x'+east+'z-'+north)await p.setViewportSize(desktop)
   assert.deepEqual(errors,[])
  }
  if(process.env.CHECK_LAYERS)console.log('Layer switching OK in',checked.size,'regions')
  console.log('round trip',ids.length,'views,',regions.length,'regions OK')
 }finally{await b.close()}
})()

const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL})
 try{
  const p=await b.newPage({viewport:{width:1200,height:760},reducedMotion:'reduce'})
  const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/')
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))})
  const probes=[[-655,640],[-850,240],[-413,750],[30,944]]
  function water(pixels,label){
   for(const [r,g,b] of pixels)assert.ok(b>r+20&&g>r,label+' '+[r,g,b])
  }
  for(const [level,span] of [[0,11500],[1,5900],[1.5,2600],[2,1600],[3,410]]){
   url.hash='v=-655,6,640,0,1.5707,'+span
   url.searchParams.set('check',level)
   await p.goto(url.href)
   await p.waitForSelector('#walk:enabled',{state:'attached'})
   await p.waitForFunction(level=>{
    const d=document.body.dataset
    return +d.lod===level&&(!level||(+d.visible&&d.visible===d.wanted&&!+d.blending))
   },level)
   if(!level){
    const colors=await p.evaluate(async points=>{
     const img=new Image()
     img.src=getComputedStyle(document.querySelector('#mini')).backgroundImage.split('"')[1]
     await img.decode()
     const ctx=document.createElement('canvas').getContext('2d')
     return points.map(([x,z])=>{
      ctx.drawImage(img,Math.round((x+13000)*128/2000),Math.round((z+17000)*128/2000),1,1,0,0,1,1)
      return [...ctx.getImageData(0,0,1,1).data]
     })
    },probes)
    water(colors,'overview bitmap')
   }
   async function sample(){
    return p.evaluate(({points,span})=>{
     const scene=document.getElementById('scene')
     const ctx=document.createElement('canvas').getContext('2d')
     return points.map(([x,z])=>{
      const i=scene.width*(.5+(x+655)/span),j=scene.height/2+scene.width*(z-640)/span
      ctx.drawImage(scene,Math.round(i),Math.round(j),1,1,0,0,1,1)
      return [...ctx.getImageData(0,0,1,1).data]
     })
    },{points:level>=2?probes.slice(0,1):probes,span})
   }
   water(await sample(),'LOD '+level)
   await p.click('#menuToggle')
   await p.click('#modelLayers')
   await p.uncheck('#show-waves')
   await p.waitForTimeout(200)
   water(await sample(),'base LOD '+level)
   await p.click('[data-preset=roads]')
   assert(await p.isDisabled('#show-waves'))
   await p.click('#show-ground')
   await p.click('[data-preset=all]')
   console.log('LOD',level,'OK')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(error=>{console.error(error);process.exitCode=1})

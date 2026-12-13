// Measure active movement, with a key event for every animation frame.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL,args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height] of [[1512,806],[390,844]]){
  const p=await browser.newPage({viewport:{width,height}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))})
  const url=new URL('metro.html',process.argv[2]||'http://127.0.0.1:4177/')
  const locations={namsan:[7493,240,436],lotte:[17600,260,4734],dongdaemun:[10000,32,-2000],river:[3247,110,3924]}
  for(const [name,point] of Object.entries(locations)){
   await p.goto(url+'?case='+name+'#v='+point.join()+',-0.3,0.75,'+Math.min(width,1200)*2.5)
   await p.waitForFunction(()=>{
    const d=document.body.dataset
    return d.lod==='1.5'&&+d.visible&&d.wanted===d.visible&&d.covered===d.cells&&!+d.blending
   })
   await p.waitForTimeout(500)
   const result=await p.evaluate(async()=>{
    const frames=[],scene=document.querySelector('#scene')
    const gl=scene.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
    let last
    for(let i=0;i<=70;i++){
     const time=await new Promise(requestAnimationFrame)
     if(i>10)frames.push(time-last)
     last=time
     scene.dispatchEvent(new KeyboardEvent('keydown',{key:i%6<3?'ArrowLeft':'ArrowRight',bubbles:true}))
    }
    const {mb,counts,failed}=document.body.dataset
    frames.sort((a,b)=>a-b)
    return {mb,counts,failed,p95:frames[56].toFixed(1),gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
   })
   if(name==='namsan')console.log(result.gpu)
   console.log(width,name,result.counts,result.mb+' MiB',result.p95+' ms')
   assert.equal(result.failed,'0')
   assert.ok(+result.counts.split(',')[1]>0)
   assert.deepEqual(errors,[])
  }
  await p.close()
 }
 }finally{await browser.close()}
})()

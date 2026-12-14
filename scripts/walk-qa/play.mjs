const fs=await import('node:fs/promises')
const courses=await (await fetch(base+'courses.json')).json()
const done=await fs.readFile(dir+'/play.json','utf8').then(JSON.parse,()=>({}))
await p.cdp('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false})
try{
 for(const {id,length} of courses){
  if(done[id])continue
  await p.goto(base+'metro.html?walk='+id+'&camera=first&giant=0')
  await p.waitForFunction(()=>window.review?.ready,undefined,{timeout:20000})
  await p.evaluate(length=>{ window.playResult=null;(async()=>{
   const q=window.review,button=document.getElementById('walkPlay'),slider=document.getElementById('walkSeek')
   const next=()=>new Promise(r=>requestAnimationFrame(r))
   if(q.playing)button.click()
   slider.value=0;slider.dispatchEvent(new Event('input'))
   while(!q.ready||q.distance!==0)await next()
   let prev=0,frames=0,fail=0,wait=0,normal=0,step=0
   const initial=q.layers
   button.click()
   const start=performance.now()
   do{
    await next()
    if(performance.now()-start>65000)throw Error('timeout '+q.distance+' '+q.ready)
    if(!q.ready){wait++;continue}
    if(+document.body.dataset.failed)fail++
    if(!q.pos.every(Number.isFinite)||q.layers!==initial||q.mode!=='first')throw Error('pose')
    const d=q.distance-prev
    if(d<0||d>3.001)throw Error('step '+d)
    if(d>0)frames++
    prev=q.distance
    if(!q.step&&frames>=12){normal=q.distance;q.step=3}
    step=Math.max(step,d)
   }while(q.playing||!q.ready)
   if(q.distance!==length||!normal||fail)throw Error('end '+q.distance+' errors '+fail)
   return {distance:q.distance,frames,step,normal,fail,wait}
  })().then(r=>window.playResult=r,e=>window.playResult={error:String(e)})},length)
  await p.waitForFunction(()=>!!window.playResult,undefined,{timeout:78000})
  const result=await p.evaluate(()=>window.playResult)
  if(result.error)throw Error(id+' '+result.error)
  done[id]=result
  console.log(id,result.frames,result.fail)
  await fs.writeFile(dir+'/play.json',JSON.stringify(done,null,2))
 }
}finally{
 await p.cdp('Emulation.clearDeviceMetricsOverride',{})
}

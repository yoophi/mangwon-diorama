const fs=await import('node:fs/promises')
const courses=(await (await fetch(after+'courses.json')).json())
await p.cdp('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false})
const extra={
 cheonggye:[105,130,260,284,410,439,703,878],naksan:[45],samcheong:[14],yeouido:[568],hongje:[490]
}
try{
for(const night of [false,true])for(const [index,{id,length,bend}] of courses.entries()){
 if(night&&index>=3)break
 // Alternate ordering to avoid always warming the browser for one build.
 for(const [phase,base] of (index%2?[['after',after],['before',before]]:[['before',before],['after',after]])){
 const dir=root+'/'+phase+'/'
 await fs.mkdir(dir,{recursive:true})
 const key=id+(night?'-night':'')
 if((await fs.stat(dir+key+'.json').catch(()=>null)))continue
 await p.goto(base+'metro.html?walk='+id+'&camera=first&giant=0'+(night?'&night=1':''))
 await p.cdp("Page.bringToFront")
 await p.waitForFunction(()=>window.review?.ready,undefined,{timeout:14000})
 await p.evaluate(({id,bend,length,anchors})=>{
  window.samples=null
  ;(async()=>{
  const q=window.review,$=s=>document.getElementById(s),delay=()=>new Promise(r=>requestAnimationFrame(r))
  const data=document.body.dataset
  const refresh=async()=>{
   const f=q.frame
   q.update()
   for(let j=0;j<600;j++){
    await delay()
    if(q.frame>f&&q.ready&&data.visible===data.wanted&&data.blending==='0'&&!Number(data.failed))return
    q.update()
   }
   throw Error(id+' stalled at '+q.distance+' / '+data.visible+' / '+data.wanted+' / '+data.failed)
  }
  if(q.playing)$('walkPlay').click()
  const points=[],c=$('scene')
  const seek=async d=>{
   $('walkSeek').value=d
   $('walkSeek').dispatchEvent(new Event('input'))
   await refresh()
   if(Math.abs(q.distance-d)>.01||q.playing)throw Error('seek '+d+' / '+q.distance)
  }
  if(c.width!==960||c.height!==540)throw Error('size '+c.width+'x'+c.height)
  const metrics={id,length,width:c.width,height:c.height,time:$('timeLabel').textContent,points}
  for(let [name,d] of [['0',0],['25',length*.25],['50',length/2],['bend',bend],['75',length*.75],['100',length],...anchors.map(m=>['at'+m,m])]){
   await seek(d)
   for(let j=0;j<3;j++)await refresh()
   const dt=[],calls=[]
   for(let j=0;j<12;j++){
    const prev=q.ms
    await refresh()
    dt.push(+(q.ms-prev).toFixed(2));calls.push(q.calls)
   }
   const pos=q.pos,angle=q.angle,layers=q.layers
   const img=c.toDataURL('image/webp',.85).split(',')[1]
   points.push({name,d,pos,angle,dt,calls,layers,img,focused:document.hasFocus()&&!document.hidden})
   if(name==='50'){
    for(const mode of ['Rear','Bird','First']){
     $('walk'+mode).click()
     await refresh()
     if(q.mode!==mode.toLowerCase()||q.layers!==layers||Math.abs(q.distance-d)>.01||q.playing)throw Error('switch '+id+mode)
    }
    metrics.switches=3
   }
  }
  return metrics
  })().then(data=>window.samples=data,e=>window.samples={error:String(e)})
 },{id,bend,length,anchors:night?[]:extra[id]||[]})
 await p.waitForFunction(()=>!!window.samples,undefined,{timeout:50000})
 const result=await p.evaluate(()=>window.samples)
 if(result.error)throw Error(id+' '+result.error)
 for(const point of result.points){
  await fs.writeFile(dir+key+'-'+point.name+'.webp',Buffer.from(point.img,'base64'))
  delete point.img
 }
 await fs.writeFile(dir+key+'.json',JSON.stringify(result))
 console.log(phase,key,result.points.length,result.time)
 }
}
}
finally{await p.cdp('Emulation.clearDeviceMetricsOverride',{})}

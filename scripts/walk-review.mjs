// Offline QA only. Rebundle the viewer with a frame observer and deterministic
// weather, then serve it on loopback alongside an existing build. No hooks
// from this file enter the published site.
import {build} from 'esbuild'
import {createServer} from 'node:http'
import {readFileSync,createReadStream,statSync} from 'node:fs'
import {extname} from 'node:path'
import {courses} from '../src/walk-courses.js'

const bundle=await build({
 entryPoints:['src/metro.js'],bundle:true,format:'esm',minify:true,write:false,
 plugins:[{name:'observe',setup(b){
  b.onLoad({filter:/\/(metro|walk-playback|clock-ui)\.js$/},({path})=>{
   let contents=readFileSync(path,'utf8')
   if(path.endsWith('/metro.js')){
    contents=contents.replace('if(lens)walk.tour.render(renderer,sun,lens)',`if(lens){
     walk.tour.render(renderer,sun,lens)
     const q=window.review
     Object.assign(q,{frame:(q.frame||0)+1,ms:now,calls:renderer.info.render.calls,
      pos:lens.position.toArray(),angle:lens.quaternion.toArray(),layers:JSON.stringify(layers),update})
    }`)
   }else if(path.endsWith('walk-playback.js')){
    contents=contents.replace('const active=()=>!hud.hidden',`const active=()=>!hud.hidden
     const review=window.review={step:0}`)
     .replace('distance+dt*speed*walkingSpeed(rig.height)','distance+(review.step||dt*speed*walkingSpeed(rig.height))')
     .replace('slider.value=distance','Object.assign(review,{distance,playing,ready,mode:rig.mode});slider.value=distance')
   }else contents=contents.replace('const clock=sceneClock()',`const clock=sceneClock({store:()=>({getItem:()=>JSON.stringify({date:'2026-05-15',quarter:0,minutes:location.search.includes('night')?1290:870})})})`)
   return {contents,loader:'js'}
  })
 }}]
})
const file=bundle.outputFiles[0].contents
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json'}
const info=courses.map(c=>{
 // An additional sightline at the most pronounced bend away from the
 // quarter-distance samples, including nearly straight routes.
 const trail=c.trail,angle=s=>trail.sample(s).heading
 let bend=0,turn=-1
 for(let i=8;i<trail.length-8;i++){
  const t=1-Math.cos(angle(i+6)-angle(i-6))
  if(t>turn&&Math.abs(i-Math.round(i*4/trail.length)*trail.length/4)>12){bend=i;turn=t}
 }
 return {id:c.id,length:trail.length,bend}
})
const port=Number(process.env.PORT||4287)
createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)
 res.setHeader('Content-Type',types[extname(name)]||'application/octet-stream')
 if(name==='metro.js')return res.end(file)
 if(name==='courses.json')return res.end(JSON.stringify(info))
 if(!/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.[a-z0-9]+$/.test(name)||/(?:^|\/)(private|Private)\//.test(name)
  ||!statSync('dist/'+name,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
 createReadStream('dist/'+name).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/metro.html?walk=yeonnam&camera=first&giant=0'))

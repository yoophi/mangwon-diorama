import {dataVersion} from './metro-grid.js'
import {route} from './walk-route.js'

// A later drag, height change or exit must never apply an older worker reply.
export function walkPlanner(driving=false){
 let worker,timer
 function cancel(){
  clearTimeout(timer)
  worker?.terminate()
  worker=null
 }
 function plan(points,{height,passThrough,delay=0},done){
  cancel()
  if(passThrough){
   done(null,route(points))
   return
  }
  if(delay)timer=setTimeout(()=>detour(points,height,done),delay)
  else detour(points,height,done)
 }
 function detour(points,height,done){
  const failure='경로를 계산하지 못했습니다. 다시 시도해 주세요.'
  let task
  try{task=new Worker((driving?'./drive-worker.js':'./walk-worker.js')+dataVersion,{type:'module'})}
  catch{done(failure);return}
  worker=task
  function finish({error,path,marks,adjusted,segments,gaps}){
   if(worker!==task)return
   cancel()
   done(error,error?null:{...route(path,marks),adjusted,segments,gaps})
  }
  task.onmessage=e=>finish(e.data)
  task.onmessageerror=task.onerror=()=>finish({error:failure})
  task.postMessage({points,height})
 }
 return {plan,cancel}
}

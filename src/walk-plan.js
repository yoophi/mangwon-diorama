import {dataVersion} from './metro-grid.js'
import {route} from './walk-route.js'

// A later drag, height change or exit must never apply an older worker reply.
export function walkPlanner(){
 let worker
 function cancel(){
  worker?.terminate()
  worker=null
 }
 function plan(points,height,done){
  cancel()
  const failure='경로를 계산하지 못했습니다. 다시 시도해 주세요.'
  let task
  try{task=new Worker('./walk-worker.js'+dataVersion,{type:'module'})}
  catch{done(failure);return}
  worker=task
  function finish({error,path,marks,adjusted}){
   if(worker!==task)return
   cancel()
   done(error,error?null:{...route(path,marks),adjusted})
  }
  task.onmessage=e=>finish(e.data)
  task.onmessageerror=task.onerror=()=>finish({error:failure})
  task.postMessage({points,height})
 }
 return {plan,cancel}
}

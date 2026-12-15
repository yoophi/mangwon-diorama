// Only a public HTTPS feed URL may be embedded in a static deployment.
const endpoint=typeof TRAFFIC_FEED==='undefined'?'':TRAFFIC_FEED
const ttl=10*60*1000
let speeds=new Map()
const phases=new Map()

export function readTraffic(data,now=Date.now()){
 const valid=new Map()
 if(data?.sample||!Number.isSafeInteger(data?.fetchedAt)||data.fetchedAt>now+30000||now-data.fetchedAt>=ttl)return valid
 for(const [id,v] of Object.entries(data.kmh||{})){
  if(/^\d{10}$/.test(id)&&Number.isFinite(v)&&v>=0&&v<=130)valid.set(id,v/3.6)
 }
 return valid
}

export function trafficSpeed(id,v){
 return speeds.has(id)?Math.sign(v)*speeds.get(id):v
}

// All copies in adjacent 500 m cells sample the same continuous phase.
// Replacing a speed must not multiply it by the entire session duration.
export function trafficDistance(id,v,time,speed=trafficSpeed(id,v)){
 if(!id)return time*v
 const key=id+':'+v
 let phase=phases.get(key)
 if(!phase||time<phase.t){
  if(speed===v)return time*v
  phase={t:time,d:time*v,speed}
  phases.set(key,phase)
 }
 const d=phase.d+(time-phase.t)*phase.speed
 if(phase.speed!==speed)Object.assign(phase,{t:time,d,speed})
 return d
}

export function trafficFeed(label,url=endpoint){
 let timer,expiry,request,active=false
 function clear(){
  speeds=new Map()
  label.textContent='차량 · 기본 속도'
  clearTimeout(expiry)
 }
 async function poll(){
  const current=request=new AbortController()
  const timeout=setTimeout(()=>current.abort(),10000)
  try{
   const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:current.signal})
   if(!r.ok)throw Error()
   const data=await r.json()
   if(request!==current)return
   const next=readTraffic(data)
   if(!next.size)throw Error()
   speeds=next
   label.textContent='TOPIS · '+speeds.size+'개 방향별 구간'
   clearTimeout(expiry)
   expiry=setTimeout(clear,data.fetchedAt+ttl-Date.now())
  }catch{
   if(request===current)clear()
  }finally{
   clearTimeout(timeout)
   if(request===current)timer=setTimeout(poll,300000)
  }
 }
 clear()
 return live=>{
  if(!url||live===active)return
  active=live
  if(live)poll()
  else{
   request?.abort();request=null
   clearTimeout(timer);clear()
  }
 }
}

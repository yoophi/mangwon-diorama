import {followCamera,trackLocation} from './metro-gps.js'

export const locationMessages={
 insecure:'HTTPS에서 열어 주세요',
 unsupported:'이 브라우저는 위치를 지원하지 않아요',
 denied:'사이트 설정에서 위치를 허용해 주세요',
 unavailable:'기기 위치 설정을 확인해 주세요',
 timeout:'위치 확인 시간 초과 · 다시 시도해 주세요',
 outside:'현재 위치가 서울 지도 범위 밖이에요'
}

export function locationControl(view,{begin,update,gpsOverlay,ground,reduced}){
 const button=document.querySelector('#locate'),status=document.querySelector('#gpsStatus')
 const camera=followCamera(view)
 let timer,lost=false
 function message(text){
  if(status.textContent!==text)status.textContent=text
  status.hidden=!text
 }
 const watch=trackLocation(({waiting,fix,error,stale,recovered})=>{
  clearTimeout(timer)
  button.setAttribute('aria-pressed',String(watch.active))
  button.title=waiting?'위치 확인 취소':watch.active?'내 위치 따라가기 중지':'내 위치 따라가기'
  if(waiting)return message('위치 확인 중…')
  lost=!!stale
  if(!fix)gpsOverlay(stale?camera.marker:null,view,lost)
  if(stale)return message(camera.point?'GPS 갱신 대기 · 마지막 위치':'정확한 위치 대기 중…')
  if(fix){
   if(!camera.point)begin()
   camera.target(fix,innerWidth/innerHeight,performance.now(),recovered)
   const metres=Math.ceil(fix.accuracy)
   message('따라가는 중 · ±'+(metres>=1000?(metres/1000).toFixed(1)+' km':metres+' m'))
  }else{
   camera.stop()
   message(locationMessages[error]||'')
   if(error)timer=setTimeout(()=>message(''),6500)
  }
  update()
 })
 button.onclick=()=>{
  if(watch.active)watch.stop()
  else watch.start(navigator.geolocation,window.isSecureContext)
 }
 button.hidden=false
 const stop=()=>watch.stop()
 window.addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function step(now){
  if(camera.step(now,ground,reduced.matches))update()
 }
 function draw(){
  const p=camera.marker
  if(p)gpsOverlay(p,view,lost)
 }
 return {step,draw,stop,zoom:camera.zoom,get active(){return watch.active}}
}

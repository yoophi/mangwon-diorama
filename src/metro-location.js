import {followCamera,trackLocation} from './metro-gps.js'

export const locationMessages={
 insecure:'HTTPS에서 열어 주세요',
 unsupported:'이 브라우저는 위치를 지원하지 않아요',
 denied:'사이트 설정에서 위치를 허용해 주세요',
 unavailable:'기기 위치 설정을 확인해 주세요',
 timeout:'위치 확인 시간 초과 · 다시 시도해 주세요',
 outside:'현재 위치가 서울 지도 범위 밖이에요'
}

export function locationControl(view,{begin,update,gpsArrow,ground,project,reduced}){
 const button=document.querySelector('#locate'),status=document.querySelector('#gpsStatus')
 const marker=document.querySelector('#gpsPoint'),camera=followCamera(view)
 let timer
 function message(text){
  if(status.textContent!==text)status.textContent=text
  status.hidden=!text
 }
 const watch=trackLocation(({waiting,fix,error,stale,recovered})=>{
  clearTimeout(timer)
  button.setAttribute('aria-pressed',String(watch.active))
  button.title=waiting?'위치 확인 취소':watch.active?'내 위치 따라가기 중지':'내 위치 따라가기'
  if(waiting)return message('위치 확인 중…')
  marker.classList.toggle('stale',!!stale)
  if(!fix)gpsArrow()
  if(stale)return message(camera.point?'GPS 갱신 대기 · 마지막 위치':'정확한 위치 대기 중…')
  if(fix){
   if(!camera.point)begin()
   camera.target(fix,innerWidth/innerHeight,performance.now(),recovered)
   const metres=Math.ceil(fix.accuracy)
   message('따라가는 중 · ±'+(metres>=1000?(metres/1000).toFixed(1)+' km':metres+' m'))
  }else{
   camera.stop()
   marker.hidden=true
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
  if(!p)return
  const y0=view.x===p.x&&view.z===p.z?view.y:ground(p.x,p.z)
  const [x,y]=project(p.x,y0,p.z)
  marker.hidden=x<0||x>innerWidth||y<0||y>innerHeight
  const arrow=gpsArrow(!marker.hidden&&!marker.classList.contains('stale')?p:null)
  marker.classList.toggle('covered',!!arrow&&Math.hypot(x-arrow.x,y-arrow.y)<22)
  if(marker.hidden)return
  // A horizontal circle projects to an ellipse in the orthographic view.
  const d=2*p.accuracy*innerWidth/view.span
  marker.style.left=x+'px';marker.style.top=y+'px'
  // Very coarse network fixes may cover the whole viewport at street zoom.
  if(d*Math.sin(view.e)>2*Math.hypot(innerWidth,innerHeight)){
   marker.style.width=marker.style.height='0px'
   return
  }
  marker.style.width=d+'px';marker.style.height=d*Math.sin(view.e)+'px'
 }
 return {step,draw,stop,zoom:camera.zoom,get active(){return watch.active}}
}

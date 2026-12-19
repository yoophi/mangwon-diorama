// Each HUD owns its exit control. A drive HUD is recreated on each start.
export function tourExit(hud,leave,parameter,signal){
 const button=document.createElement('button')
 button.id=hud.id.replace(/Hud$/,'Exit')
 button.type='button'
 button.className='glass tourExit'
 button.title='종료하고 지도로 돌아가기 (Esc)'
 button.setAttribute('aria-label','종료')
 button.setAttribute('aria-keyshortcuts','Escape')
 button.innerHTML='<svg width="19" height="19" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
 button.onclick=()=>{
  // A refresh after leaving a deep link should open the map, not restart a tour.
  const url=new URL(location.href)
  if(url.searchParams.has(parameter)){
   url.searchParams.delete(parameter)
   history.replaceState(history.state,'',url)
  }
  leave()
  document.getElementById('menuToggle')?.focus({preventScroll:true})
 }
 hud.append(button)
 window.addEventListener('keydown',e=>{
  if(hud.hidden||e.key!=='Escape'||e.isComposing)return
  e.stopImmediatePropagation()
  e.preventDefault()
  if(!e.repeat)button.click()
 },{capture:true,signal})
}

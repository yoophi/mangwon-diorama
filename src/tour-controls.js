import {tourExit} from './tour-exit.js'

const shapes={
 hide:'<path d="M3 3l18 18M9 5.4Q16 3 22 12l-3 4M6 7l-4 5q6 9 15 6M10 10a3 3 0 0 0 4 4"/>',
 show:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
 route:'<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M8 6h8a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h8"/>',
 pause:'<path d="M8 6v12m8-12v12" stroke-width="4"/>',
 play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
 replay:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>'
}
function icon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>'
}
export function playLabel(button,label){
 if(button.title===label)return
 button.title=label
 button.setAttribute('aria-label',label)
 button.innerHTML=icon(label==='일시 정지'?'pause':label.startsWith('다시')?'replay':'play')
}

// Transport and camera state belong to the simulation. Hiding the chrome
// keeps every control mounted, including unsaved route and camera settings.
export function tourControls(hud,leave,parameter,update,signal){
 const get=selector=>hud.querySelector(selector)
 const dock=get('.tourDock'),bar=get('.tourActions')
 const toggle=document.createElement('button')
 toggle.className='glass tourToggle'
 toggle.type='button'
 toggle.setAttribute('aria-keyshortcuts','H')
 hud.append(toggle)
 tourExit(hud,leave,parameter,signal)
 const camera=document.createElement('button'),route=document.createElement('button')
 camera.innerHTML=icon('camera')+'<span>버드뷰</span>'
 camera.setAttribute('aria-label','시점 조절')
 route.innerHTML=icon('route')+'경로'
 bar.append(camera,route)
 const label=camera.querySelector('span')
 const routeSheet=get('.tourRoute')
 const sheets=[[camera,get('.tourCamera'),'시점 조절'],[route,routeSheet,'경로 설정']]
 function open(selected){
  for(const [button,sheet] of sheets){
   sheet.hidden=button!==selected
   button.setAttribute('aria-expanded',String(!sheet.hidden))
  }
  dock.classList.toggle('expanded',!!selected)
 }
 for(const [button,sheet,title] of sheets){
  sheet.id=hud.id+(button===camera?'Camera':'Route')
  button.setAttribute('aria-controls',sheet.id)
  const heading=document.createElement('div')
  heading.className='tourSheetTop'
  heading.innerHTML='<strong>'+title+'</strong><button>완료</button>'
  heading.lastChild.onclick=()=>{open(null);button.focus({preventScroll:true});update()}
  sheet.prepend(heading)
  button.onclick=()=>{
   open(button)
   dock.scrollTop=0
   heading.lastChild.focus({preventScroll:true})
   update()
  }
 }
 function hide(clean){
  hud.classList.toggle('tourClean',clean)
  toggle.innerHTML=icon(clean?'show':'hide')
  toggle.title=clean?'UI 표시 (H)':'UI 모두 숨기기 (H)'
  toggle.setAttribute('aria-label',toggle.title)
 }
 toggle.onclick=()=>{
  hide(!hud.classList.contains('tourClean'))
  toggle.focus({preventScroll:true})
  update()
 }
 window.addEventListener('keydown',event=>{
  if(hud.hidden||event.isComposing||event.repeat||event.ctrlKey||event.altKey||event.metaKey)return
  if(event.code!=='KeyH'||event.target.closest?.('select,textarea,input:not([type=range]),[contenteditable]'))return
  event.preventDefault()
  event.stopImmediatePropagation()
  toggle.click()
 },{capture:true,signal})
 function reset(){hide(false);open(null)}
 reset()
 return {
  reset,
  zoom(magnify){
   const row=document.createElement('div')
   row.className='tourZoom'
   row.innerHTML='확대 <button aria-label="축소">−</button><button aria-label="확대">+</button>'
   row.firstElementChild.onclick=()=>magnify(1.2)
   row.lastElementChild.onclick=()=>magnify(1/1.2)
   const sheet=get('.tourCamera')
   sheet.insertBefore(row,sheet.lastElementChild)
  },
  setView(name){
   if(label.textContent===name)return
   label.textContent=name
   camera.setAttribute('aria-label','시점 조절 · '+name)
  },
  get editing(){return !routeSheet.hidden},
  close(){open(null);update()}
 }
}

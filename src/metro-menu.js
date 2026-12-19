// Preserve map gestures while the menu is open. Navigating dismisses it,
// while zoom and display toggles stay in reach for repeated adjustments.
export function mapMenu($,sync){
 const menu=$('#mapMenu'),toggle=$('#menuToggle'),help=$('#mapHelp')
 function show(open){
  menu.hidden=!open
  toggle.setAttribute('aria-expanded',open)
  if(open){
   help.open=false
   menu.scrollTop=0
   $('#menuClose').focus({preventScroll:true})
  }
 }
 function close(){
  show(false)
  toggle.focus()
 }
 toggle.onclick=()=>show(menu.hidden)
 $('#menuClose').onclick=close
 $('#modelClose').addEventListener('click',()=>toggle.focus())
 $('#debugClose').onclick=()=>{$('#debugSwitch').click();toggle.focus()}
 $('#subwayClose').onclick=()=>{$('#subway').click();toggle.focus()}
 help.ontoggle=()=>{
  if(!help.open)return
  sync()
  help.scrollIntoView({block:'nearest'})
 }
 const actions={
  modelLayers:'#modelClose',walk:'#walkDone',drive:'#walkDone',subway:'#subwayClose',cruise:'#sailRoute',riverBus:'#sailRoute',dalStart:'#dalPad',namsanStart:'#dalPad',lotteStart:'#dalPad',
  timeToggle:'#timeClose',debugSwitch:'#debugClose',
  home:null,top:null,fit:null,back:null,mini:null
 }
 menu.addEventListener('click',e=>{
  const id=e.target.closest('button,canvas')?.id
  if(menu.hidden||!Object.hasOwn(actions,id))return
  show(false)
  const target=actions[id]&&$(actions[id])
  const next=target&&target.getClientRects().length?target:toggle
  next.focus({preventScroll:true})
 })
 $('#search').addEventListener('click',()=>show(false))
 document.addEventListener('pointerdown',e=>{
  if(!menu.hidden&&!e.target.closest('#mapControls'))show(false)
 })
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||$('dialog').open)return
  if(!menu.hidden)close()
  else if(!$('#timeline').hidden)$('#timeClose').click()
  else if(e.defaultPrevented)toggle.focus()
  else return
  e.stopPropagation()
 })
 $('#mapControls').hidden=false
}

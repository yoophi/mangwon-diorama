// A random jump chooses uniformly among all the *other* visible results.
export function resultIndex(index,count,action,random=Math.random){
 if(count<2)return index
 const step=action==='random'?1+Math.floor(random()*(count-1)):action==='prev'?-1:1
 return (index+step+count)%count
}

export function resultNavigation($,visit,update){
 const bar=$('#resultNav'),dialog=$('dialog'),list=$('#results')
 const buttons=bar.querySelectorAll('[data-step]')
 let items=[],index=-1,scroll=0,reveal
 function go(i){
  index=i
  const q=items[i]
  $('#resultName').textContent=q.title||q.name
  const area=q.gu||q.site?.district
  $('#resultCount').textContent=(area?area+' · ':'')+(i+1)+' / '+items.length
  visit(q)
 }
 function start(matches,i,showResult){
  reveal=showResult
  // Keep the exact order and filter used to render this list, even as map tiles change.
  items=matches
  scroll=list.scrollTop
  dialog.close()
  bar.hidden=false
  for(const button of buttons)button.disabled=items.length<2
  go(i)
  $('#returnSearch').focus({preventScroll:true})
 }
 function clear(){
  if(bar.hidden)return
  bar.hidden=true
  items=[]
  reveal=undefined
  index=-1
  update()
 }
 function resume(){
  reveal?.(index)
  const button=list.children[index]
  clear()
  dialog.showModal()
  list.querySelector('[aria-current]')?.removeAttribute('aria-current')
  button.setAttribute('aria-current','true')
  list.scrollTop=scroll
  button.focus({preventScroll:true})
  button.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 for(const button of buttons)button.onclick=()=>go(resultIndex(index,items.length,button.dataset.step))
 $('#returnSearch').onclick=resume
 $('#endResults').onclick=()=>{clear();$('#scene').focus({preventScroll:true})}
 return {start,clear,resume,contains:test=>items.some(test),get current(){return items[index]}}
}

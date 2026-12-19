import {boroughs,boroughLink,boroughView} from './boroughs.js'
import {lockPageZoom} from './page-zoom.js'
lockPageZoom(window)
const $=s=>document.querySelector(s)
const svg=name=>document.createElementNS('http://www.w3.org/2000/svg',name)
const query=$('#query')
const view=boroughView(new URLSearchParams(location.search))
const items=boroughs.map(q=>{
 const link=document.createElement('a'),area=svg('a'),path=svg('path'),label=svg('text')
 link.href=boroughLink(q,view)
 area.setAttribute('href',link.href)
 area.setAttribute('aria-label',q.name)
 link.textContent=label.textContent=q.name
 path.setAttribute('fill-rule','evenodd')
 path.setAttribute('d',q.rings.map(r=>'M'+r.join('L')+'Z').join(''))
 label.setAttribute('x',q.x);label.setAttribute('y',q.z)
 label.setAttribute('text-anchor','middle');label.setAttribute('dominant-baseline','middle')
 area.append(path,label);$('svg').append(area);$('nav').append(link)
 return {link,area,q}
})
function show(){
 const term=query.value.trim()
 for(const {link,area,q} of items){
  const active=term?q.name.includes(term):q.code===location.hash.slice(1)
  link.hidden=!!term&&!active
  for(const el of [link,area])el.classList.toggle('active',active)
 }
 $('#empty').hidden=items.some(i=>!i.link.hidden)
}
query.oninput=show
query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)items.find(i=>!i.link.hidden)?.link.click()}
show()

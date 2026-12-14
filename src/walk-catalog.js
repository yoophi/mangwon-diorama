import {courses,metres} from './walk-courses.js'

const $=id=>document.getElementById(id)
function preview(points){
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 const left=Math.min(...xs),top=Math.min(...zs)
 const width=Math.max(...xs)-left,height=Math.max(...zs)-top
 const scale=Math.min(46/width,32/height)
 const line=points.map(([x,z])=>[(32+(x-left-width/2)*scale).toFixed(1),(24+(z-top-height/2)*scale).toFixed(1)])
 const [x,z]=line[0],[u,v]=line.at(-1)
 return `<svg viewBox="0 0 64 48" aria-hidden="true"><polyline points="${line.map(p=>p.join()).join(' ')}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6"/>
  <circle cx="${x}" cy="${z}" r="3.4" fill="white" stroke="currentColor" stroke-width="2"/><circle cx="${u}" cy="${v}" r="3.6" fill="currentColor"/></svg>`
}

export function courseRow(course,search=false){
 const {area,name,kind,points,trail,minutes,start,end}=course
 const b=document.createElement('button')
 b.className='courseRow'
 b.dataset.kind=kind
 b.innerHTML=preview(points)+'<span><strong></strong><small></small></span><span><b></b><small></small></span>' + (search?'<em aria-hidden="true">›</em>':'<i aria-hidden="true"></i>')
 b.querySelector('strong').textContent=name
 b.querySelector('small').textContent=start+' → '+end
 b.querySelector('b').textContent=metres(trail.length)
 b.querySelector('span:last-of-type small').textContent='약 '+minutes+'분'
 if(search){
  b.setAttribute('aria-label',name+' 산책 코스')
  b.setAttribute('aria-description',area+' · '+start+' → '+end+' · '+metres(trail.length)+' · 약 '+minutes+'분')
  b.title=area+' · '+name+' 경로 보기'
 }else b.title=area+' · '+name+' 바로 걷기'
 return b
}

export function walkCatalog(start){
 const dialog=document.querySelector('dialog'),panel=$('walkCatalog'),list=$('courseList')
 const filters=$('courseFilters'),featured=courses[0]
 const groups=['전체',...new Set(courses.map(c=>c.kind))]
 function play(course){
  if(dialog.open)dialog.close()
  if(!$('mapMenu').hidden)$('menuClose').click()
  start(course)
 }
 function filter(kind){
  for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind))
  for(const b of list.children)b.hidden=kind!=='전체'&&b.dataset.kind!==kind
  list.scrollTop=0
 }
 for(const kind of groups){
  const b=document.createElement('button')
  b.dataset.kind=kind
  b.textContent=kind==='전체'?'전체 '+courses.length:kind
  b.onclick=()=>filter(kind)
  filters.append(b)
 }
 for(const course of courses){
  const b=courseRow(course)
  b.addEventListener('click',()=>play(course))
  list.append(b)
 }
 filter('전체')
 function show(){
  $('findPlaces').hidden=true
  panel.hidden=false
  dialog.showModal()
  filters.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 dialog.addEventListener('close',()=>{
  if(panel.hidden)return
  panel.hidden=true
  $('findPlaces').hidden=false
 })
 $('courseNow').onclick=()=>play(featured)
 $('courseNow').querySelector('strong').textContent=featured.name
 $('courseChoose').querySelector('small').textContent=courses.length+'코스'
 $('courseChoose').onclick=$('courseBrowse').onclick=show
}

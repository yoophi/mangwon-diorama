import {stations,stationLabel} from './subway.js'
import {itinerary} from './train-route.js'

const $=id=>document.getElementById(id)
const sorted=stations.slice().sort((a,b)=>a.name.localeCompare(b.name,'ko'))
const label=q=>q.name==='신촌역'?q.name+' ('+q.region+')':q.name
export function trainPlanner(start,enabled){
 const dialog=document.querySelector('dialog'),panel=$('trainPlan'),results=$('trainOptions')
 const fields=[$('trainFrom'),$('trainTo')]
 const startButton=$('trainStart')
 let plan
 function refresh(){
  const [a,b]=fields.map(f=>sorted.find(q=>label(q)===f.value.trim()||label(q)===f.value.trim()+'역'))
  plan=itinerary(a,b)
  const summary=$('trainSummary'),list=$('trainLegs')
  list.replaceChildren()
  startButton.disabled=!plan||!enabled()
  if(!plan){
   summary.textContent=a&&a===b?'도착역을 다르게 선택하세요.':'출발역과 도착역을 목록에서 선택하세요.'
   return
  }
  const {legs,duration,steps}=plan
  summary.textContent='약 '+Math.ceil(duration/60)+'분 · '+steps.length+'구간 · '+(legs.length===1?'환승 없음':'환승 '+(legs.length-1)+'회')
  for(const [i,{from,to,train,count}] of legs.entries()){
   const row=document.createElement('li'),line=document.createElement('b'),hint=document.createElement('small')
   row.style.setProperty('--line',train.line.color)
   line.textContent=train.line.name+' · '+from.name+' → '+to.name
   hint.textContent=count+'구간 · 평균 '+train.speed+' km/h · '+(i===legs.length-1?'도착':to.name+' 환승')
   row.append(line,hint);list.append(row)
  }
 }
 function choose(field,q){
  field.value=label(q)
  results.hidden=true
  refresh()
 }
 for(const field of fields){
  field.onfocus=()=>field.select()
  field.oninput=()=>{
   const key=field.value.trim()
   results.replaceChildren()
   for(const q of sorted.filter(s=>label(s).includes(key)||s.alias?.includes(key)).slice(0,20)){
    const item=document.createElement('button')
    stationLabel(item,q)
    item.onclick=()=>choose(field,q)
    results.append(item)
   }
   if(!results.childElementCount)results.textContent='일치하는 역이 없습니다.'
   results.hidden=false
   refresh()
  }
  field.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&!results.hidden)results.querySelector('button')?.click()
  }
 }
 dialog.addEventListener('click',e=>{if(!results.contains(e.target))results.hidden=true})
 $('trainSwap').onclick=()=>{
  const [a,b]=fields
  const from=a.value
  a.value=b.value;b.value=from
  refresh()
 }
 function open(){
  $('lineKey').open=false
  $('findPlaces').hidden=true;panel.hidden=false;results.hidden=true
  $('trainNote').textContent=enabled()?'지상 버드뷰 · 중간역 30초 정차 · 환승 3분 · 모의 운행':'표고를 끄고 지형 레이어를 켜야 이동할 수 있습니다.'
  refresh();dialog.showModal()
 }
 dialog.addEventListener('close',()=>{panel.hidden=true;$('findPlaces').hidden=false})
 $('train').disabled=false
 $('train').onclick=open
 startButton.onclick=()=>{
  if(!plan||!enabled())return
  dialog.close()
  start(plan)
 }
 if(new URLSearchParams(location.search).get('trip')==='1')open()
 return open
}

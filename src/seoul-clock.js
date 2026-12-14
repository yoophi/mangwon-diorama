// Save a scene, never a wall-clock timestamp. Opening the same map in a
// different timezone must preserve a manually selected Seoul date and hour.
export const clockKey='seoul-tour.clock.v1'
const format=new Intl.DateTimeFormat('en-CA',{
 timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',
 hour:'2-digit',minute:'2-digit',hourCycle:'h23'
})
export function seasonOf(date){
 return Math.floor((Number(date.slice(5,7))+9)%12/3)
}
export function seoulNow(timestamp=Date.now()){
 const p=Object.fromEntries(format.formatToParts(timestamp).map(({type,value})=>[type,value]))
 const date=p.year+'-'+p.month+'-'+p.day
 return {date,minutes:Number(p.hour)*60+Number(p.minute),quarter:seasonOf(date)}
}
function validDate(date){
 return typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&!date.startsWith('0000')&&
  Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date
}
// Approximate seasonal solar tilt for the chosen day. An explicit season
// preview uses the representative lighting from the original four presets.
export function declination(date,quarter){
 if(quarter!==seasonOf(date))return [9,23,-10,-23][quarter]*Math.PI/180
 const days=(Date.parse(date)-Date.parse(date.slice(0,4)+'-01-01'))/86400000
 return -23.44*Math.cos(2*Math.PI*(days+11)/365.2422)*Math.PI/180
}
export function sceneClock({now=Date.now,store=()=>localStorage}={}){
 const state={day:false}
 function sync(){
  if(!state.live)return false
  const next=seoulNow(now())
  if(state.date===next.date&&state.minutes===next.minutes)return false
  Object.assign(state,next)
  return true
 }
 function restore(){
  let saved
  try{saved=JSON.parse(store().getItem(clockKey))}catch{}
  const valid=validDate(saved?.date)&&Number.isInteger(saved.minutes)&&saved.minutes>=0&&saved.minutes<1440&&
   Number.isInteger(saved.quarter)&&saved.quarter>=0&&saved.quarter<=3
  state.day=false
  state.live=!valid
  const {date,minutes,quarter}=valid?saved:seoulNow(now())
  Object.assign(state,{date,minutes,quarter})
 }
 function manual(patch={}){
  Object.assign(state,{live:false,day:false},patch)
  state.minutes=Math.floor(state.minutes)
  const {date,minutes,quarter}=state
  try{store().setItem(clockKey,JSON.stringify({date,minutes,quarter}))}catch{}
 }
 function live(){
  state.day=false
  state.live=true
  sync()
  try{store().removeItem(clockKey)}catch{}
 }
 function selectDate(date){
  if(validDate(date))manual({date,quarter:seasonOf(date)})
 }
 function selectTime(minutes){
  if(Number.isInteger(minutes)&&minutes>=0&&minutes<1440)manual({minutes})
 }
 function selectSeason(quarter){
  if(Number.isInteger(quarter)&&quarter>=0&&quarter<=3)manual({quarter})
 }
 function play(day,preview=false){
  if(day===state.day)return
  // The timelapse bookmark is temporary. Normal playback saves its start
  // and stop positions, without writing to storage on animation frames.
  if(!preview)manual()
  state.live=false
  state.day=day
 }
 function advance(dt,duration){
  if(state.day)state.minutes=(state.minutes+dt*1440/duration)%1440
 }
 restore()
 return {state,sync,restore,live,manual,selectTime,selectDate,selectSeason,play,advance}
}

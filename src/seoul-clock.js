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
// NOAA fractional-year approximation, evaluated at local noon so the slider,
// sky and river share a stable solar day throughout a timelapse.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
const latitude=.6555,longitude=126.98
const previewDates=['04-15','06-21','10-15','12-21']
export function solarDay(date,quarter=seasonOf(date)){
 const year=date.slice(0,4)
 const day=quarter===seasonOf(date)?date:year+'-'+previewDates[quarter]
 const start=Date.parse(year+'-01-01')
 const g=2*Math.PI*(Date.parse(day)-start)/(Date.parse(year+'-12-31')+86400000-start)
 const {sin,cos}=Math
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const noon=720-4*longitude+540-eq
 const arc=Math.acos(-Math.tan(latitude)*Math.tan(dec))*720/Math.PI
 return {dec,noon,dawn:noon-arc,dusk:noon+arc}
}
export function declination(date,quarter){
 return solarDay(date,quarter).dec
}
// World axes point east, up and south. Keep the true elevation even at dusk.
export function solarPosition({dec,noon},minutes){
 const a=(minutes-noon)*Math.PI/720
 const c=Math.cos(dec),s=Math.sin(dec),m=c*Math.cos(a)
 return {x:-c*Math.sin(a),y:Math.sin(latitude)*s+Math.cos(latitude)*m,
  z:Math.sin(latitude)*m-Math.cos(latitude)*s}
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

import {CatmullRomCurve3,Vector3} from 'three'
import {clamp} from './metro-grid.js'

// Virtual return trips in map metres. The outward and return channels are
// separate so the boat can turn continuously instead of flipping at a stop.
export function advanceCruise(time,step,duration,repeat){
 // Cruise loops return to their origin. Buses switch directions on wrap.
 return repeat?(time+step)%duration:Math.min(duration,time+step)
}

const pier=[3117,3228,'여의도 선착장']
const west=[pier,[3130,3090],[3020,2820],[2744,2531,'마포대교'],[2490,2340],[2230,2160,'밤섬']]
const home=[[2170,2310,'물빛무대'],[2440,2450],[2660,2598,'마포대교'],[2900,2860],[3050,3110],pier]
const jamsil=[15740,3960,'잠실 선착장']
const toSeongsu=[jamsil,[15500,3920],[15000,3740],[14500,3500],[14177,3303,'청담대교'],
 [13900,3100],[13562,2829,'영동대교'],[13000,2570],[12400,2360],[12050,2200,'서울숲']]
const toJamsil=[[12100,2110],[12600,2310],[13100,2480],[13598,2745,'영동대교'],
 [13900,2980],[14206,3224,'청담대교'],[14700,3380],[15300,3590],[15680,3820],jamsil]
const courses=[
 ['banpo','반포대교',70,[
  pier,[3250,3180],[3430,3190],[3602,3220,'원효대교'],[3950,3400],[4386,3829,'한강철교'],
  [4630,3900,'노들섬'],[4810,3900],[5013,3932,'한강대교'],[5350,4220],[5760,4510],[6280,4760],
  [6660,4840],[6938,4854,'동작대교'],[7330,4780],[7660,4610],[7860,4470,'반포대교'],
  [7960,4450],[8000,4510],[7960,4610,'세빛섬'],[7650,4840],[7280,5010],[6895,5056,'동작대교'],
  [6500,5060],[6010,4890],[5630,4690],[5400,4400],[5250,4180],[5120,4088],[4981,4000,'한강대교'],
  [4770,3944,'노들섬'],[4580,3942],[4310,3917,'한강철교'],[3880,3540],[3522,3273,'원효대교'],[3320,3260],pier
 ]],
 ['seogang','서강대교',40,[
  ...west,[2040,2090],[1882,2064,'서강대교'],[1740,2050],[1670,2100],[1710,2170],[1816,2195],...home
 ]],
 ['seongsu','성수대교',40,[
  ...toSeongsu,[11840,2110,'성수대교'],[11790,2040],[11850,1990],...toJamsil
 ]],
 ['jamsil-banpo','반포대교',100,[
  ...toSeongsu,[11612,2092,'성수대교'],[11100,2010],[10700,2120],[10483,2272,'동호대교'],
  [10150,2630],[9726,3188,'한남대교'],[9240,3660],[8650,4180],[8430,4300,'반포대교'],
  [8360,4270],[8380,4180],[8590,4040],[9060,3610],[9653,3090,'한남대교'],
  [10100,2510],[10431,2179,'동호대교'],[10720,1990],[11100,1880],[11626,1983,'성수대교'],...toJamsil
 ]],
 ['mangwon','서울함공원',65,[
  ...west,[1882,2064,'서강대교'],[1420,1860],[880,1680,'서울마리나'],[453,1487,'당산철교'],[150,1211,'양화대교'],
  [-170,810],[-400,573],[-538,453,'서울함공원'],[-636,434],[-705,485],[-665,595],[-350,904],
  [72,1291,'양화대교'],[354,1631,'당산철교'],[726,1900,'서울마리나'],[1230,2040],[1816,2195,'서강대교'],...home
 ]]
]

// Seoul facility pins are on the pontoons. Stop alongside them in navigable
// model water. The vertices between calls are illustrative, not AIS tracks.
// 서울시 미래한강본부 시설정보 HG_BUS, see docs/HANGANG.md.
export const busPiers={
 마곡:[-5257,-2206],망원:[-775,66],여의도:[2727,2919],압구정:[9978,3161],
 옥수:[10102,1815],서울숲:[12160,1920],뚝섬:[14399,2917],잠실:[16015,4040]
}
const busPath=[
 [-5210,-2275,'마곡'],[-4950,-2290],[-4500,-2080],[-3756,-1559],[-3000,-970],[-2330,-420],
 [-1632,-67],[-1220,125],[-1032,238],[-920,237],[-842,171,'망원'],[-771,246],
 [-500,544],[-270,840],[72,1291],[354,1631],[726,1900],[1230,2040],[1816,2195],
 [2170,2310],[2440,2450],[2660,2598],[2740,2750],[2800,2830,'여의도'],
 [3090,3090],[3430,3190],[3602,3220],[3950,3400],[4386,3829],[4630,3900],[4810,3900],
 [5013,3932],[5350,4220],[5760,4510],[6280,4760],[6660,4840],[6938,4854],[7330,4780],
 [7660,4610],[8163,4372],[8600,4180],[9240,3660],[9726,3188],[9880,3090],
 [9925,3105,'압구정'],[9990,2990],[9930,2660],[9990,2270],[10068,2000],[10130,1930,'옥수'],
 [10225,2065],[10380,2086],[10500,2030],[11080,1880],[11626,1983],
 [11990,2070],[12140,2015,'서울숲'],[12350,2110],[13100,2480],[13598,2745],
 [13900,2980],[14235,3145],[14380,3010,'뚝섬'],[14500,3050],[15000,3490],
 [15600,3870],[16015,3960,'잠실']
]
// Seoul winter timetable from 2026-12-01. Minutes underway exclude the
// five-minute calls and the 18-minute transfer between services at Yeouido.
const legs=[19,18,29,10,14,15,14]
function route(id,name,minutes,points,travel){
 const bus=!!travel
 const curve=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)))
 curve.arcLengthDivisions=(points.length-1)*96
 const lengths=curve.getLengths(),length=curve.getLength(),duration=minutes*60
 const stops=points.flatMap(([x,z,label],i)=>{
  if(!label)return []
  const crossing=!bus&&label!==name&&/(대교|철교)$/.test(label)
  const distance=lengths[i*96]-(crossing?85:0)
  return [{label,distance,bridge:crossing?{x,z}:null}]
 })
 for(const [i,s] of stops.entries()){
  const pause=bus&&i&&i<stops.length-1?(s.label==='여의도'?18:5):0
  s.time=bus?(i?stops[i-1].depart+travel[i-1]*60:0):duration*(s.distance/length)
  s.depart=s.time+pause*60
 }
 function at(distance){
  return curve.getPointAt(clamp(distance/length,0,1))
 }
 function sample(time){
  time=clamp(time,0,duration)
  const i=stops.findLastIndex(s=>s.time<=time),from=stops[i],next=stops[i+1]
  const waiting=time<from.depart
  const t=next?Math.max(0,(time-from.depart)/(next.time-from.depart)):0
  const distance=next?from.distance+(next.distance-from.distance)*t:length
  const {x,z}=at(distance)
  const tangent=at(distance+9).sub(at(distance-9))
  const a=Math.atan2(tangent.z,tangent.x)
  return {x,z,a,distance,next,from,waiting}
 }
 const origin=stops[0].label.split(' ')[0],destination=stops.at(-1).label.split(' ')[0]
 const title=bus?origin+' → '+destination:origin+' ↔ '+name
 return {id,name,title,bus,minutes,duration,stops,length,at,sample,destination}
}
export const cruises=courses.filter(([id])=>id!=='mangwon').map(args=>route(...args))
export const legacyCruise=route(...courses.find(([id])=>id==='mangwon'))
export const riverBuses=[
 route('bus','잠실',162,busPath,legs),
 route('bus-west','마곡',162,[...busPath].reverse(),[...legs].reverse())
]

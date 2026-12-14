import {CatmullRomCurve3,Vector3} from 'three'
import {clamp} from './metro-grid.js'

// Virtual return trips in map metres. The outward and return channels are
// separate so the boat can turn continuously instead of flipping at a stop.
export function advanceCruise(time,step,duration,repeat){
 // The last and first coordinates coincide at Yeouido. Keep both channels.
 return repeat?(time+step)%duration:Math.min(duration,time+step)
}

const pier=[3117,3228,'여의도 선착장']
const west=[pier,[3130,3090],[3020,2820],[2744,2531,'마포대교'],[2490,2340],[2230,2160,'밤섬']]
const home=[[2170,2310,'물빛무대'],[2440,2450],[2660,2598,'마포대교'],[2900,2860],[3050,3110],pier]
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
 ['mangwon','서울함공원',65,[
  ...west,[1882,2064,'서강대교'],[1420,1860],[880,1680,'서울마리나'],[453,1487,'당산철교'],[150,1211,'양화대교'],
  [-170,810],[-400,573],[-538,453,'서울함공원'],[-636,434],[-705,485],[-665,595],[-350,904],
  [72,1291,'양화대교'],[354,1631,'당산철교'],[726,1900,'서울마리나'],[1230,2040],[1816,2195,'서강대교'],...home
 ]]
]

export const cruises=courses.map(([id,name,minutes,points])=>{
 const curve=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)))
 curve.arcLengthDivisions=(points.length-1)*96
 const lengths=curve.getLengths(),length=curve.getLength(),duration=minutes*60
 const stops=points.flatMap(([x,z,label],i)=>{
  if(!label)return []
  // Stop before the span, where both the hull and the bridge can be seen.
  const crossing=label!=='반포대교'&&/(대교|철교)$/.test(label)
  return [{label,distance:lengths[i*96]-(crossing?85:0),bridge:crossing?{x,z}:null}]
 })
 function at(distance){
  return curve.getPointAt(clamp(distance/length,0,1))
 }
 function sample(time){
  const distance=clamp(time/duration,0,1)*length
  const {x,z}=at(distance)
  const tangent=at(distance+9).sub(at(distance-9))
  const a=Math.atan2(tangent.z,tangent.x)
  const next=stops.find(q=>q.distance>distance+1)
  return {x,z,a,distance,next}
 }
 return {id,name,minutes,duration,stops,length,at,sample}
})

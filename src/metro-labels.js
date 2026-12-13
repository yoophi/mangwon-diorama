import {regions} from './regions.js'

// Keep the same anchors while panning. Fill the gaps between major places
// progressively, using distances in map space rather than the current crop.
const major=['c','x4z0','x9z2','x6z3','x-5z0','x7z-6','x-5z-5','x3z6','x10z-3','x3z-1','se','x-2z3'].map(id=>regions.find(q=>q.id===id))
function spaced(anchors,gap){
 const result=[...anchors]
 for(const q of regions){
  if(result.every(p=>Math.hypot(p.x-q.x,p.z-q.z)>=gap))result.push(q)
 }
 return result
}
const city=spaced(major,6000)
const district=spaced(city,4000)
const neighborhood=spaced(district,2800)
const all=[...neighborhood,...regions.filter(q=>!neighborhood.includes(q))]
export function labelRegions(zoom,selected){
 const areas=zoom<1.25?major:zoom<1.8?city:zoom<2.6?district:zoom<3?neighborhood:all
 return selected?[selected,...areas.filter(q=>q!==selected)]:areas
}

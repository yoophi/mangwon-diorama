import {streetFacing} from './street-facing.js'
export {streetPose as firePose} from './street-facing.js'
import buildings from './fire-stations.json' with {type:'json'}

export const fireSites=buildings.map(s=>{
 const province=s.id.startsWith('fire-1')?'서울':'경기'
 const alias=[s.address,s.related,s.related.replace('119',''),s.name.replace('119',''),province,'119 소방서'].join(' ')
 return {...s,...streetFacing(s),province,alias,fire:true,localSite:true,palette:s.hq?'silver':'cream'}
})

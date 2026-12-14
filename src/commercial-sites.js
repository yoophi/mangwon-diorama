import data from './commercial-buildings.json' with {type:'json'}
import {gangnamOrigin} from './city-sites.js'

export const commercial=data.models.map(s=>({
 ...s,commercial:true,layer:'business',width:Math.ceil(Math.hypot(s.w,s.d))+8,frame:s.w+8,
 alias:[s.address,s.lot,s.use,s.floors+'층'].join(' ')
}))

// This independent survey has different row numbers, terrain and map origin.
export function inGangnam(models){
 return models.filter(s=>s.gangnam).map(s=>{
 const [ids,ground,depth]=s.gangnam
 return {...s,ground,depth,tile:'gangnam',rows:{gangnam:ids},x:s.x-gangnamOrigin[0],z:s.z-gangnamOrigin[1]}
})
}
export const gangnamCommercial=inGangnam(commercial)

export const heightSources={register:'대장 높이',osm:'OSM 높이',estimate:'추정 높이',existing:'기존 전용 모형'}

// Keep the original destinations and camera presets of the landmark tours.
export function commercialPlaces(places){
 const results=[]
 for(const q of places){
  const existing=data.existing[q.name==='63빌딩'?'63':q.site?.id]
  if(q.site?.commercial)results.push({...q,highrise:q.site})
  else if(existing){
   const [address,floors,height]=existing
   results.push({...q,highrise:{address,floors,height,source:'existing'}})
  }
 }
 return results.sort((a,b)=>b.highrise.height-a.highrise.height)
}

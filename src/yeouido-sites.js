import data from './yeouido-buildings.json' with {type:'json'}

const aliases={
 tp:'티피타워 TP Tower 사학연금',post:'여의도우체국',bundle:'에스트레뉴 오피스텔',
 anchor:'Anchor One',bright:'Brighton',angsana:'Angsana',acro:'ACRO',xi:'자이 아파트'
}
export const yeouido=data.models.map(s=>({
 ...s,yeouido:true,width:Math.ceil(Math.hypot(s.w,s.d))+8,frame:Math.max(s.w,s.d)+8,
 alias:[s.floors>=15?'여의도 고층':'여의도',s.address,aliases[s.profile]||''].join(' ')
}))

// Reuse the existing owners, including the standalone 63 Building, for navigation.
export function yeouidoPlaces(places){
 const results=[]
 for(const q of places){
  const info=q.site?.yeouido?q.site:data.existing[q.name==='63빌딩'?'63':q.site?.id]
  if(info?.floors>=15)results.push({...q,highrise:info})
 }
 return results.sort((a,b)=>b.highrise.height-a.highrise.height)
}

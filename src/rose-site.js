import beds from './olympic-roses.json' with {type:'json'}

// Centre of the circular path and the bearing of the Olympic Hall approach.
export const roseSite={
 id:'park-roses',park:'roses',name:'올림픽공원 장미광장',area:'올림픽공원',
 tile:'x10z2',x:19805.5,z:4693.4,angle:-20.5,ground:26.5,height:24,
 width:272,frame:106,pad:[84,84],layer:'trees',rows:{},
 feature:'올림푸스 12화단 · 공원 안내 기준 장미 165종 18,500주',
 alias:'올림픽공원 가상의 구 장미광장 장미원 장미정원 로즈가든 '+beds.map(b=>b.name+' '+b.roses.map(r=>r[1]).join(' ')).join(' ')
}
export function roseDistance(x,z){
 return Math.min(Math.hypot(x,z)-42,Math.max(Math.abs(x)-7,-126-z,z))
}
export const grade=z=>Math.max(0,-z-46)*.043

export function roseMatch(query){
 const text=s=>s.replace(/\s/g,'').toLowerCase()
 const term=text(query)
 if(term.length<2)return ''
 const hits=[]
 for(const bed of beds){
  if(text(bed.name).includes(term))return bed.name+' · 장미 '+bed.roses.length+'종'
  for(const [,name,color] of bed.roses){
   if(text(name).includes(term))hits.push(bed.name+' · '+name+' · '+color)
  }
 }
 return hits.length>1?hits[0]+' 외 '+(hits.length-1)+'건':hits[0]||''
}

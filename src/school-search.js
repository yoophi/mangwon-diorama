import directory from './school-directory.json' with {type:'json'}

const levels=['초등학교','중학교','고등학교']
const names=['초','중','고']
export const schools=directory.map(([id,name,grade,gu,x,z])=>{
 const short=name.replace(/초등학교$|중학교$|고등학교$/,names[grade])
 return {id,name,grade,gu,x,z,alias:short+' '+gu+' '+levels[grade],poi:true}
}).sort((a,b)=>a.name.localeCompare(b.name,'ko'))

export function schoolMatches(text){
 const terms=text.trim().normalize('NFC').split(/\s+/)
 return schools.filter(s=>terms.every(term=>{
  const grade=levels.indexOf(term)
  if(grade>=0)return s.grade===grade
  if(names.includes(term))return s.grade===names.indexOf(term)
  return s.name.includes(term)||s.alias.includes(term)
 }))
}

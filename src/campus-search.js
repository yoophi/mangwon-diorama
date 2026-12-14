import directory from './campus-directory.json' with {type:'json'}

// Place the campus ahead of stations and districts with the same shorthand.
const normalize=s=>s.normalize('NFC').toLowerCase().replace(/\s/g,'')
export const campusCategory=s=>['대학','대학교','캠퍼스','서울소재대학교','서울소재대학'].includes(normalize(s))
export const campuses=directory.map(q=>{
 const [school,branch='']=q.name.split(' ')
 const [x,z]=q.center
 const short=school.replace(/대학교?$/,'대')
 const aliases=new Set([school,short,...q.alias.split(' ')].filter(Boolean))
 if(school==='서울대학교')aliases.add('SNU')
 if(school==='이화여자대학교')aliases.add('이대')
 const names=[...aliases].map(normalize)
 const suffix=normalize(branch)
 return {...q,school,x,z,campus:true,poi:true,names,
  keys:[...names.map(n=>n+suffix),suffix,q.gu].filter(Boolean)}
}).sort((a,b)=>a.name.localeCompare(b.name,'ko'))

const existing=new Set(campuses.flatMap(c=>[c.name,c.school]))
existing.add('한국폴리텍I대학 서울정수캠퍼스')
export const duplicateCampus=q=>q.campus||(q.poi&&!q.site&&existing.has(q.name))

export function campusMatches(input){
 const query=normalize(input)
 if(!query||campusCategory(query))return campuses
 // An exact short name such as 건대 should not match 삼육보건대학교.
 const exact=campuses.filter(c=>c.names.includes(query))
 if(exact.length)return exact
 const partial=campuses.filter(c=>c.keys.some(k=>k.includes(query)))
 if(partial.length)return partial
 const terms=input.trim().split(/\s+/).map(normalize).filter(s=>!campusCategory(s))
 return campuses.filter(c=>terms.every(term=>c.keys.some(k=>k.includes(term))))
}

export function campusPose(c,aspect){
 const [width,depth]=c.extent
 return {x:c.x,z:c.z,a:0,e:.87,span:Math.max(260,width*1.24,(depth*.8+90)*1.24*aspect)}
}

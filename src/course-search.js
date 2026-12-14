import {courses} from './walk-courses.js'

const normalize=s=>s.normalize('NFC').toLowerCase().replace(/[\s·]/g,'')
const category=/^(?:서울)?(?:추천)?(?:산책(?:로|길)?|걷기(?:좋은길)?|도보여행)(?:코스)?$/
export const courseCategory=query=>category.test(normalize(query))
const entries=courses.map(course=>{
 const {name,area,kind,start,end}=course
 return {name,gu:area,course,terms:[name,area,kind,start,end].map(normalize)}
})

export function courseMatches(query){
 const value=normalize(query)
 if(!value||courseCategory(value)||value==='추천코스')return entries
 const parts=query.trim().split(/\s+/).map(normalize).filter(s=>!courseCategory(s)&&s!=='코스')
 return entries.filter(({terms})=>parts.every(part=>terms.some(term=>term.includes(part))))
}

// The camera faces north. Reserve room for the search controls, route card and
// endpoint labels, and allow for relief at both ends of a hillside trail.
export function coursePose({points},w,h,height){
 const xs=[],zs=[],ys=[]
 for(const [x,z] of points){
  xs.push(x);zs.push(z);ys.push(height(x,z))
 }
 const mid=a=>(Math.min(...a)+Math.max(...a))/2
 const extent=a=>Math.max(...a)-Math.min(...a)
 const e=1.22
 const width=extent(xs)+40
 const depth=extent(zs)*Math.sin(e)+(extent(ys)+45)*Math.cos(e)
 const padX=Math.min(72,w*.16),padY=Math.min(w<=1000?193:143,h*.33)
 return {x:mid(xs),y:mid(ys),z:mid(zs),a:0,e,span:Math.max(260,width*w/(w-2*padX),depth*w/(h-2*padY))}
}

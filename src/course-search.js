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
 const padX=Math.min(72,w*.16)
 // A narrow portrait display stacks the course card above the map controls.
 const top=w<=700&&h>=540?168:125,bottom=w<600&&h>=540?218:135
 const scale=Math.min(1,h*.72/(top+bottom))
 const span=Math.max(260,width*w/(w-2*padX),depth*w/(h-scale*(top+bottom)))
 const shiftZ=(bottom-top)*scale*span/(2*w*Math.sin(e))
 return {x:mid(xs),y:mid(ys),z:mid(zs)+shiftZ,a:0,e,span}
}

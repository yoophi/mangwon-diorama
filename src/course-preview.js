import {metres} from './walk-courses.js'

// Work in screen pixels so that turning the map or zooming doesn't change
// the arrow size or spacing. Skip arrows too close to either endpoint.
export function directionMarks(points){
 const [endX,endY]=points.at(-1)
 const short=Math.hypot(endX-points[0][0],endY-points[0][1])<130
 let next=short?36:70,d=''
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[u,v]=points[i]
  const length=Math.hypot(u-x,v-y)
  if(!length)continue
  const a=(u-x)/length,b=(v-y)/length
  for(;next<length;next+=104){
   const px=x+a*next,py=y+b*next
   if(Math.hypot(px-endX,py-endY)<(short?28:48))continue
   d+='M'+(px-4*a-3*b)+','+(py-4*b+3*a)+'L'+px+','+py+' '+(px-4*a+3*b)+','+(py-4*b-3*a)
  }
  next-=length
 }
 return d
}

export function coursePreview($){
 const panel=$('coursePreview'),line=$('courseLine'),arrows=$('courseArrows')
 const from=$('courseFrom'),to=$('courseTo')
 let current
 function marker(node,[x,y],neighbor){
  node.setAttribute('transform','translate('+x+' '+y+')')
  // Put the badge on the side away from the adjacent stretch of path.
  node.querySelector('g').setAttribute('transform','translate(0 '+(neighbor[1]<y?25:-25)+')')
 }
 return (course,project)=>{
  if(course!==current){
   current=course
   panel.hidden=!course
   if(course){
    $('courseEnds').textContent=course.start+' → '+course.end
    $('courseLength').textContent=metres(course.trail.length)+' · 약 '+course.minutes+'분 (사람 1배속)'
   }
  }
  if(!course)return
  const coords=course.points.map(([x,z])=>project(x,z))
  line.setAttribute('points',coords.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' '))
  arrows.setAttribute('d',directionMarks(coords))
  marker(from,coords[0],coords[1])
  marker(to,coords.at(-1),coords.at(-2))
 }
}

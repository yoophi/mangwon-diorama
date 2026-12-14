import records from './walk-courses.json' with {type:'json'}
import {pace,route} from './walk-route.js'

// These are selected portions of the city walks. All distances, including the
// one shown during playback, come from the same tile-local metre coordinates.
export const courses=records.map(({points,...info})=>{
 const trail=route(points)
 return {...info,points,trail,minutes:Math.round(trail.length/pace/60)}
})
export const byCourse=id=>courses.find(course=>course.id===id)
export const metres=m=>m>=1000?(m/1000).toFixed(2)+' km':Math.round(m)+' m'

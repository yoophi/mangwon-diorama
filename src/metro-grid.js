import {regions} from './regions.js'
const xs=regions.map(q=>q.x),zs=regions.map(q=>q.z)
export const left=Math.min(...xs)-1000,right=Math.max(...xs)+1000
export const north=Math.min(...zs)-1000,south=Math.max(...zs)+1000
export const width=right-left,depth=south-north,cx=(right+left)/2,cz=(north+south)/2
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export const at=(x,z)=>regions.find(q=>Math.abs(q.x-clamp(x,left+.01,right-.01)+.001)<1000&&Math.abs(q.z-clamp(z,north+.01,south-.01)+.001)<1000)
export function fit(w,h,angle=0,elevation=.79){
 const a=Math.abs(Math.cos(angle)),b=Math.abs(Math.sin(angle))
 const freeW=Math.max(.48,1-(w<650?24:144)/w)
 const freeH=Math.max(.38,1-(h<500?138:208)/h)
 return Math.max((width*a+depth*b)/freeW,((width*b+depth*a)*Math.sin(elevation)+850*Math.cos(elevation))*w/h/freeH)
}

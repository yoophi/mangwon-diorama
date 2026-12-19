import {regions} from './regions.js'
// Bump when the structure of the baked chunks changes.
export const dataVersion='?v=79'
const xs=regions.map(q=>q.x),zs=regions.map(q=>q.z)
export const left=Math.min(...xs)-1000,right=Math.max(...xs)+1000
export const north=Math.min(...zs)-1000,south=Math.max(...zs)+1000
export const width=right-left,depth=south-north,cx=(right+left)/2,cz=(north+south)/2
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
// Angle above the horizon for both orthographic maps, in radians.
export const minMapElevation=8*Math.PI/180
const index=new Map(regions.map(q=>[q.x+','+q.z,q]))
const center=v=>Math.floor((v+1000)/2000)*2000
export const at=(x,z)=>index.get(center(clamp(x,left,right-.01))+','+center(clamp(z,north,south-.01)))
export function fit(w,h,angle=0,elevation=.79){
 const a=Math.abs(Math.cos(angle)),b=Math.abs(Math.sin(angle))
 const freeW=Math.max(.48,1-(w<650?24:144)/w)
 const freeH=Math.max(.38,1-(h<500?138:208)/h)
 return Math.max((width*a+depth*b)/freeW,((width*b+depth*a)*Math.sin(elevation)+850*Math.cos(elevation))*w/h/freeH)
}
// Model selection caps the viewport width. Camera zoom always uses the full view.
export const levels=[0,1,1.5,2,3]
export const thresholds=[8,4,2,.5]
export const modelWidth=w=>Math.min(w,1200)
export const zoomLevel=(span,w,h)=>Math.log2(fit(w,h)/span)
export function shift(v,dx,dy,metres){
 const c=Math.cos(v.a),s=Math.sin(v.a),d=dy/Math.sin(v.e)
 return {x:clamp(v.x+(dx*c+d*s)*metres,left,right),z:clamp(v.z+(-dx*s+d*c)*metres,north,south)}
}
export function readPose(hash){
 const values=hash.replace(/^#v=/,'').split(',').map(Number)
 if(values.length!==6||!values.every(Number.isFinite))return
 const [x,y,z,a,e,span]=values
 if(x<left||x>right||z<north||z>south||e<minMapElevation||e>1.571||Math.abs(y)>1500||span<40||span>300000)return
 return {x,y,z,a,e,span}
}
export const encodePose=v=>'#v='+['x','y','z','a','e','span'].map(k=>+v[k].toFixed(5)).join(',')
export function chunkHeight(d,x,z){
 const n=d.terrain.length-1
 const u=clamp((x-d.x)*n/500,0,n),v=clamp((z-d.z)*n/500,0,n)
 const i=Math.min(n-1,Math.floor(u)),j=Math.min(n-1,Math.floor(v))
 const row=y=>d.terrain[y][i]*(1-u+i)+d.terrain[y][i+1]*(u-i)
 return row(j)*(1-v+j)+row(j+1)*(v-j)
}

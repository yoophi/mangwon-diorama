import {inside} from './geography.js'

const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x)
const overlaps=(a,b,c,d)=>Math.max(a,b)>=Math.min(c,d)&&Math.max(c,d)>=Math.min(a,b)
function meets(a,b,c,d){
 return overlaps(a[0],b[0],c[0],d[0])&&overlaps(a[1],b[1],c[1],d[1])&&
  cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0
}
// Reject touching, concave crossings with both endpoints inside, and holes
// completely surrounded by a footprint. Never clip a building on the gu line.
export function touches(p,a,b){
 return inside(a,p)||p.some((v,i)=>meets(v,p[(i+1)%p.length],a,b))
}

// A simplified box can extend beyond an otherwise valid survey polygon.
export function crosses(edges,x,z,w,d,angle=0){
 const c=Math.cos(angle),s=Math.sin(angle)
 const dx=(Math.abs(w*c)+Math.abs(d*s))/2,dz=(Math.abs(w*s)+Math.abs(d*c))/2
 let p
 for(const [a,b] of edges){
  if(!overlaps(a[0],b[0],x-dx,x+dx)||!overlaps(a[1],b[1],z-dz,z+dz))continue
  p??=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(u*w*c-v*d*s)/2,z+(u*w*s+v*d*c)/2])
  if(touches(p,a,b))return true
 }
 return false
}

// Filter before constructing geometry, shadows, and facade instances.
export function filterBorough(data,coarse,middle,owners,number,edges=[]){
 const keep=id=>owners.charCodeAt(id)===65+number
 if(coarse)return data.filter(([x,z,,,,id,apt])=>{
  if(!keep(id))return false
  if(!apt)return !crosses(edges,x,z,34,31)
  const [w,d,a,,,wings]=apt
  return wings?!wings.some(([u,v,b,t,r])=>crosses(edges,u,v,b,t,r)):!crosses(edges,x,z,w,d,a)
 })
 for(const d of middle?data:[data]){
  if(d.specialRow!=null&&!keep(d.specialRow)){delete d.golden;delete d.arena;delete d.lotte}
  if(middle){
   const finishes=[]
   d.houses=d.houses.filter(([id,x,z,,,w,depth,deg,outline],i)=>{
    if(!keep(id)||!outline&&crosses(edges,x,z,w,depth,deg*Math.PI/180))return false
    finishes.push(d.finishes[i])
    return true
   })
   d.finishes=finishes
  }else{
   const rows=d.buildingRows||[],signs={}
   d.buildings=d.buildings.filter((_,i)=>{
    if(!keep(rows[i]))return false
    if(d.storeSigns?.[i])signs[rows[i]]=d.storeSigns[i]
    return true
   })
   d.buildingRows=rows.filter(keep)
   if(d.storeSigns)d.storeSigns=Object.fromEntries(d.buildingRows.flatMap((id,i)=>signs[id]?[[i,signs[id]]]:[]))
   delete d.edgeShadows
  }
 }
 return data
}

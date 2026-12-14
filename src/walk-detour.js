import {inside} from './geography.js'
import {left,right,north,south} from './metro-grid.js'
import {regions} from './regions.js'

// World metres. Include space for the walker's stride and projecting facades.
export const walkingRadius=height=>Math.max(1.1,height*.35)
const margin=180,bin=24
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function squared([x,z],[a,b],[c,d]){
 const u=c-a,v=d-b
 const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return (x-a-t*u)**2+(z-b-t*v)**2
}
const side=([a,b],[c,d],[x,z])=>(c-a)*(z-b)-(d-b)*(x-a)
function nearEdge(a,b,c,d,r2){
 return (side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)||
  squared(a,c,d)<=r2||squared(b,c,d)<=r2||squared(c,a,b)<=r2||squared(d,a,b)<=r2
}

// The search stays inside a corridor. Load adjacent tiles too, even if both
// waypoints are in the same tile or one long segment crosses several tiles.
export function walkTiles(points,radius){
 const half=1000+margin+radius
 return regions.filter(({x,z})=>points.some(([u,v],i)=>{
  if(!i)return false
  const [a,b]=points[i-1]
  // A segment and an expanded square overlap on the two world axes
  // and on the normal of the segment (separating axis test).
  if(Math.max(a,u)<x-half||Math.min(a,u)>x+half||Math.max(b,v)<z-half||Math.min(b,v)>z+half)return false
  return Math.abs((x-a)*(v-b)-(z-b)*(u-a))<=half*(Math.abs(v-b)+Math.abs(u-a))
 }))
}

export function obstacles(polygons,radius){
 const grid=new Map(),r2=radius*radius
 const key=(x,z)=>x*65536+z
 for(const poly of polygons){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const [x,z] of poly){
   x0=Math.min(x0,x-radius);x1=Math.max(x1,x+radius)
   z0=Math.min(z0,z-radius);z1=Math.max(z1,z+radius)
  }
  const item={poly,x0,x1,z0,z1}
  for(let i=Math.floor(x0/bin);i<=Math.floor(x1/bin);i++)
   for(let j=Math.floor(z0/bin);j<=Math.floor(z1/bin);j++){
    const k=key(i,j)
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(item)
   }
 }
 // Test the whole swept segment, including diagonal grid steps and shortcuts.
 function clear(a,b=a){
  const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[1],b[1]),z1=Math.max(a[1],b[1])
  if(x0<left||z0<north||x1>=right||z1>=south)return false
  if(x1-x0>bin||z1-z0>bin){
   const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
   return clear(a,mid)&&clear(mid,b)
  }
  for(let i=Math.floor(x0/bin);i<=Math.floor(x1/bin);i++)
   for(let j=Math.floor(z0/bin);j<=Math.floor(z1/bin);j++){
    const items=grid.get(key(i,j))
    if(!items)continue
    for(const q of items){
     if(q.x0>x1||q.x1<x0||q.z0>z1||q.z1<z0)continue
     const p=q.poly
     if(inside(a,p))return false
     for(let k=0;k<p.length;k++)if(nearEdge(a,b,p[k],p[(k+1)%p.length],r2))return false
    }
   }
  return true
 }
 return clear
}

function outside(p,clear,radius){
 if(clear(p))return p
 const step=Math.max(.5,radius/10)
 for(let r=step;r<=Math.min(margin/2,60+radius);r+=step){
  const n=Math.ceil(2*Math.PI*r/step)
  for(let i=0;i<n;i++){
   const t=i*2*Math.PI/n,q=[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t)]
   if(clear(q))return q
  }
 }
}

// Weighted A* only runs on obstructed legs. Use a binary heap and
// sparse cells so a short trip never needs a raster for the entire city.
function bypass(a,b,clear,radius){
 if(clear(a,b))return [b]
 const heap=[],best=new Map(),closed=new Set()
 const stride=Math.max(.8,Math.min(3,distance(a,b)/400),radius/3)
 function push(x,z,prev,cost){
  const key=x*1000000+z
  if(closed.has(key)||best.has(key)&&best.get(key)<=cost)return
  const p=[a[0]+stride*x,a[1]+stride*z]
  if(prev&&(squared(p,a,b)>(margin/2)**2||!clear(prev.p,p)))return
  const remaining=distance(p,b)
  const node={x,z,p,prev,cost,remaining,key,rank:cost+remaining*1.16}
  best.set(key,cost)
  let i=heap.length
  while(i){
   const parent=(i-1)>>1
   if(heap[parent].rank<=node.rank)break
   heap[i]=heap[parent];i=parent
  }
  heap[i]=node
 }
 function pop(){
  const first=heap[0],last=heap.pop()
  if(heap.length){
   let i=0
   while(2*i+1<heap.length){
    let child=2*i+1
    if(heap[child+1]?.rank<heap[child].rank)child++
    if(heap[child].rank>=last.rank)break
    heap[i]=heap[child];i=child
   }
   heap[i]=last
  }
  return first
 }
 push(0,0,null,0)
 while(heap.length&&best.size<120000){
  const node=pop()
  if(node.cost!==best.get(node.key))continue
  closed.add(node.key)
  if(node.remaining<stride*2&&clear(node.p,b)){
   const path=[b]
   let end=b
   for(let v=node;v.prev;v=v.prev){
    if(clear(v.prev.p,end))continue
    end=v.p;path.push(end)
   }
   return path.reverse()
  }
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   if(dx||dz)push(node.x+dx,node.z+dz,node,node.cost+stride*(dx&&dz?Math.SQRT2:1))
  }
 }
}

export function avoidBuildings(points,clear,radius){
 const path=[],marks=[]
 for(const p of points){
  const q=outside(p,clear,radius)
  if(!q)return
  if(path.length){
   const leg=bypass(path.at(-1),q,clear,radius)
   if(!leg)return
   path.push(...leg)
  }else path.push(q)
  marks.push(path.length-1)
 }
 if(!path.some(p=>distance(path[0],p)>.1))return
 return {path,marks,adjusted:path.length!==points.length||points.some((p,i)=>p!==path[i])}
}

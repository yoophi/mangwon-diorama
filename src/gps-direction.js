// World metres, east and south positive. Cells already contain all roads
// touching the 500 m square, including strokes crossing a cell edge.
export function matchRoad(cells,{x,z,heading}){
 const a=heading*Math.PI/180,east=Math.sin(a),south=-Math.cos(a)
 let best=Infinity,result
 for(const {region:q,roadCell:d} of cells){
  if(!d)continue
  const u=x-q.x,v=z-q.z
  // Include adjacent tiles at the boundary of a 2 km region.
  if(Math.abs(u-d.x-250)>282||Math.abs(v-d.z-250)>282)continue
  for(const rows of [d.roads,d.passages||[]])for(const [path,width,,one,,,,,level] of rows){
   for(let i=1;i<path.length;i++){
    const [ax,az]=path[i-1],[bx,bz]=path[i],r=width/2
    if(u<Math.min(ax,bx)-r||u>Math.max(ax,bx)+r||v<Math.min(az,bz)-r||v>Math.max(az,bz)+r)continue
    const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz)
    if(!len)continue
    const dot=(dx*east+dz*south)/len
    if(Math.abs(dot)<Math.SQRT1_2)continue
    const t=Math.max(0,Math.min(1,((u-ax)*dx+(v-az)*dz)/(len*len)))
    const px=ax+t*dx,pz=az+t*dz,distance=Math.hypot(u-px,v-pz)
    if(distance>r)continue
    // Prefer a compatible carriageway at junctions. One-way traffic
    // is a hint, never a reason to reverse a pedestrian's bearing.
    const score=distance+20*(1-Math.abs(dot))+(one&&dot<0?5:0)
    if(score>=best)continue
    best=score
    const k=Math.sign(dot)/len
    result={x:q.x+px,z:q.z+pz,dx:dx*k,dz:dz*k,level,road:true}
   }
  }
 }
 return result||{x,z,dx:east,dz:south,road:false}
}

// Project both ends at the same height so the arrow follows camera yaw
// and foreshortening without taking its angle from the terrain slope.
export function drawDirection(element,point,project,roadHeight){
 element.hidden=!point
 if(!point)return false
 const {x,z,dx,dz}=point,y=roadHeight(point)
 const [u,v]=project(x,y,z),[s,t]=project(x+dx,y,z+dz)
 element.style.left=u+'px'
 element.style.top=v+'px'
 element.style.transform='translate(-50%,-50%) rotate('+Math.atan2(s-u,v-t)+'rad)'
 return {x:u,y:v}
}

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

// The orthographic camera first rotates the ground by its yaw, then
// foreshortens screen Y. CSS composes the functions from right to left.
// Keep marker sizes in CSS pixels and the accuracy radius in world metres.
export function gpsOverlayFor({marker,arrow,project,ground,match,roadHeight,viewport=window}){
 return (fix,pose,stale=false)=>{
  const {innerWidth,innerHeight}=viewport
  if(!fix){
   marker.hidden=arrow.hidden=true
   return
  }
  const {x,z,accuracy,heading}=fix
  const y=x===pose.x&&z===pose.z?pose.y:ground(x,z)
  const [left,top]=project(x,y,z)
  marker.hidden=left<0||left>innerWidth||top<0||top>innerHeight
  marker.classList.toggle('stale',stale)
  const point=!marker.hidden&&!stale&&Number.isFinite(heading)&&match(fix)
  arrow.hidden=!point
  if(marker.hidden)return
  const scale=Math.sin(pose.e)
  const flat='translate(-50%,-50%) scaleY('+scale+')'
  marker.style.left=left+'px';marker.style.top=top+'px'
  marker.style.transform=flat
  const d=2*accuracy*innerWidth/pose.span
  // Keep the central dot even when the uncertainty area covers the viewport.
  marker.style.width=marker.style.height=(d*scale>2*Math.hypot(innerWidth,innerHeight)?0:d)+'px'
  if(!point)return
  const [u,v]=project(point.x,roadHeight(point),point.z)
  arrow.style.left=u+'px';arrow.style.top=v+'px'
  const angle=Math.atan2(point.dx,-point.dz)+pose.a
  arrow.style.transform=flat+' rotate('+angle+'rad)'
 }
}

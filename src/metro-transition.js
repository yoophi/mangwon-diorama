// Keep references to both owners for the entire blend. Reverse an unfinished
// blend in place if the user crosses the threshold in the opposite direction.
export function transitionCells(previous,shown,fades,now,limit){
 let queued=0
 for(const [p,f] of fades){
  if(!shown.has(p)||now-f.start>=200||!limit)fades.delete(p)
 }
 if(limit)for(const [p,to] of shown){
  const from=previous.get(p)
  if(!from||from===to)continue
  const old=fades.get(p)
  if(!old&&fades.size>=limit){
   shown.set(p,from);queued++;continue
  }
  if(old&&old.from!==to){
   // Finish the more visible of the two if a third level interrupts.
   const dominant=now-old.start<100?old.from:from
   fades.set(p,{from:dominant,start:now})
  }else fades.set(p,{from,start:old?2*now-old.start-200:now,reverse:!!old&&!old.reverse})
 }
 return queued
}

// Complementary screen-door masks avoid sorting transparent walls. Terrain
// uses a single surface and is never discarded by the building shader.
export function coverage(unit,lo,hi){
 if(!unit.range){
  if(lo===0&&hi===1)return
  const range=unit.range={value:[lo,hi]},seen=new Set()
  unit.root.traverse(o=>{
   // Only the active cell submits traffic. A cell-local mask on shared kit
   // materials would also mask the walker and accumulate across transitions.
   if(!o.material||o.userData.sharedKit||o===unit.floor||seen.has(o.material))return
   const m=o.material,compile=m.onBeforeCompile,key=m.customProgramCacheKey()
   seen.add(m)
   m.customProgramCacheKey=()=>key+'-coverage'
   m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.cellRange=range
    shader.fragmentShader='uniform vec2 cellRange;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
     if(n<cellRange.x||n>=cellRange.y)discard;`)
   }
   m.needsUpdate=true
  })
 }
 unit.range.value[0]=lo;unit.range.value[1]=hi
}

// At a seam, snap the fine edge to samples from the coarser neighbour.
// All corners use the same underlying 125 m grid.
export function alignEdges(floors,height){
 const key=(x,z)=>x+','+z
 const map=new Map([...floors].map(([p,f])=>[key(p.x,p.z),f.geometry]))
 for(const [p,floor] of floors){
  const g=floor.geometry,attr=g.attributes.position,n=g.parameters.widthSegments
  const edges=[[0,-500,0,1],[500,0,n,n+1],[0,500,n*(n+1),1],[-500,0,0,n+1]]
  const neighbors=edges.map(([x,z])=>map.get(key(p.x+x,p.z)))
  if(g.neighbors&&neighbors.every((a,i)=>a?.id===g.neighbors[i]))continue
  g.neighbors=neighbors.map(a=>a?.id)
  if(!g.originalY)g.originalY=Float32Array.from({length:attr.count},(_,i)=>attr.getY(i))
  edges.forEach(([dx,dz,start,step],side)=>{
   const adj=neighbors[side],m=adj?.parameters.widthSegments||4
   for(let i=0;i<=n;i++){
    const j=start+i*step
    let y=g.originalY[j]
    const base=t=>height(p.x+(dx>0?500:dx<0?0:t*500),p.z+(dz>0?500:dz<0?0:t*500))
    if(i===0||i===n)y=base(i/n)
    else if(!adj||m<n){
     const sample=k=>{
      if(!adj||k===0||k===m)return base(k/m)
      const col=dx>0?0:dx<0?m:k,row=dz>0?0:dz<0?m:k
      return adj.attributes.position.getY(row*(m+1)+col)
     }
     const u=i*m/n,k=Math.floor(u)
     y=sample(k)+(sample(k+1)-sample(k))*(u-k)
    }
    attr.setY(j,y)
   }
  })
  attr.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
}

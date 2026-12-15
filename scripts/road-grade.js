import {groundRoads} from '../src/elevated.js'

const excluded=new Set(['footway','cycleway','steps','path','pedestrian','bridleway'])

// Retain only the at-grade segments while the terrain builder reads each tile.
// Do not join endpoints across layers or turn the centreline into a new mesh.
export function roadSegments(q,roads,levels){
 if(levels)roads=roads.map((r,i)=>levels[i]==null?r:[...r,null,null,null,levels[i]])
 const segments=[]
 for(const [p,w,,,kind] of groundRoads(q,roads)){
  if(w<4||excluded.has(kind))continue
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[u,v]=p[i]
   if(x!==u||z!==v)segments.push(x+q.x,z+q.z,u+q.x,v+q.z,w)
  }
 }
 return new Float32Array(segments)
}

// Fit a short longitudinal profile and spread it across the carriageway.
// Accumulate against an immutable surface so junctions and tile edges get
// one common elevation, independent of which road is processed first.
export function gradeRoads(ground,batches,{left,north,cols,step,water,wood,buildings}){
 const rows=ground.length/cols
 const field=()=>new Float32Array(ground.length)
 const sum=field(),weights=field(),influence=field(),limit=field()
 function height(x,z){
  const i=Math.min(cols-2,Math.floor(x)),j=Math.min(rows-2,Math.floor(z))
  const a=x-i,b=z-j,k=i+j*cols
  return (ground[k]*(1-a)+ground[k+1]*a)*(1-b)+(ground[k+cols]*(1-a)+ground[k+cols+1]*a)*b
 }
 for(const lines of batches)for(let k=0;k<lines.length;k+=5){
  const x=(lines[k]-left)/step,z=(lines[k+1]-north)/step
  const dx=(lines[k+2]-lines[k])/step,dz=(lines[k+3]-lines[k+1])/step
  const len=Math.hypot(dx,dz),w=lines[k+4]
  const c=dx/len,s=dz/len,count=Math.ceil(len*2)
  const radius=w/(2*step)+1.65,reach=Math.min(2.25,.75+w/8)
  const strength=Math.min(1,.38+.06*w)
  for(let m=0;m<count;m++){
   const u=x+dx*(m+.5)/count,v=z+dz*(m+.5)/count
   if(u<0||u>cols-1||v<0||v>rows-1)continue
   // Symmetric taps preserve a steady uphill grade. Shorten the window
   // at the outside border rather than extending the last cell as a flat.
   const r=Math.min(reach,u/2,(cols-1-u)/2,v/2,(rows-1-v)/2)
   const a=c*r,b=s*r
   const lo=height(u-a,v-b),hi=height(u+a,v+b)
   const low=height(u-2*a,v-2*b),high=height(u+2*a,v+2*b)
   const y=(low+3*lo+4*height(u,v)+3*hi+high)/12
   const slope=r>0?(2*(hi-lo)+(high-low))/(8*r):0
   for(let j=Math.max(0,Math.ceil(v-radius));j<=Math.min(rows-1,v+radius);j++)
    for(let i=Math.max(0,Math.ceil(u-radius));i<=Math.min(cols-1,u+radius);i++){
     const along=(i-u)*c+(j-v)*s
     if(Math.abs(along)>=1.4)continue
     const dist=Math.hypot(i-u,j-v)
     if(dist>=radius)continue
     const idx=j*cols+i
     if(water[idx])continue
     const fade=Math.min(1,radius-dist)
     const mix=fade*fade*(3-2*fade)
     // Length weights prevent densely digitised bends from dominating.
     // Give wider roads more influence at a shared junction.
     const weight=mix*w*w*len/count*(1-Math.abs(along)/1.4)
     sum[idx]+=(y+along*slope-ground[idx])*weight
     weights[idx]+=weight
     influence[idx]=Math.max(influence[idx],strength*mix)
     limit[idx]=Math.max(limit[idx],Math.min(12,w)*mix)
    }
  }
 }
 for(let i=0;i<ground.length;i++){
  if(!weights[i])continue
  // Protect footprints and wooded slopes from deep cuts. Leave small
  // variations alone so ordinary level streets keep their surveyed heights.
  const cap=Math.min(limit[i],buildings[i]?1.5:wood[i]?3:12)
  limit[i]=cap
  const diff=sum[i]/weights[i]
  const amount=Math.min(cap,Math.max(0,Math.abs(diff)-.08)*influence[i])
  sum[i]=Math.sign(diff)*amount
 }

 // Share steep residual steps between adjacent lanes, including the
 // descending diagonal of the mesh. Do not propagate into the outer verge.
 function constrain(i,j,distance){
  if(influence[j]<.4||influence[i]<.4)return
  const old=ground[i]-ground[j],delta=sum[i]-sum[j]
  if(Math.abs(delta)<.08)return
  const bound=Math.max(.16*distance,Math.min(.3*distance,Math.abs(old)+.25))
  const excess=Math.abs(old+delta)-bound
  if(excess<=0)return
  const correction=Math.sign(old+delta)*excess*.5
  sum[i]=Math.max(-limit[i],Math.min(limit[i],sum[i]-correction))
  sum[j]=Math.max(-limit[j],Math.min(limit[j],sum[j]+correction))
 }
 for(let pass=0;pass<3;pass++)for(let i=0;i<ground.length;i++){
  if(!weights[i])continue
  if(i%cols)constrain(i,i-1,step)
  if(i>=cols){
   constrain(i,i-cols,step)
   if(i%cols!==cols-1)constrain(i,i-cols+1,step*Math.SQRT2)
  }
 }
 for(let i=0;i<ground.length;i++)ground[i]+=sum[i]
}

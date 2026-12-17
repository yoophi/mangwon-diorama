import {laneLines} from './road-lanes.js'
import {siteGround} from './site-ground.js'
import {schoolGround} from './school-ground.js'
import {neighbourhoodGround} from './neighbourhood-ground.js'
import {olympicGround} from './olympic-ground.js'
import {campusGround} from './campuses.js'
import {villageGround} from './namsangol.js'
import {palaceGround} from './palace-grounds.js'
import * as T from 'three'

// Atlas extracts retain shared vertices but not the original OSM node IDs.
// Trim at connected branches only. A projected crossing alone may be a bridge.
// RVWD includes margins. Use RDLN only where an equal-width layout fits.
// An odd two-way total does not identify the side of the extra lane.
export function ngiiLanes([,width,,one,,count,paving,median,,,links]){
 if(count<2||paving==='RDQ005'||width/count<2.4||width/count>5.6)return []
 const a=links?.[2]?.[1],b=links?.[3]?.[1]
 const split=one?count:a&&b&&a+b===count?a:count%2?null:count/2
 const lines=laneLines([count,split],width)
 if(median==='CSU001'&&!one&&split){
  for(const line of lines)if(line[0]==='center')line[0]='median'
 }
 return lines
}
export function tileMarkings(roads,ngii=false){
 const nodes=new Map(),paths=[],approaches=new Map()
 const bin=x=>Math.floor(x/50)
 const key=([x,z])=>x+','+z
 for(const [p,w,,,kind] of roads){
  if(w<3.5||kind==='pedestrian')continue
  // Some side streets terminate on an arterial without a matching vertex.
  // Only consider their endpoints, never a crossing of two interiors.
  if(w<6&&p.length>1)for(const i of [0,p.length-1]){
   const cell=p[i].map(bin).join()
   if(!approaches.has(cell))approaches.set(cell,[])
   approaches.get(cell).push([p[i],p[i?i-1:1],w])
  }
  for(let i=0;i<p.length;i++){
   const id=key(p[i])
   const node=nodes.get(id)||{arms:0,width:0}
   node.arms+=i===0||i===p.length-1?1:2
   node.width=Math.max(node.width,w)
   nodes.set(id,node)
  }
 }
 roads.forEach(([p,w,,one,kind],id)=>{
  if(w<6)return
  const stripes=[]
  const info=roads[id][7]
  if(ngii)stripes.push(...ngiiLanes(roads[id]))
  else if(info?.[0])stripes.push(...laneLines(info,w))
  else if(!one)stripes.push(['center',0])
  if(!ngii)for(const side of [-1,1]){
   if(kind!=='trunk'&&!(side<0&&info?.[4]==='divided'))stripes.push(['paving',side*(w/2+1)])
   stripes.push(['curb',side*(w/2+.14)],['edge',side*(w/2-.18)])
   if(w>10&&!info?.[0])stripes.push(['dash',side*w/4])
  }
  if(!stripes.length)return
  const cuts=[],segments=[]
  let length=0
  for(let i=0;i<p.length;i++){
   const node=nodes.get(key(p[i]))
   if(node?.arms>=3){
    const r=node.width/2+.42
    cuts.push([length-r,length+r])
   }
   if(i===p.length-1)break
   const [x,z]=p[i],dx=p[i+1][0]-x,dz=p[i+1][1]-z,len=Math.hypot(dx,dz)
   if(!len)continue
   for(let m=bin(Math.min(x,x+dx)-1.6);m<=bin(Math.max(x,x+dx)+1.6);m++)
   for(let n=bin(Math.min(z,z+dz)-1.6);n<=bin(Math.max(z,z+dz)+1.6);n++)
   for(const [[a,b],[A,B],width] of approaches.get(m+','+n)||[]){
    if(a<Math.min(x,x+dx)-1.6||a>Math.max(x,x+dx)+1.6||b<Math.min(z,z+dz)-1.6||b>Math.max(z,z+dz)+1.6)continue
    const t=((a-x)*dx+(b-z)*dz)/len
    if(t<0||t>len||Math.abs((a-x)*dz-(b-z)*dx)>len*1.6)continue
    const cos=((A-a)*dx+(B-b)*dz)/(len*Math.hypot(A-a,B-b))
    if(!Number.isFinite(cos)||Math.abs(cos)>.975)continue
    const reach=Math.min(2*w,(w/2*Math.abs(cos)+width/2+.7)/Math.sqrt(1-cos*cos))
    const at=length+t
    cuts.push([at-(cos<0?reach:width/2+.5),at+(cos>0?reach:width/2+.5)])
   }
   segments.push({x,z,u:dx/len,v:dz/len,start:length,end:length+len})
   length+=len
  }
  // Join adjacent offsets at their tangent intersection. Limit the miter
  // on short segments and switchbacks so the inside edge cannot fold back.
  for(let i=1;i<segments.length;i++){
   const a=segments[i-1],b=segments[i]
   const den=1+a.u*b.u+a.v*b.v
   if(den<.5)continue
   const slope=(a.u*b.v-a.v*b.u)/den
   const limit=.45*Math.min(a.end-a.start,b.end-b.start)/(w/2+1)
   a.out=b.in=Math.max(-limit,Math.min(limit,slope))
  }
  cuts.sort((a,b)=>a[0]-b[0])
  function stroke(s,a,b){
   const {x,z,u,v,start}=s
   for(const [kind,d] of stripes){
    const point=t=>{
     const f=(t-start)/(s.end-start)
     const k=t-start+d*((s.in||0)*(1-f)-(s.out||0)*f)
     return [x+u*k-v*d,z+v*k+u*d]
    }
    const line=(l,r)=>{if(r-l>(kind==='dash'?.65:.14))paths.push([id,kind,[point(l),point(r)]])}
    if(kind==='dash'){
     for(let t=Math.floor(a/8)*8;t<b;t+=8)line(Math.max(a,t),Math.min(b,t+3.6))
    }else line(a,b)
   }
  }
  for(const s of segments){
   let a=s.start
   for(const [l,r] of cuts){
    if(l>=s.end)break
    if(r<=a)continue
    if(l>a)stroke(s,a,l)
    a=Math.max(a,r)
   }
   if(a<s.end)stroke(s,a,s.end)
  }
 })
 return {paths}
}

// Rasterise only the active 2 km tile, from its own local x/z coordinates.
function texture(size,draw){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d')
 ctx.translate(size/2,size/2);ctx.scale(size/2000,size/2000)
 ctx.lineJoin=ctx.lineCap='round'
 function path(points){
  ctx.beginPath()
  for(const [x,z] of points)ctx.lineTo(x,z)
 }
 draw(ctx,path)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function roofTexture(D){
 return texture(2048,(ctx,path)=>{
  ctx.fillStyle='white';ctx.fillRect(-1000,-1000,2000,2000)
  ctx.strokeStyle='#797979';ctx.lineWidth=1.3
  for(const [id,[ring]] of D.buildings.entries()){
   const join=D.joins?.[id],p=join?.outline??ring
   if(!join){path(p);ctx.closePath();ctx.stroke();continue}
   ctx.beginPath()
   for(let j=0;j<p.length;j++)if(!join.edges.includes(j)){
    ctx.moveTo(...p[j]);ctx.lineTo(...p[(j+1)%p.length])
   }
   ctx.stroke()
  }
 })
}
export function tilePaint(D,markings,region){
 const earth=texture(1024,(ctx,path)=>{
  ctx.fillStyle='#c6bca7';ctx.fillRect(-1000,-1000,2000,2000)
  const colors={wood:'#739261',forest:'#739261',school:'#c8c0ad',university:'#c8c0ad',
   water:'#477d83',swimming_pool:'#609eaa',pitch:'#92aa72',stadium:'#ab9f91',sports_centre:'#ab9f91'}
  for(const [p,kind] of [...D.areas].sort((a,b)=>(a[1]==='water')-(b[1]==='water'))){
   ctx.fillStyle=colors[kind]||'#8ea875';path(p);ctx.fill()
  }
  olympicGround(ctx,region)
  neighbourhoodGround(ctx,region)
  campusGround(ctx,region,D.areas,2000,-1000,-1000,null,D.campusCover)
  siteGround(ctx,D.siteCover)
  schoolGround(ctx,D.schoolFields)
  villageGround(ctx,region)
  palaceGround(ctx,region)
 })
 return [earth,roadTexture(D.roads,markings)]
}
export function roadTexture(roads,markings){
 return texture(2048,(ctx,path)=>{
  function stroke(p,width,color){
   ctx.lineWidth=width;ctx.strokeStyle=color;path(p);ctx.stroke()
  }
  const sorted=[...roads].sort((a,b)=>(a[8]||0)-(b[8]||0)||a[1]-b[1])
  for(const [p,w] of sorted)stroke(p,w+(w>6?6:1),w>6?'#e2d9cc':'#b3aa9d')
  for(const [p,w,,,k] of sorted)stroke(p,w,w>=6?'#626971':w>3?'#888886':k==='cycleway'?'#c89073':'#e8d7be')
  const colors={center:'#fac05f',edge:'#eee1ba',dash:'#eee7de',curb:'#bfbdb3'}
  for(const [,kind,p] of markings.paths)if(colors[kind])stroke(p,.32,colors[kind])
 })
}

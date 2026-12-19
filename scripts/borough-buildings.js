import {boroughs,boroughAt} from '../src/boroughs.js'
import {touches} from '../src/borough-filter.js'

const cell=x=>Math.floor(x/125)
function each(x,z,u,v,fn){
 for(let j=cell(Math.min(z,v));j<=cell(Math.max(z,v));j++)
  for(let i=cell(Math.min(x,u));i<=cell(Math.max(x,u));i++)if(fn(i+j*1000,i,j))return true
 return false
}
export function assignment(){
 const bins=new Map(),centres=new Map(),rows={},seams=new Map(),groups=new Map()
 for(const q of boroughs)for(const ring of q.rings)ring.forEach((a,i)=>{
  const b=ring[(i+1)%ring.length]
  each(...a,...b,k=>{
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push([a,b])
  })
 })
 function owner(p){
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
  let near=false,key
  const hit=each(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),(k,i,j)=>{
   key=k
   const edges=bins.get(k)
   if(!edges){
    if(!centres.has(k))centres.set(k,boroughAt(i*125+62.5,j*125+62.5)?.number||0)
    return false
   }
   near=true
   return edges.some(([a,b])=>touches(p,a,b))
  })
  if(hit)return 0
  return near?boroughAt(...p[0])?.number||0:centres.get(key)
 }
 function collect(q,d){
  rows[q.id]=d.buildings.map((row,id)=>{
   const join=d.joins?.[id]
   const p=(join?.outline||row[0]).map(([x,z])=>[x+q.x,z+q.z])
   const code=owner(p)
   if(join){
    const ref={tile:q.id,id}
    let group=new Set([ref])
    for(const i of join.edges){
     const key=[p[i],p[(i+1)%p.length]].sort().join()
     const peer=seams.get(key)
     if(peer)for(const r of groups.get(peer))group.add(r)
     seams.set(key,ref)
    }
    for(const r of group)groups.set(r,group)
   }
   return code
  })
 }
 function finish(){
  for(const group of new Set(groups.values())){
   const codes=new Set([...group].map(r=>rows[r.tile][r.id]))
   if(codes.size!==1)for(const r of group)rows[r.tile][r.id]=0
  }
  // One printable character per original row. Zero means outside or touching.
  return Object.fromEntries(Object.entries(rows).map(([tile,ids])=>[tile,ids.map(n=>String.fromCharCode(65+n)).join('')]))
 }
 return {collect,finish,owner}
}

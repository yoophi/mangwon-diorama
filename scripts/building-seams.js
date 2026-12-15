import corrections from './seam-corrections.json' with {type:'json'}
import {finishCode} from '../src/finishes.js'

// Match opposite cuts, never whole collinear walls or a near miss. Keep the
// local rings intact for picking, store edge indices and walking collisions.
export function buildingSeams(){
 const cuts=new Map()
 function collect(q,buildings,exclude){
  for(const [id,row] of buildings.entries()){
   const fixes=corrections[q.id]?.[id]
   const p=fixes?row[0].slice():row[0]
   // Only for verified same-OBJECTID cuts. Snap the simplified endpoint
   // to its opposite edge without changing the survey or the walking mesh.
   if(fixes)for(const [object,j,a,b] of fixes){
    const k=(j+1)%p.length
    if(!p[j]||Math.max(...[0,1].flatMap(i=>[Math.abs(p[j][i]-a[i]),Math.abs(p[k][i]-b[i])]))>.301)
     throw Error('Stale boundary correction '+object)
    p[j]=a;p[k]=b
   }
   let piece
   for(let j=0;j<p.length;j++){
    const [x,z]=p[j],[u,v]=p[(j+1)%p.length]
    if(!(x===u&&Math.abs(x)===1000&&z!==v||z===v&&Math.abs(z)===1000&&x!==u))continue
    if(!piece){
     if(exclude.has(id)||row[6]||row[7])break
     piece={q,id,row,outline:fixes?p:undefined,edges:[],peers:[]}
    }
    const key=[q.x+Math.min(x,u),q.z+Math.min(z,v),q.x+Math.max(x,u),q.z+Math.max(z,v)].join()
    if(!cuts.has(key))cuts.set(key,[])
    cuts.get(key).push({piece,j})
   }
  }
 }
 function resolve(sample){
  const groups=new Map(),joined=new Set()
  for(const pair of cuts.values()){
   if(pair.length!==2)continue
   const [{piece:a,j:i},{piece:b,j:k}]=pair
   if(a.q.id===b.q.id||[1,2,3,4,5].some(k=>a.row[k]!==b.row[k]))continue
   a.edges.push(i);b.edges.push(k)
   a.peers.push(b);b.peers.push(a)
   joined.add(a);joined.add(b)
  }
  let count=0
  // Concave buildings can cross a boundary more than once. A corner of
  // four tiles also needs a single grade and a single roof direction.
  for(const first of joined){
   const group=new Set([first]),levels=[]
   let longest=0,angle=0,owner=first,maxArea=0
   for(const part of group){
    joined.delete(part)
    for(const next of part.peers)group.add(next)
    const {outline:p=part.row[0],q,edges}=part
    let area=0
    for(let j=0;j<p.length;j++){
     const [x,z]=p[j],[u,v]=p[(j+1)%p.length]
     area+=x*v-z*u
     if(edges.includes(j))continue
     const len=Math.hypot(u-x,v-z)
     if(len>longest){longest=len;angle=Math.atan2(v-z,u-x)}
     levels.push(sample(q.x+x,q.z+z))
    }
    if(Math.abs(area)>maxArea){owner=part;maxArea=Math.abs(area)}
   }
   if(!levels.length)continue
   levels.sort((a,b)=>a-b)
   const y=+levels[Math.floor(levels.length/2)].toFixed(2),finish=finishCode(owner.row)
   count++
   for(const piece of group){
    const {q,id,edges}=piece
    if(!groups.has(q.id))groups.set(q.id,{})
    groups.get(q.id)[id]={edges,outline:piece.outline,y,finish,angle:+angle.toFixed(6),primary:piece===owner}
   }
  }
  cuts.clear()
  console.log('Boundary buildings:',count,'pieces:',[...groups.values()].reduce((n,g)=>n+Object.keys(g).length,0))
  return groups
 }
 return {collect,resolve}
}

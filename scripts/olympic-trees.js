// Species are scene estimates, not observations. Preserve the surveyed
// street inventory and give the anonymous aerial stands stable groupings.
import groves from './olympic-groves.json' with {type:'json'}
import points from './olympic-tree-nodes.json' with {type:'json'}

const planted=groves.map(([x,z])=>[x,z])
// Only refine an existing stand if an OSM point is within one crown.
// Do not plant extra trees on the lone tree's lawn or the farm.
for(const [,x,z] of points){
 let closest,limit=6
 for(const p of planted){
  const d=Math.hypot(p[0]-x,p[1]-z)
  if(d<limit){closest=p;limit=d}
 }
 if(closest&&Math.hypot(x-19163.2,z-3603)>80){
  closest[0]=x;closest[1]=z
 }
}
const palette=['느티나무','소나무','단풍나무','참나무류','벚나무류','잣나무류','목련']
export const olympicTrees=planted.map(([x,z])=>{
 const u=Math.floor((x+9*Math.sin(z*.05))/43),v=Math.floor((z+9*Math.cos(x*.063))/43)
 const rank=(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0
 const mix=(Math.imul(Math.round(x*10),18397)^Math.imul(Math.round(z*10),5791))>>>0
 const kind=(mix%5?rank:mix>>>5)%100
 const species=palette[[30,52,67,80,90,96,100].findIndex(t=>kind<t)]
 return [x,z,species]
})

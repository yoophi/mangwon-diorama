// Species are scene estimates, not observations. Preserve the surveyed
// street inventory and give the anonymous aerial stands stable groupings.
import groves from './olympic-groves.json' with {type:'json'}

const palette=['느티나무','소나무','단풍나무','참나무류','벚나무류','잣나무류','목련']
export const olympicTrees=groves.map(([x,z])=>{
 const u=Math.floor((x+9*Math.sin(z*.05))/43),v=Math.floor((z+9*Math.cos(x*.063))/43)
 const rank=(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0
 const mix=(Math.imul(Math.round(x*10),18397)^Math.imul(Math.round(z*10),5791))>>>0
 const kind=(mix%5?rank:mix>>>5)%100
 const species=palette[[30,52,67,80,90,96,100].findIndex(t=>kind<t)]
 return [x,z,species]
})

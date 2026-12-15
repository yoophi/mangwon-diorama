import {applySections,fitCrossing} from './road-sections.js'
import structures from './road-structures.json' with {type:'json'}
import ids from './road-ids.json' with {type:'json'}
import {joinRoads} from '../src/road-travel.js'
import {pole} from '../src/road-furniture.js'
// Generated with scripts/road-refresh.py. Never shift a sparse overlay to a
// different road when the original dataset is replaced or re-ordered.
import {createHash} from 'node:crypto'
import changes from './road-changes.json' with {type:'json'}
import hashes from './road-hashes.json' with {type:'json'}
import details from './road-details.json' with {type:'json'}
import {deckAt,origin} from '../src/elevated.js'

export const digest=roads=>createHash('sha256').update(JSON.stringify(roads)).digest('hex')
export function refreshRoads(q,d){
 const {id}=q
 if(digest(d.roads)!==hashes[id])throw Error('Regenerate road index for '+id)
 for(const [i,[path,label]] of Object.entries(changes[id]||{})){
  d.roads[i][0]=path
  d.roads[i][2]=label
 }
 const [x,z]=origin(q),[info,fixtures,rails]=details[id]
 d.roadInfo={...info}
 applySections(id,d)
 const [levels,tunnels,passages,joins]=structures[id]
 d.roadLevels={}
 for(const [i,[p,w]] of d.roads.entries()){
  if(w<4)continue
  if(levels[i]!=null){d.roadLevels[i]=levels[i];continue}
  // Preserve a mapped surface carriageway parallel to a separate viaduct.
  // Do not infer a level for unknown ways or the custom river crossings.
  if(i in levels||!ids[id][i])continue
  for(let j=1;j<p.length&&d.roadLevels[i]==null;j++){
   const [u,v]=p[j-1],dx=p[j][0]-u,dz=p[j][1]-v,len=Math.hypot(dx,dz)
   if(!len)continue
   const n=Math.ceil(len/12)
   for(let k=0;k<n;k++){
    const t=(k+.5)/n
    const hit=deckAt(x+u+t*dx,z+v+t*dz,dx/len,dz/len)
    if(hit&&!hit.river){d.roadLevels[i]=0;break}
   }
  }
 }
 // The east fragment has no exact way ID. The name, seam, direction and
 // deck geometry continue the reviewed x3z3 #90 Isu viaduct at layer 3.
 if(id==='x3z3')d.roadLevels[174]=0
 if(id==='x4z3'){d.roadLevels[72]=3;d.roadLevels[361]=0}
 d.tunnels=tunnels
 d.passages=passages
 d.joined=joins.flatMap(([a,b])=>[a,b])
 const row=i=>[...d.roads[i],null,null,d.roadInfo[i]]
 d.through=joins.map(([a,b,k])=>joinRoads(row(a),tunnels[k],row(b)))
 d.crossings=fixtures.filter(([u,v,c,s])=>!deckAt(x+u,z+v,c,s))
 d.crossings=d.crossings.map(r=>fitCrossing(id,d,r))
 d.poles=d.crossings.filter(r=>r[5]).map(pole)
 d.rails=rails.filter(([u,v,c,s])=>!deckAt(x+u,z+v,c,s))
 return d
}

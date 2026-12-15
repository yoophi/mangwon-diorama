import {applySections} from './road-sections.js'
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
 d.crossings=fixtures.filter(([u,v,c,s])=>!deckAt(x+u,z+v,c,s))
 d.poles=d.crossings.filter(r=>r[5]).map(pole)
 d.rails=rails.filter(([u,v,c,s])=>!deckAt(x+u,z+v,c,s))
 return d
}

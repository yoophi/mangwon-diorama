import {path} from './path.js'
import {laneOffset} from './road-lanes.js'

// A route owns both visible approaches. The connecting tunnel consumes
// travel time without spawning a vehicle on the terrain above it.
export function joinRoads(a,tunnel,b){
 const points=[...a[0],...tunnel[0].slice(1),...b[0].slice(1)]
 const entry=path(a[0]).length,exit=entry+path(tunnel[0]).length
 const route=[points,a[1],a[2],true,a[4]]
 route[7]=a[7]
 route[8]=0
 route[9]=[entry,exit,b[1],b[7]]
 return route
}

export function* travelRoads(d){
 for(const row of d.roads)if(row[9]!==true)yield row
 yield* d.through||[]
}

export function vehiclePose(car,t){
 const {line,lane,portals}=car
 if(!portals||t<portals[0])return line.at(t,lane)
 if(t<portals[1])return null
 const [,,w,info]=portals
 return line.at(t,laneOffset(info,w,1,0,car.fraction))
}

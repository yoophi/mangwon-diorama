import {travelRoads,vehiclePose} from './road-travel.js'
import {trafficDistance} from './traffic.js'
import {laneOffset} from './road-lanes.js'
import {deckCrossing} from './walk-structures.js'
import * as T from 'three'
import {path} from './path.js'
import {actorModel} from './actors.js'
import {density} from './mobility.js'

// Shared paths have the same phase in each chunk. Only the owner of the
// current position submits the actor, even as it crosses a 500 m seam.
export function motion(root,d,h,night,put,instance,q){
 const cars=[],walkers=[]
 let seed=1
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function route(p,car,width,one,station,info,level,portals){
  const line=path(p)
  if(line.length<12)return
  seed=Math.round(p[0][0]*113+p[0][1]*397+line.length*103)
  for(let t=random()*40;t<line.length;t+=42+random()*46){
   const dir=one||random()<.5?1:-1
   const v=(car?width>10?11:6:1.2)*dir
   const c=(car?[0xe6e7de,0x53606b,0xb74235,0xf4ad45]:[0x224379,0xf08c64,0x73354a])[Math.floor(random()*(car?4:3))]
   const a={line,v,c,t,level,portals,fraction:(t*.61803398875)%1,station,link:info?.[dir>0?2:3],rank:random(),lane:laneOffset(info,width,dir,car&&!one?width*.24*dir:0,(t*.61803398875)%1)}
   if(car)cars.push(a)
   else walkers.push(a)
  }
 }
 for(const [p,w,,one,,station,,info,level,portals] of travelRoads(d))if(w>=6)route(p,true,w,one,station,info,level,portals)
 for(const p of d.walks)route(p,false)
 const parent=new T.Group();root.add(parent)
 const unit=new T.BoxGeometry()
 const actors=actorModel(parent,{unit,put,inst:(...a)=>instance(parent,...a),night},h,cars,walkers,q)
 const trips=[...cars,...walkers]
 let hour=-1,rates={}
 return function move(enabled,time,minutes,span,view){
  parent.visible=enabled
  if(!enabled)return 0
  if(hour!==Math.floor(minutes/60)){
   hour=Math.floor(minutes/60)
   rates=Object.fromEntries(Object.entries(d.rates).map(([key,rate])=>[key,density({rate},minutes)]))
  }
  let count=0
  actors.begin()
  for(const a of trips){
   const {line,v,c,t,lane,station}=a
   if(station&&a.rank>=rates[station])continue
   const pose=vehiclePose(a,((t+trafficDistance(a.link,v,time))%line.length+line.length)%line.length)
   if(!pose)continue
   const [x,z,angle]=pose
   if(x<d.x||x>=d.x+500||z<d.z||z>=d.z+500)continue
   // The camera and simulated traffic can follow the exact same centreline.
   if(view?.course&&(Math.hypot(q.x+x-view.x,q.z+z-view.z)<(station?4:5)||
    deckCrossing(view.course,q.x+x,q.z+z,angle,2)))continue
   if(station){actors.vehicle(x,z,v<0?angle+Math.PI:angle,c,null,span,a.level);count++}
   else actors.pedestrian(x,z,angle,a,time)
  }
  actors.finish()
  return count
 }
}

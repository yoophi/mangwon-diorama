import {drivePath,drivingLine,roadCost} from './drive-route.js'
import {obstacles} from './walk-detour.js'

// Full road rows repeat in adjacent tiles. Only matching end points (cm)
// are junctions. A crossing in the 2D drawing need not be an intersection.
export function addRoads(roads,q,rows){
 for(const [path,width,,one,,,,,id] of rows){
  if(one||width<8||!id||roads.has(id)||path.length<2)continue
  const points=path.map(([u,v])=>[Math.round((q.x+u)*100)/100,Math.round((q.z+v)*100)/100])
  roads.set(id,{id,width,points})
 }
}
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function connect(a,b,road,points){
 let metres=0
 for(let i=1;i<points.length;i++)metres+=distance(points[i-1],points[i])
 if(!metres)return
 const edge={points,width:road.width,id:road.id,cost:roadCost(metres,road.width)}
 a.edges.push({...edge,to:b,reverse:false})
 b.edges.push({...edge,to:a,reverse:true})
}

export function roadGraph(roads){
 const nodes=new Map()
 function node([x,z]){
  const key=x+','+z
  if(!nodes.has(key))nodes.set(key,{x,z,edges:[]})
  return nodes.get(key)
 }
 for(const r of roads.values()){
  r.a=node(r.points[0]);r.b=node(r.points.at(-1))
  connect(r.a,r.b,r,r.points)
 }
 return nodes
}

// Exclude isolated service yards and disconnected fragments from snapping.
function largestComponent(nodes){
 let largest=[]
 for(const start of nodes.values()){
  if(start.visited)continue
  const queue=[start]
  start.visited=true
  for(const p of queue)for(const {to} of p.edges)if(!to.visited){
   to.visited=true;queue.push(to)
  }
  if(queue.length>largest.length)largest=queue
 }
 for(const p of largest)p.connected=true
}
function snap(roads,[x,z],blocked){
 let best=250**2,result
 for(const road of roads.values()){
  if(!road.a.connected||blocked.has(road.id))continue
  const {points}=road
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   const u=a+t*dx,v=b+t*dz,d=(u-x)**2+(v-z)**2
   if(d>=best)continue
   best=d
   result={road,index:i-1+t,point:[u,v],gap:Math.sqrt(d)}
  }
 }
 return result
}
// Split only the selected roads. Never connect an interior waypoint to an
// unrelated road sharing its coordinates. Multiple stops may share one edge.
function split(road,cuts){
 const {a,b,points,id}=road
 for(const p of [a,b])p.edges=p.edges.filter(e=>e.id!==id)
 let from=a,begin=0
 for(const cut of cuts.sort((l,r)=>l.index-r.index)){
  if(cut.index===begin){cut.node=from;continue}
  const [x,z]=cut.point
  const to=cut.index===points.length-1?b:{x,z,edges:[]}
  connect(from,to,road,[[from.x,from.z],...points.slice(Math.floor(begin)+1,Math.ceil(cut.index)),cut.point])
  cut.node=to;from=to;begin=cut.index
 }
 if(begin<points.length-1)connect(from,b,road,[[from.x,from.z],...points.slice(Math.floor(begin)+1)])
}

export function traceRoads(stops,blocked){
 const points=[],segments=[],marks=[0]
 let until=0
 for(let i=1;i<stops.length;i++){
  const edges=drivePath(stops[i-1],stops[i],blocked)
  if(!edges?.length)return {error:i+'번과 '+(i+1)+'번 사이의 연결 도로를 찾지 못했습니다.'}
  const start=until
  for(const {points:part,width,id,reverse} of edges){
   const path=reverse?[...part].reverse():part
   if(!points.length)points.push(path[0])
   if(distance(path[0],points.at(-1))>.001)throw Error('도로 접속 오류')
   for(const p of path.slice(1)){
    const d=distance(points.at(-1),p)
    if(!d)continue
    until+=d;points.push(p)
   }
   segments.push({end:points.length-1,width,id,until})
  }
  if(until-start<1)return {error:i+'번과 '+(i+1)+'번 지점을 더 멀리 지정하세요.'}
  marks.push(points.length-1)
 }
 return {points,segments,marks}
}

export function roadPlanner(roads){
 largestComponent(roadGraph(roads))
 const blocked=new Set()
 return (locations,conflicts=[])=>{
  for(const id of conflicts)blocked.add(id)
  const cuts=new Map(),stops=[]
  for(const p of locations){
   const stop=snap(roads,p,blocked)
   if(!stop)return {error:(stops.length+1)+'번 지점 250 m 안에 연결된 큰길이 없습니다. 도로 가까이 옮겨 주세요.'}
   if(!cuts.has(stop.road))cuts.set(stop.road,[])
   cuts.get(stop.road).push(stop)
   stops.push(stop)
  }
  for(const [road,items] of cuts)split(road,items)
  return {...traceRoads(stops.map(s=>s.node),blocked),gaps:stops.map(s=>s.gap)}
 }
}

// Follow the offset driver's position rather than testing the centreline.
export function driveConflicts({points,segments},polygons){
 const line=drivingLine(points),clear=obstacles(polygons,1),blocked=new Set()
 let a,part=0
 for(let d=0;d<=Math.ceil(line.length);d++){
  const {x,z}=line.sample(d),b=[x,z]
  while(part+1<segments.length&&d>segments[part].until)part++
  if(a&&!clear(a,b))blocked.add(segments[part].id)
  a=b
 }
 return blocked
}

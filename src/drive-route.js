import {route} from './walk-route.js'

// Relative cost in metres, never below the straight-line A* heuristic.
export const roadCost=(metres,width)=>metres*(width>=22?1:width>=12?1.8:4)

export function drivePath(start,goal,blocked){
 const best=new Map(),heap=[]
 function push(node,cost,prev,edge){
  if(cost>=(best.get(node)??Infinity))return
  best.set(node,cost)
  const rank=cost+Math.hypot(node.x-goal.x,node.z-goal.z)
  let i=heap.length
  while(i&&heap[(i-1)>>1].rank>rank){
   heap[i]=heap[(i-1)>>1];i=(i-1)>>1
  }
  heap[i]={node,rank,cost,prev,edge}
 }
 push(start,0)
 while(heap.length){
  const row=heap[0],last=heap.pop()
  if(heap.length){
   let i=0
   while(2*i+1<heap.length){
    let child=2*i+1
    if(heap[child+1]?.rank<heap[child].rank)child++
    if(last.rank<=heap[child].rank)break
    heap[i]=heap[child];i=child
   }
   heap[i]=last
  }
  if(row.cost!==best.get(row.node))continue
  if(row.node===goal){
   const path=[]
   for(let p=row;p.edge;p=p.prev)path.push(p.edge)
   return path.reverse()
  }
  for(const edge of row.node.edges)if(!blocked?.has(edge.id))push(edge.to,row.cost+edge.cost,row,edge)
 }
}

export const driveSpeed=40/3.6
export const advanceDrive=(d,seconds,rate,length)=>Math.min(length,d+driveSpeed*seconds*rate)
export function drivingLine(points){
 const line=route(points,[0,points.length-1])
 function sample(distance){
  // Average the tangent across turns. Positive Z is south, right is clockwise.
  const {x,z,heading}=line.sample(distance,14)
  return {x:x-1.8*Math.sin(heading),z:z+1.8*Math.cos(heading),heading,rotation:-Math.PI/2-heading}
 }
 return {length:line.length,sample}
}

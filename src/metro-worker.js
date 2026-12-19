import {filterBorough} from './borough-filter.js'
import {lightProfiles} from './night-lights.js'
import {maskEdges} from './shadow-mask.js'
import {middleGeometry} from './metro-middle.js'
import {cityModel} from './city.js'
import {buildingLayer} from './model-layers.js'
import {chunkHeight,dataVersion} from './metro-grid.js'

// Triangulate the roofs, facades and foundations off the main thread.
function build(d,origin){
 let seed=1151+Math.abs(d.x*31+d.z)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const shopLights=[]
 const boxes={homes:[],other:[],business:[]}
 const {city:g,ends}=cityModel({D:d,shopLights,h:(x,z)=>chunkHeight(d,x,z),mat:()=>({}),mesh:g=>g,
  rand,pick:a=>a[Math.floor(rand()*a.length)],boxFor:b=>(...args)=>boxes[buildingLayer(b)].push(args),skirt:false})
 const attributes=Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,[v.array,v.itemSize]]))
 attributes.lightPlan=[lightProfiles(d,origin,g.index.array,ends,g.attributes.position.count),3]
 d.shopLights=new Float32Array(shopLights)
 d.city={attributes,index:g.index.array,types:d.buildings.map(buildingLayer),boxes,ends}
 const shadows=maskEdges(d)
 delete d.buildings
 return [...shadows,d.shopLights.buffer,g.index.array.buffer,...Object.values(attributes).map(([a])=>a.buffer)]
}
const jobs=new Map()
self.onmessage=async({data:{id,token,origin={x:0,z:0},coarse,middle,cancel,owners,number,edges}})=>{
 if(cancel){jobs.get(token)?.abort();return}
 const control=new AbortController()
 jobs.set(token,control)
 try{
  const r=await fetch('./metro-data/'+id+'.bin'+dataVersion,{signal:control.signal})
  if(!r.ok)throw Error(String(r.status))
  let data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
  if(number)data=filterBorough(data,coarse,middle,owners,number,edges)
  const transfers=middle?data.flatMap(middleGeometry):coarse?[]:build(data,origin)
  self.postMessage({id,token,data},transfers)
 }catch(error){self.postMessage({id,token,error:error.message})}
 finally{jobs.delete(token)}
}

import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {buildingLayer} from '../src/model-layers.js'
import {meters} from '../src/heights.js'
import {elevation} from '../src/geography.js'

const clamp=n=>Math.max(0,Math.min(3,Math.floor((n+1000)/500)))
const read=name=>JSON.parse(fs.readFileSync('public/'+name+'.json'))
export function chunks(q,d){
 if(q.id==='c')Object.assign(d,{street:read('trees'),canopy:read('canopy'),walks:read('walks'),guide:read('guide')})
 const h=(x,z)=>elevation(d.terrain,x,z)
 const parts=Array.from({length:16},(_,id)=>{
  const i=id%4,j=Math.floor(id/4),x=i*500-1000,z=j*500-1000
  const terrain=d.terrain.slice(j*32,j*32+33).map(row=>row.slice(i*32,i*32+33))
  const high=Math.ceil(Math.max(...terrain.flat()))+15
  return {bounds:[x,z,x+500,z+500,high],x,z,terrain,buildings:[],trees:[],street:[],roads:[],areas:[],walks:[],guide:[]}
 })
 const owner=(x,z)=>parts[clamp(x)+4*clamp(z)]
 const boxes=new Map()
 for(const row of d.buildings){
  const p=row[0]
  const x=p.reduce((s,v)=>s+v[0],0)/p.length,z=p.reduce((s,v)=>s+v[1],0)/p.length
  const part=owner(x,z),b=part.bounds
  part.buildings.push(row)
  for(const [u,v] of p){
   b[0]=Math.min(b[0],u);b[1]=Math.min(b[1],v);b[2]=Math.max(b[2],u);b[3]=Math.max(b[3],v)
   b[4]=Math.max(b[4],Math.ceil(h(u,v)+meters(row)+5))
  }
  const k=Math.floor(x/65)+','+Math.floor(z/65)
  if(!boxes.has(k)||boxes.get(k)[2]<meters(row))boxes.set(k,[Math.round(x),Math.round(z),Math.round(meters(row)),buildingLayer(row)])
 }
 for(const p of d.trees)owner(...p).trees.push(p)
 d.street.forEach(([x,z,name],i)=>owner(x,z).street.push([x,z,name,d.canopy[i]??5.8]))
 for(const p of d.guide){
  if(!['주요 명소','공원','교통'].includes(p[0]))continue
  const part=owner(p[2],p[3])
  part.guide.push(p.slice(0,4))
  if(p[1]==='남산서울타워')part.bounds[4]+=240
 }
 // Raster features are clipped by each 500 m canvas. A building or tree has just one owner.
 function distribute(row,key,path,pad=0){
  let a=Infinity,b=Infinity,c=-Infinity,e=-Infinity
  for(const [x,z] of path){a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);e=Math.max(e,z)}
  for(let j=clamp(b-pad);j<=clamp(e+pad);j++)for(let i=clamp(a-pad);i<=clamp(c+pad);i++)parts[i+j*4][key].push(row)
 }
 for(const r of d.roads)distribute(r,'roads',r[0],r[1]/2+3)
 for(const r of d.areas)distribute(r,'areas',r[0])
 for(const [,p] of d.walks)distribute(p,'walks',p)
 return {parts,blocks:[...boxes.values()]}
}
export function bake(q,d){
 const {parts,blocks}=chunks(q,d)
 function write(id,data){
  const file=gzipSync(JSON.stringify(data),{level:3})
  fs.writeFileSync('dist/metro-data/'+id+'.bin',file)
  return file.length
 }
 return {id:q.id,size:write(q.id,blocks),cells:parts.map((p,i)=>[...p.bounds,write(q.id+'-'+i,p)])}
}

import {daelimNumbers} from '../src/daelim.js'
import {grade,roseDistance,roseSite} from '../src/rose-site.js'
import {hanokKey} from '../src/namsangol.js'
import {finishCode} from '../src/finishes.js'
import {buildingLayer} from '../src/model-layers.js'
import {meters} from '../src/heights.js'

const round=Math.round
const coords=p=>p.map(([x,z])=>[round(x),round(z)])
function footprint(row,id){
 const p=row[0]
 let longest=0,angle=0,area=0
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z)
  if(len>longest){angle=Math.atan2(v-z,u-x);longest=len}
  area+=x*v-u*z
 }
 const c=Math.cos(angle),s=Math.sin(angle)
 let a=Infinity,b=Infinity,r=-Infinity,t=-Infinity
 for(const [x,z] of p){
  const u=x*c+z*s,v=z*c-x*s
  a=Math.min(a,u);b=Math.min(b,v);r=Math.max(r,u);t=Math.max(t,v)
 }
 const x=((a+r)*c-(b+t)*s)/2,z=((a+r)*s+(b+t)*c)/2
 const w=r-a,d=t-b
 const kind=['homes','business','other'].indexOf(buildingLayer(row))
 // Preserve concave footprints instead of covering neighbouring streets.
 const poly=Math.max(w,d)>32&&Math.abs(area)<1.45*w*d
 const box=[id,round(x),round(z),Math.max(1,round(meters(row))),kind,Math.max(1,round(w)),Math.max(1,round(d)),round(angle*180/Math.PI)]
 if(row[7]){
  const {x,z,y,base,h,f,profile,angle,radius}=row[7]
  const apt={x,z,y,base,h,f,profile,angle,radius}
  if(daelimNumbers[row[7].id])apt.id=row[7].id
  box.push(p,null,apt)
 }
 else if(row[6]){
  const {kind,y,base,height,wings,lid,school,top}=row[6]
  box.push(p,{kind,y,base,height,wings,school,top:school!=null?top:undefined,lid:lid?.[2]==='ridge'?lid:lid?.slice(0,2)})
 }
 else if(poly)box.push(coords(p))
 return box
}
export function middlePacks(parts,buildings,blocks,q){
 // A half-metre rounding error would bury the low beds at LOD 1.5.
 const angle=roseSite.angle*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 function clearance(x,z){
  x+=q.x-roseSite.x;z+=q.z-roseSite.z
  return roseDistance(x*c+z*s,z*c-x*s)
 }
 function terrainHeight(x,z,h){
  // Retain the surveyed approach and ease the single high sample
  // over the wider cell so it does not bury the lower gate.
  if(q.id==='c'&&x>=0&&x<=156.25&&z>=500&&z<=656.25){
   if(x===93.75&&z===593.75)return 16.35
   return h
  }
  if(q.id!==roseSite.tile||clearance(x,z)>32)return round(h)
  x+=q.x-roseSite.x;z+=q.z-roseSite.z
  return roseSite.ground+(Math.hypot(x,z)<60?0:round(grade(z*c-x*s)*100)/100)
 }
 const ids=new Map(buildings.map((row,i)=>[row,i]))
 const anchors=new Set(blocks.map(b=>b[5]))
 const compact=new Set(q.id==='c'?[3049,1628]:[])
 return [0,2,8,10].map(start=>[0,1,4,5].map(offset=>{
  const i=start+offset,p=parts[i],buckets=new Map(),fixed=[],hanoks={}
  for(const row of p.buildings){
   const poly=row[0],id=ids.get(row)
   const coord=k=>Math.floor(poly.reduce((sum,v)=>sum+v[k],0)/poly.length/25)
   const key=coord(0)+','+coord(1)
   const hanok=p.namsan&&hanokKey(row)
   if(hanok)hanoks[id]=hanok
   if(p.joins?.[id]||row[7]||row[6]||hanok||anchors.has(id)||meters(row)>=60){fixed.push(row);buckets.set(key,null);continue}
   const old=buckets.get(key)
   if(!old||meters(row)>meters(old)){
    if(old!==null)buckets.set(key,row)
   }
  }
  const houses=fixed.concat([...buckets.values()].filter(Boolean)).map(row=>{
   const id=ids.get(row),house=footprint(row,id)
   if(compact.has(id)||p.joins?.[id])house[8]=p.joins?.[id]?.outline??row[0]
   return house
  })
  const trees=new Map()
  for(const [points,step,r] of [[p.trees,27,11],[p.campusTrees||[],18,6],[p.campusPlanting||[],18,5],[p.street,16,5]]){
   for(const [x,z,crown] of points){
    if(points===p.trees&&typeof crown==='number'&&crown>0){
     trees.set([x,z].join(),[x,z,crown])
     continue
    }
    const radius=q.id===roseSite.tile?Math.min(r,Math.max(2,Math.floor(clearance(x,z)))):r
    trees.set([r,Math.floor(x/step),Math.floor(z/step)].join(),[round(x),round(z),radius])
   }
  }
  const terrain=p.terrain.filter((_,j)=>j%2===0).map((row,j)=>row.filter((_,k)=>k%2===0).map((h,k)=>
   terrainHeight(p.x+k*31.25,p.z+j*31.25,h)))
  const roads=p.roads.filter(r=>r[1]>=4||r[6]).map(([line,w,,one,kind,,path,,level])=>{
   const road=path?[coords(line),w,0,!!one,kind]:[coords(line),round(w),0,!!one]
   if(level!=null)road[8]=level
   return road
  })
  const areas=p.areas.map(([path,k])=>[coords(path),k])
  return {i,tunnels:p.tunnels,passages:p.passages,joins:p.joins,siteCover:p.siteCover,schoolFields:p.schoolFields,campusCover:p.campusCover,...(p.namsan?{hanoks}:{}),x:p.x,z:p.z,terrain,houses,finishes:houses.map(([id])=>p.joins?.[id]?.finish??finishCode(buildings[id])),roads,areas,trees:[...trees.values()],
   tower:p.guide.find(row=>row[1]==='남산서울타워'),specialRow:p.specialRow,lotte:p.lotte,golden:p.golden,arena:p.arena}
 }))
}

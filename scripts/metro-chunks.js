import meridien from '../src/meridien-seoul.json' with {type:'json'}
import gallery from '../src/seocho-gallery.json' with {type:'json'}
import {danginOpen} from '../src/dangin-sites.js'
import dangin from './dangin-ground.json' with {type:'json'}
import {daelimBlocks,daelimNumbers} from '../src/daelim.js'
import {prepareApartments} from '../src/apartment-models.js'
import {prepareCampuses} from '../src/campuses.js'
import {clearWaterfront} from '../src/waterfront-sites.js'
import {prepareTourSites} from '../src/tour-sites.js'
import {clearVenueTrees} from '../src/city-sites.js'
import {prepareDistricts} from '../src/district-sites.js'
import {preparePalaces} from '../src/palace-grounds.js'
import {replacements,outsidePlaza} from '../src/landmark-sites.js'
import {middlePacks} from './metro-middle.js'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {buildingLayer} from '../src/model-layers.js'
import {meters} from '../src/heights.js'
import {sensor} from '../src/mobility.js'
import {elevation,inside,mangwonAreas} from '../src/geography.js'

const clamp=n=>Math.max(0,Math.min(3,Math.floor((n+1000)/500)))
const read=name=>JSON.parse(fs.readFileSync('public/'+name+'.json'))
export function chunks(q,d){
 preparePalaces(q,d)
 prepareDistricts(q,d)
 clearWaterfront(q,d)
 prepareTourSites(q,d)
 clearVenueTrees(q,d)
 if(q.id==='c')Object.assign(d,{street:read('trees'),canopy:read('canopy'),walks:read('walks'),flow:read('flow'),guide:[['주요 명소','망원역',585,-86],['주요 명소','망원시장',229,-128],['주요 명소','망리단길',147,48],...read('guide')]})
 prepareCampuses(q,d)
 prepareApartments(d,true)
 const h=(x,z)=>elevation(d.terrain,x,z)
 const parts=Array.from({length:16},(_,id)=>{
  const i=id%4,j=Math.floor(id/4),x=i*500-1000,z=j*500-1000
  const terrain=d.terrain.slice(j*32,j*32+33).map(row=>row.slice(i*32,i*32+33))
  const high=Math.ceil(Math.max(...terrain.flat()))+15
  return {dense:d.trees.length+d.street.length+(d.campusPlanting?.length||0)+(d.campusTrees?.length||0)+64>7500,rates:{},bounds:[x,z,x+500,z+500,high],x,z,terrain,buildings:[],trees:[],street:[],roads:[],areas:[],walks:[],guide:[]}
 })
 const owner=(x,z)=>parts[clamp(x)+4*clamp(z)]
 const boxes=new Map(),custom=replacements(q.id,d.buildings)
 for(const [id,row] of d.buildings.entries()){
  if(row[7]?.fragment)continue
  if(custom.has(row)&&row[5]!=='롯데월드타워')continue
  const join=d.joins?.[id]
  const p=join?.outline??row[0]
  const x=p.reduce((s,v)=>s+v[0],0)/p.length,z=p.reduce((s,v)=>s+v[1],0)/p.length
  const part=owner(x,z),b=part.bounds
  if(q.id==='x9z2'&&row[1]===123&&row[3]===555){part.lotte=row;part.specialRow=id}
  else if(q.id==='x2z2'&&row[1]===60&&inside([-752.69,-75.99],p)){
   part.golden=true;part.specialRow=id;part.guide.push(['주요 명소','63빌딩',-752.69,-75.99]);b[4]+=250
  }else if(row[5]==='서울월드컵경기장'){part.arena=row;part.specialRow=id;b[4]+=50}
  else{
   if(d.storeSigns?.[id]){
    part.storeSigns??={}
    part.storeSigns[part.buildings.length]=d.storeSigns[id]
   }
   if(join)(part.joins??={})[id]=join
   part.buildings.push(row)
   ;(part.buildingRows??=[]).push(id)
   // Share only segments which can reach another ground texture.
   for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[r,t]=p[(i+1)%p.length]
    if(a===r&&Math.abs(a)===1000||b===t&&Math.abs(b)===1000)continue
    for(let j=clamp(Math.min(b,t)-2);j<=clamp(Math.max(b,t)+2);j++)
     for(let k=clamp(Math.min(a,r)-2);k<=clamp(Math.max(a,r)+2);k++){
      const dest=parts[j*4+k]
      if(dest!==part)(dest.edgeShadows??=[]).push([buildingLayer(row),a,b,r,t])
     }
   }
  }
  for(const [u,v] of p){
   b[0]=Math.min(b[0],u);b[1]=Math.min(b[1],v);b[2]=Math.max(b[2],u);b[3]=Math.max(b[3],v)
   b[4]=Math.max(b[4],Math.ceil(h(u,v)+meters(row)+5))
  }
  if(part.lotte===row||join&&!join.primary)continue
  if(row[7]){
   const {angle,y,base}=row[7],c=Math.cos(angle),s=Math.sin(angle)
   const a=p.map(([x,z])=>x*c+z*s),b=p.map(([x,z])=>z*c-x*s)
   const u=(Math.max(...a)+Math.min(...a))/2,v=(Math.max(...b)+Math.min(...b))/2
   const shape=[Math.max(...a)-Math.min(...a),Math.max(...b)-Math.min(...b),angle,y,base]
   if(daelimNumbers[row[7].id]===104)shape.push(daelimBlocks(p,row[7]))
   boxes.set('apt'+id,[u*c-v*s,u*s+v*c,meters(row),'homes',parts.indexOf(part),id,shape])
   continue
  }
  const k=Math.floor(x/65)+','+Math.floor(z/65)
  if(!boxes.has(k)||boxes.get(k)[2]<meters(row))boxes.set(k,[Math.round(x),Math.round(z),Math.round(meters(row)),buildingLayer(row),parts.indexOf(part),id])
 }
 for(const p of d.trees)if(q.id!=="x9z2"||outsidePlaza(p))owner(...p).trees.push(p)
 for(const p of d.campusPlanting||[])(owner(...p).campusPlanting??=[]).push(p)
 for(const p of d.campusTrees||[])(owner(...p).campusTrees??=[]).push(p)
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
  for(let j=clamp(b-pad);j<=clamp(e+pad);j++)for(let i=clamp(a-pad);i<=clamp(c+pad);i++)(parts[i+j*4][key]??=[]).push(row)
 }
 for(const row of d.crossings||[])if(row[6])distribute(row,'crossings',[row.slice(0,2)],row[4]/2+4)
 for(const key of ['poles','rails'])for(const row of d[key]||[])(owner(row[0],row[1])[key]??=[]).push(row)
 for(const [i,r] of d.roads.entries()){
  const station=d.flow.roadSensors?.[r[2]]??d.flow.fallback??sensor(r[2])
  const road=[...r.slice(0,5),station]
  if(d.campusPaths?.has(r))road.push(true)
  if(d.roadInfo?.[i])road[7]=d.roadInfo[i]
  if(d.roadLevels?.[i]!=null)road[8]=d.roadLevels[i]
  if(d.joined?.includes(i))road[9]=true
  distribute(road,'roads',r[0],r[1]/2+3)
 }
 for(const key of ['tunnels','passages','through'])for(const r of d[key]||[]){
  if(key==='through')r[5]=d.flow.roadSensors?.[r[2]]??d.flow.fallback??sensor(r[2])
  distribute(r,key,r[0],key==='through'?Math.max(r[1],r[9][2])/2+3:r[1]/2)
 }
 for(const part of parts)for(const [,,,,,station] of [...part.roads,...part.through||[]]){
  if(!part.rates[station])part.rates[station]=d.flow.stations[station]?.rate
 }
 if(q.id==='x4z0')for(const p of parts)p.namsan=true
 const areas=q.id==='c'?mangwonAreas(d):d.areas
 for(const r of d.siteCover||[])distribute(r,'siteCover',r[1])
 for(const r of d.schoolFields||[])distribute(r,'schoolFields',r[0])
 for(const r of d.campusCover||[])distribute(r,'campusCover',r[0])
 for(const r of areas)distribute(r,'areas',r[0])
 for(const [,p] of d.walks)distribute(p,'walks',p)
 // Default 34 × 31 m overview blocks would swallow the neighbouring
 // house and garden. Retain compact, oriented proxies on these two lots.
 if(q.id==='c')for(const b of boxes.values()){
  const fit=b[5]===3049?[128,611,16,8,-15]:b[5]===1628?[53,530,6,4,42]:null
  if(!fit)continue
  const [x,z,w,d,degrees]=fit,y=h(x,z)
  b[0]=x;b[1]=z;b[6]=[w,d,degrees*Math.PI/180,y,y-3]
 }
 return {parts,blocks:[...boxes.values()]}
}
export function bake(q,d,onBlocks){
 // Carry the surveyed ground outlines even when a custom mesh replaces
 // a row in the rendering chunks. Walking loads only tiles along its route.
 const footprints=d.buildings.map(row=>row[0])
 // The former roadside building is open parking. The two smaller rows
 // already lie inside the hall. Preserve the collision array's row indices.
 if(q.id===gallery.tile)footprints[gallery.rows[q.id][0]]=gallery.walk
 // The hotel is gone. Keep walkers outside the construction hoarding.
 if(meridien.walk[q.id])footprints[meridien.rows[q.id][0]]=meridien.walk[q.id]
 write(q.id+'-walk',q.id==='se'?footprints.filter((_,i)=>!danginOpen.has(i)).concat(dangin.walk):footprints)
 const {parts,blocks}=chunks(q,d)
 onBlocks?.(blocks)
 function write(id,data){
  const file=gzipSync(JSON.stringify(data),{level:3})
  fs.writeFileSync('dist/metro-data/'+id+'.bin',file)
  return file.length
 }
 const middle=middlePacks(parts,d.buildings,blocks,q).map((pack,i)=>write(q.id+'-m'+i,pack))
 return {id:q.id,middle,size:write(q.id,blocks),places:parts.flatMap(p=>p.guide.filter(g=>g[0]==='주요 명소').map(([,name,x,z])=>[name,x,z])),cells:parts.map((p,i)=>[...p.bounds,write(q.id+'-'+i,p)])}
}

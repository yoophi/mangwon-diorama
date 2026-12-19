import {refreshRoads} from './road-overlay.js'
import {gradeRoads,roadSegments} from './road-grade.js'
import {buildingSeams} from './building-seams.js'
import schoolSites from './school-sites.json' with {type:'json'}
import dangin from './dangin-ground.json' with {type:'json'}
import parishes from './parish-planting.json' with {type:'json'}
import signs from './store-signs.json' with {type:'json'}
import {applySchools,applySchoolGround} from './school-models.js'
import {gradeMangwonjeong,plantMangwonjeong} from './mangwonjeong.js'
import {borderTrees,iparkTrees} from '../src/neighbourhood-ground.js'
import {campuses} from '../src/campuses.js'
import greenery from './campus-green.json' with {type:'json'}
import {apartments} from './apartments.js'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {inside,mangwonAreas} from '../src/geography.js'
import {meters} from '../src/heights.js'
import {riverSites} from '../src/han-crossings.js'
import {prepareParks} from './park-pads.js'
import {gangnamLandmarks,sites} from '../src/landmark-sites.js'
import {storePanel} from '../src/store-signs.js'
import {regions,gangnam} from '../src/regions.js'
import {left,north,width,depth,clamp} from '../src/metro-grid.js'
import {prepareIlgam} from '../src/ilgam.js'

// Work on one continuous 15.625 m grid. Neighbouring tiles share their last
// sample, so neither the neighbourhood nor the blend stops at a tile seam.
const step=2000/128,cols=width/step+1,rows=depth/step+1
const index=(x,z)=>(z-north)/step*cols+(x-left)/step
const field=()=>new Float32Array(cols*rows)
const filename=q=>(q.id==='c'?'map':'tiles/'+q.id)+'.json'
const source=q=>refreshRoads(q,JSON.parse(readFileSync('public/'+filename(q))))

function raster(q,polygon,target,value,offset){
 const xs=polygon.map(p=>p[0]),zs=polygon.map(p=>p[1])
 const x0=Math.ceil(Math.min(...xs)/step),x1=Math.floor(Math.max(...xs)/step)
 const z0=Math.ceil(Math.min(...zs)/step),z1=Math.floor(Math.max(...zs)/step)
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
  const x=i*step,z=j*step,k=offset(q.x+x,q.z+z)
  if(target[k]<value&&inside([x,z],polygon))target[k]=value
 }
}

// Separable square windows. Clip the footprint only at the outer city border.
function filter(data,radius,op='mean'){
 function pass(input,n,stride){
  const result=field()
  for(let i=0;i<input.length;i++){
   const u=stride===1?i%n:Math.floor(i/stride)
   const lo=Math.max(-radius,-u),hi=Math.min(radius,n-u-1)
   let v=0
   if(op==='mean'){
    for(let j=lo;j<=hi;j++)v+=input[i+j*stride]
    v/=hi-lo+1
   }else{
    v=input[i]
    if(op==='max')for(let j=lo;j<=hi;j++)v=Math.max(v,input[i+j*stride])
    else for(let j=lo;j<=hi;j++)v=Math.min(v,input[i+j*stride])
   }
   result[i]=v
  }
  return result
 }
 return pass(pass(data,cols,1),rows,cols)
}

function corrected(raw,buildings,wood,water){
 // A morphological opening estimates the ground under narrow positive
 // returns. Smooth first so that an isolated low sample cannot set the base.
 const base=filter(filter(filter(filter(raw,2),8,'min'),8,'max'),3)
 const trees=filter(wood,5),shore=filter(water,5)
 const density=filter(buildings.map(v=>v>0?1:0),5),tall=filter(buildings,5,'max')
 const seeds=field()
 for(let i=0;i<raw.length;i++){
  const excess=raw[i]-base[i]
  if(excess<14||base[i]>=100||trees[i]>=.10)continue
  const built=tall[i]>=40||density[i]>=.16
  const bank=shore[i]>.04&&base[i]<25&&excess>=16
  // A set-back floodplain park can have no buildings or mapped water
  // in this window. Require a sharp one-cell step as additional evidence.
  const sharp=base[i]<25&&excess>=20&&raw[i]-Math.min(raw[i-cols],raw[i+cols],
   i%cols?raw[i-1]:raw[i],i%cols<cols-1?raw[i+1]:raw[i])>15
  if(built||bank||sharp)seeds[i]=1
 }
 // Reconstruct the immediate neighbourhood of each spike, feather the
 // perimeter and fade out on wooded slopes and higher ground.
 const weight=filter(filter(seeds,6,'max'),4)
 return raw.map((y,i)=>{
  if(!weight[i])return y
  const t=weight[i]*clamp((.45-trees[i])/.35,0,1)*clamp((115-base[i])/25,0,1)
  const delta=base[i]-y
  return Math.round((y+t*Math.min(water[i]?0:12,delta))*10)/10
 })
}

// The bridge models already define a deck profile in world metres. A grid
// cell touching that deck must stay underneath it, even at oblique crossings.
// Compare each cap to the original surface so overlapping samples never
// compound the falloff. Keep the river bed and the model itself unchanged.
function clearDecks(ground){
 const before=ground.slice()
 for(const {line,deckWidth,altitude} of riverSites){
  const radius=deckWidth/2+step*Math.SQRT2,fade=2*step
  const count=Math.ceil(line.length/(step/2))
  for(let n=0;n<=count;n++){
   const t=line.length*n/count,[x,z]=line.at(t),cap=altitude(t)-.6
   const u=(x-left)/step,v=(z-north)/step,r=(radius+fade)/step
   for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(v+r,rows-1);j++){
    for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(u+r,cols-1);i++){
     const k=j*cols+i
     if(ground[k]<=cap)continue
     const mix=clamp((Math.hypot(u-i,v-j)*step-radius)/fade,0,1)
     ground[k]=Math.min(ground[k],cap+(before[k]-cap)*mix)
    }
   }
  }
 }
}

function sample(grid,x,z){
 const u=(x-left)/step,v=(z-north)/step,i=Math.floor(u),j=Math.floor(v)
 const row=k=>grid[k*cols+i]*(1-u+i)+grid[k*cols+i+1]*(u-i)
 return row(j)*(1-v+j)+row(j+1)*(v-j)
}

// Keep the entrance on the corrected pavement without moving the entire hall.
// In particular the approach can cross the Nowon tile boundary.
function entranceGrade(s,ground){
 const [[x,z],[u,v]]=s.door,len=Math.hypot(u-x,v-z)
 const a=s.angle*Math.PI/180,c=Math.cos(a),d=Math.sin(a)
 return Math.max(...[2,4,6].map(offset=>{
  const i=(x+u)/2-offset*(v-z)/len,j=(z+v)/2+offset*(u-x)/len
  return sample(ground,s.x+i*c-j*d,s.z+i*d+j*c)
 }))
}

function collectSurface(q,d,{water,wood,buildings,roads,shops,offset}){
 roads.push(roadSegments(q,d.roads,d.roadLevels))
 for(const b of d.buildings)raster(q,b[0],buildings,meters(b),offset)
 for(const [p,k] of q.id==='c'?mangwonAreas(d):d.areas){
  if(k==='wood'||k==='forest')raster(q,p,wood,1,offset)
  if(k==='water')raster(q,p,water,1,offset)
 }
 for(const [id,edge,bay,brand,floor] of signs[q.id]||[]){
  const b=d.buildings[id],p=b[0]
  // Same wall base and roof allowance as cityModel.
  const {cx,cz,y,height}=storePanel(p,[edge,bay,brand,floor],0,meters(b)+.03,b[1]||2)
  shops.push({point:[q.x+cx,q.z+cz],ring:p.map(([x,z])=>[x+q.x,z+q.z]),bottom:y-height/2-.35})
 }
}

// Existing sloped forecourts and construction pads have fixed entrance levels.
// Storefront clearances depend on the difference between the building's mean
// footing and the pavement at the sign. Restore only cells that would bury it.
function gradeSurface(ground,grid,models){
 const {left,north,cols,roads,shops}=grid
 const rows=ground.length/cols
 const before=ground.slice()
 gradeRoads(ground,roads,grid)
 for(const s of models){
  if(s.grade==null&&s.rise==null&&s.slope==null)continue
  const u=(s.x-left)/step,v=(s.z-north)/step,r=s.width/(2*step)+3
  for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(v+r,rows-1);j++)
   for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(u+r,cols-1);i++){
    const k=j*cols+i,keep=clamp((r-Math.hypot(i-u,j-v))/2,0,1)
    ground[k]+=keep*(before[k]-ground[k])
   }
 }
 function cell([x,z],restore=false){
  const u=clamp((x-left)/step,0,cols-1),v=clamp((z-north)/step,0,rows-1)
  const i=Math.min(cols-2,Math.floor(u)),j=Math.min(rows-2,Math.floor(v)),k=j*cols+i
  if(restore)for(const n of [k,k+1,k+cols,k+cols+1])ground[n]=before[n]
  const h=n=>Math.round(ground[n]*10)/10
  const row=n=>h(n)*(1-u+i)+h(n+1)*(u-i)
  return row(k)*(1-v+j)+row(k+cols)*(v-j)
 }
 // Adjacent shops may share samples. Each pass can only restore more cells.
 let changed
 do{
  changed=false
  for(const shop of shops){
   if(shop.fixed)continue
   const {point,ring,bottom}=shop
   const mean=ring.reduce((sum,p)=>sum+cell(p),0)/ring.length
   if(bottom+mean-cell(point)>1.65)continue
   for(const p of [...ring,point])cell(p,true)
   shop.fixed=changed=true
  }
 }while(changed)
}

function prepareTerrain(){
 const seams=buildingSeams()
 const raw=field(),buildings=field(),wood=field(),water=field()
 const grid={left,north,cols,step,buildings,wood,water,roads:[],shops:[],offset:index}
 for(const q of regions){
  const d=source(q)
  collectSurface(q,d,grid)
  apartments(q.id,d)
  const skip=new Set(Object.keys(d.apartments||{}).map(Number))
  for(const s of sites)for(const i of s.rows[q.id]||[])skip.add(i)
  for(const c of campuses)for(const [i] of c.rows[q.id]||[])skip.add(i)
  for(const {i} of schoolSites[q.id]?.rows||[])skip.add(i)
  seams.collect(q,d.buildings,skip)
  d.terrain.forEach((row,j)=>raw.set(row,index(q.x-1000,q.z-1000+j*step)))
 }
 const ground=corrected(raw,buildings,wood,water)
 gradeSurface(ground,grid,sites)
 clearDecks(ground)
 // Roof returns in the baseball field and first pool. Clip peaks only,
 // fading into the shared elevation grid across the x=15000 boundary.
 for(const [x,z,r,y] of [[14877,4776,103,23.15],[15249,4523,70,24.75]]){
  for(let u=-9;u<=9;u++)for(let v=-9;v<=9;v++){
   const a=(Math.round(x/step)+u)*step,b=(Math.round(z/step)+v)*step
   const k=index(a,b),fade=clamp((Math.hypot(a-x,b-z)-r)/step,0,1)
   if(ground[k]>y)ground[k]=y+(ground[k]-y)*fade
  }
 }
 gradeMangwonjeong(ground,index,step)
 // Models shared by two tiles must move as a single unit. Preserve custom
 // water levels, bridge decks and separately graded historic precincts.
 const joins=seams.resolve((x,z)=>sample(ground,x,z))
 const anchors={}
 for(const s of sites){
  if(s.hospital||s.large||s.localSite||s.yeoksam||s.commercial||s.park||s.structure||s.waterfront||s.royal||s.district)continue
  const y=sample(ground,s.x,s.z),before=sample(raw,s.x,s.z)
  if(s.hall)anchors[s.id+':entry']=+entranceGrade(s,ground).toFixed(2)
  if(Math.abs(y-before)>.1&&(s.yeouido||s.ground>y))anchors[s.id]=+y.toFixed(2)
 }
 return (q,d)=>{
  if(joins.has(q.id))d.joins=joins.get(q.id)
  d.terrain.forEach((row,j)=>{
   const k=index(q.x-1000,q.z-1000+j*step)
   for(let i=0;i<row.length;i++)row[i]=Math.round(ground[k+i]*10)/10
  })
  if(q.id==='x8z1')prepareIlgam(d)
  applySchoolGround(q,d)
  const parish=parishes[q.id]
  if(parish){
   const {cover,trees,clear}=parish
   d.siteCover=cover
   if(clear.length)d.trees=d.trees.filter(p=>p.length>2||!clear.some(([ring,...holes])=>
    inside(p,ring)&&!holes.some(h=>inside(p,h))))
   d.trees.push(...trees)
  }
  if(q.id==='se'){
   d.siteCover=[...(d.siteCover||[]),...dangin.cover]
   d.trees.push(...dangin.trees)
  }
  prepareParks(q,d)
  if(q.id==='c'){
   plantMangwonjeong(d,inside)
   d.trees.push(...borderTrees,...iparkTrees)
  }
  if(greenery[q.id]){
   const {cover,trees}=greenery[q.id]
   // Bake the removal of synthetic woodland once for both maps.
   const active=campuses.filter(c=>c.right>=q.x-1000&&c.left<=q.x+1000&&c.south>=q.z-1000&&c.north<=q.z+1000)
   d.trees=d.trees.filter(([x,z])=>{
    const point=[x+q.x,z+q.z]
    return !active.some(c=>c.polygons.some(([p,...holes])=>inside(point,p)&&!holes.some(r=>inside(point,r))))
   })
   d.campusCover=cover
   d.campusPlanting=trees
  }
  for(const s of sites)if((s.hall||anchors[s.id]!=null)&&(s.tile===q.id||s.rows[q.id])){
   d.anchors??={}
   if(anchors[s.id]!=null)d.anchors[s.id]=anchors[s.id]
   if(s.hall)d.anchors[s.id+':entry']=anchors[s.id+':entry']
  }
 }
}

function applyStores(tile,d){
 if(!signs[tile])return
 d.storeSigns={}
 for(const [id,edge,bay,brand,floor,,,...lines] of signs[tile]){
  const panels=d.storeSigns[id]??=[]
  panels.push([edge,bay,brand,floor,...lines])
 }
}

mkdirSync('dist/tiles',{recursive:true})
const applyTerrain=prepareTerrain()
for(const q of regions){
 const d=source(q)
 applyTerrain(q,d)
 apartments(q.id,d)
 applySchools(q,d)
 applyStores(q.id,d)
 writeFileSync('dist/'+filename(q),JSON.stringify(d))
}

const solo=source(gangnam)
// The standalone Gangnam cutout has its own grid origin.
const surface=Float32Array.from(solo.terrain.flat())
const masks=()=>new Float32Array(surface.length)
const grid={left:-1000,north:-1000,cols:129,step,buildings:masks(),wood:masks(),water:masks(),
 roads:[],shops:[],offset:(x,z)=>(z+1000)/step*129+(x+1000)/step}
collectSurface(gangnam,solo,grid)
gradeSurface(surface,grid,gangnamLandmarks)
solo.terrain.forEach((row,j)=>{
 for(let i=0;i<row.length;i++)row[i]=Math.round(surface[j*129+i]*10)/10
})
apartments('gangnam',solo)
applyStores('gangnam',solo)
writeFileSync('dist/tiles/gangnam.json',JSON.stringify(solo))

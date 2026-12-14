// Input is the normalised register, not an API dependency of the viewer.
import {readFileSync,writeFileSync} from 'node:fs'
import {meters} from '../src/heights.js'
import {regions} from '../src/regions.js'
import {at} from '../src/metro-grid.js'
import {localPosition,inside,elevation,mangwonAreas} from '../src/geography.js'
import {profile} from '../src/protected-species.js'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const round=x=>Math.round(x*10)/10
const radius=75
const sites=read(process.argv[2]).map(tree=>{
 const [x,z]=localPosition(...(tree.anchor||[tree.lat,tree.lng]))
 return {tree,x,z,features:[],grove:[],width:profile(tree).width}
})
const terrain=new Map()
// Collect geometry across region boundaries, reading each relevant tile only once.
for(const q of regions){
 const nearby=sites.filter(s=>Math.max(Math.abs(s.x-q.x),Math.abs(s.z-q.z))<=1000+radius+40)
 if(!nearby.length)continue
 const d=read(q.id==='c'?'public/map.json':'public/tiles/'+q.id+'.json')
 terrain.set(q.id,d.terrain)
 const street=q.id==='c'?read('public/trees.json'):d.street
 for(const stand of [d.trees,street])for(const [x,z] of stand){
  for(const s of nearby)if(Math.max(Math.abs(x+q.x-s.x),Math.abs(z+q.z-s.z))<radius+20)s.grove.push([x+q.x,z+q.z])
 }
 function add(line,kind,buffer=0,height=0){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(const [x,z] of line){
   x0=Math.min(x0,x+q.x);x1=Math.max(x1,x+q.x)
   z0=Math.min(z0,z+q.z);z1=Math.max(z1,z+q.z)
  }
  let points
  for(const s of nearby){
   if(Math.max(x0-s.x,s.x-x1,z0-s.z,s.z-z1)>radius+buffer+20)continue
   points??=line.map(([x,z])=>[x+q.x,z+q.z])
   s.features.push({points,kind,buffer,height,x0,x1,z0,z1})
  }
 }
 for(const row of d.buildings)add(row[0],'house',0,meters(row))
 for(const [p,w] of d.roads)add(p,'road',w/2+.5)
 for(const [p,k] of q.id==='c'?mangwonAreas(d):d.areas){
  if(['water','swimming_pool','pitch'].includes(k))add(p,'exclude')
  if(['park','garden','wood','forest','grass','scrub'].includes(k))add(p,'green')
 }
}
function distance(x,z,{points,kind}){
 if(kind!=='road'&&inside([x,z],points))return 0
 let distance=Infinity
 for(let i=kind==='road'?1:0,j=i?0:points.length-1;i<points.length;j=i++){
  const [a,b]=points[j],[c,d]=points[i],u=c-a,v=d-b
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  distance=Math.min(distance,(a+t*u-x)**2+(b+t*v-z)**2)
 }
 return Math.sqrt(distance)
}
const placed=[]
function score(s,x,z){
 const gap=Math.max(1.6,s.tree.girth/(2*Math.PI)+.65)
 let penalty=0,green=false
 for(const p of placed)if(Math.hypot(x-p.x,z-p.z)<Math.max(6,(s.width+profile(p).width)*.36))return Infinity
 for(const f of s.features){
  if(Math.max(f.x0-x,x-f.x1,f.z0-z,z-f.z1)>f.buffer+Math.max(gap,s.width/2))continue
  if(f.kind==='green'){green||=inside([x,z],f.points);continue}
  const d=distance(x,z,f)
  if(d<gap+f.buffer)return Infinity
  if(f.kind==='house')penalty=Math.max(penalty,s.width*.45-d)
 }
 return penalty*.75+(green?0:1.8)
}
for(const s of sites){
 const shared=sites.some(p=>p!==s&&p.x===s.x&&p.z===s.z)
 let best=Infinity,spot
 for(let r=0;r<=radius&&r<=best;r++){
  const n=Math.max(1,Math.ceil(2*Math.PI*r))
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n+r*2.4,x=round(s.x+r*Math.cos(a)),z=round(s.z+r*Math.sin(a))
   const value=score(s,x,z)+r
   if(value>=best)continue
   best=r===0?0:value // Keep a valid register position even if the crown overhangs.
   const q=at(x,z)
   if(Math.max(Math.abs(x-q.x),Math.abs(z-q.z))>=1000.1)throw Error('Out of bounds '+s.tree.code)
   spot={x,z,y:round(elevation(terrain.get(q.id),x-q.x,z-q.z)),move:r}
  }
 }
 if(!spot)throw Error('No clear ground for '+s.tree.code)
 placed.push({...s.tree,...(shared?{shared:true}:{}),...spot})
}
// Look from an open side on selection. Sample an inclined sightline toward the trunk.
for(const [i,t] of placed.entries()){
 const houses=sites[i].features.filter(f=>f.kind==='house')
 const grove=sites[i].grove.filter(([x,z])=>{
  const d=Math.hypot(x-t.x,z-t.z)
  return d<19&&d>=Math.min(8,Math.max(3,sites[i].width*.35))
 })
 const neighbors=placed.filter(p=>p!==t&&Math.hypot(t.x-p.x,t.z-p.z)<50)
 let best=-Infinity
 for(let j=0;j<16;j++){
  const angle=j*Math.PI/8-.4
  let clear=0
  for(let r=2;r<65;r+=2){
   const x=t.x+r*Math.sin(angle),z=t.z+r*Math.cos(angle)
   if(houses.some(f=>f.height>r*.75&&x>f.x0-2&&x<f.x1+2&&z>f.z0-2&&z<f.z1+2&&distance(x,z,f)<2))break
   if(r<14&&grove.some(([u,v])=>Math.hypot(x-u,z-v)<4))break
   if(neighbors.some(p=>p.height>r*.75&&Math.hypot(x-p.x,z-p.z)<profile(p).width*.5))break
   clear=r
  }
  if(clear>best){best=clear;t.angle=+angle.toFixed(3)}
 }
}
writeFileSync('src/protected-data.json','[\n'+placed.map(t=>JSON.stringify(t)).join(',\n')+'\n]\n')
console.log(placed.length,'trees,',placed.filter(t=>t.move).length,'displaced, max',Math.max(...placed.map(t=>t.move)),'m')

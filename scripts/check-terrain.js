// Run after npm run build. Accumulate shared samples only once across all tiles.
import {readFileSync} from 'node:fs'
import {regions} from '../src/regions.js'
import {width,depth,left,north} from '../src/metro-grid.js'

const step=2000/128,w=width/step+1,h=depth/step+1
const original=new Float32Array(w*h).fill(NaN),built=original.slice()
const roads=new Uint8Array(w*h)
let overlap=0
for(const q of regions){
 const file=(q.id==='c'?'map':'tiles/'+q.id)+'.json'
 const a=JSON.parse(readFileSync('public/'+file)),b=JSON.parse(readFileSync('dist/'+file))
 const index=(x,z)=>Math.round((q.z+z-north)/step)*w+Math.round((q.x+x-left)/step)
 for(let j=0;j<129;j++)for(let i=0;i<129;i++){
  const k=index(i*step-1000,j*step-1000)
  const y=Math.fround(a.terrain[j][i]),v=Math.fround(b.terrain[j][i])
  if(!Number.isNaN(original[k])){
   overlap++
   if(y!==original[k]||v!==built[k])throw Error('경계 불일치 '+q.id+' '+i+','+j)
  }
  original[k]=y
  built[k]=v
 }
 // Mark the nearest grid points to lines at least 4 m wide. The slope
 // proxy below can include banks and slopes beside the road itself.
 for(const [path,metres] of a.roads){
  if(metres<4)continue
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/(step/2))
   for(let j=0;j<=n;j++)roads[index(x+(u-x)*j/n,z+(v-z)*j/n)]=1
  }
 }
}
function inspect(grid){
 const above={10:0,15:0,20:0,30:0}
 let peak=0,rise=0
 for(let i=0;i<grid.length;i++){
  if(!Number.isFinite(grid[i]))throw Error('표고 누락 '+i)
  const x=left+i%w*step,z=north+Math.floor(i/w)*step
  const east=i%w===w-1?i:i+1,south=i+w>=grid.length?i:i+w
  const dy=+Math.max(Math.abs(grid[i]-grid[east]),Math.abs(grid[i]-grid[south])).toFixed(2)
  if(roads[i])for(const threshold in above)if(dy>threshold)above[threshold]++
  if(x>=1500&&x<=1950&&z>=3300&&z<=3700){
   peak=Math.max(peak,grid[i])
   rise=Math.max(rise,dy)
  }
 }
 return {above,yeouido:{peak:+peak.toFixed(1),rise}}
}
const areas=JSON.parse(readFileSync('dist/metro-data/index.json'))
console.log(JSON.stringify({tiles:regions.length,overlap,roadSamples:roads.reduce((a,b)=>a+b),
 anchors:Object.keys(Object.assign({},...areas.map(q=>q.anchors))).length,
 before:inspect(original),after:inspect(built)},null,2))

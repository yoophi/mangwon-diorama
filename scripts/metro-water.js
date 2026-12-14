import {width,depth,left,north} from '../src/metro-grid.js'
import {cell,samples,step,pitch,across} from '../src/metro-water.js'

// Rasterise together before looking for banks. A lake split by a 2 km tile
// edge must have the same type and distance on both sides of that edge.
export function overviewWater(){
 const w=width/step,h=depth/step,wet=new Uint8Array(w*h)
 function add(q,areas){
  for(const [ring,kind] of areas){
   if(kind!=='water'||ring.length<3)continue
   const x0=(q.x-left)/step,z0=(q.z-north)/step
   const p=ring.map(([x,z])=>[x0+x/step,z0+z/step])
   // Three scans per row and at least one sample across narrow reaches
   // keep streams thinner than one texel connected in either direction.
   const zs=p.map(v=>v[1]),end=Math.min(h,Math.max(...zs))
   for(let n=Math.max(0,Math.ceil(Math.min(...zs)*3-.5));n+.5<end*3;n++){
    const z=(n+.5)/3,y=Math.floor(z)
    const cuts=[]
    for(let i=0,j=p.length-1;i<p.length;j=i++){
     const [a,b]=p[j],[u,v]=p[i]
     if((b>z)!==(v>z))cuts.push(a+(u-a)*(z-b)/(v-b))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i+=2){
     const a=Math.max(0,cuts[i-1]),b=Math.min(w,cuts[i])
     if(b<=a)continue
     const l=Math.ceil(a-.5),r=Math.ceil(b-.5)
     if(l===r)wet[y*w+Math.floor((a+b)/2)]=1
     else wet.fill(1,y*w+l,y*w+r)
    }
   }
  }
 }
 function finish(){
  const kind=classify(wet,w)
  const field=shoreDistance(wet,kind,w)
  return pack(field,w)
 }
 return {add,finish}
}

// A cartographic distinction, not a gazetteer. Connected waterways and long
// channels use river blue, compact isolated water bodies use lake turquoise.
function classify(wet,w){
 const kind=new Uint8Array(wet.length),queue=[]
 for(let start=0;start<wet.length;start++){
  if(!wet[start]||kind[start])continue
  let min=w,max=0,last=start
  queue.length=0
  function visit(i){
   if(!wet[i]||kind[i])return
   kind[i]=1
   queue.push(i)
  }
  visit(start)
  for(let j=0;j<queue.length;j++){
   const i=queue[j],x=i%w
   min=Math.min(min,x);max=Math.max(max,x);last=Math.max(last,i)
   if(x){visit(i-1);visit(i-w-1);visit(i+w-1)}
   if(x<w-1){visit(i+1);visit(i-w+1);visit(i+w+1)}
   visit(i-w);visit(i+w)
  }
  const length=Math.max(max-min+1,Math.floor(last/w)-Math.floor(start/w)+1)
  const channel=length*step>=1500||(length*step>=500&&queue.length*step/length<60)
  if(!channel)for(const i of queue)kind[i]=2
 }
 return kind
}

// Six units per sample. Outside pixels inherit the nearest water type so
// bilinear filtering can antialias and widen a narrow channel at city scale.
function shoreDistance(wet,kind,w){
 const dist=new Uint8Array(wet.length).fill(66)
 for(const dir of [1,-1]){
  const stride=dir*w
  function check(i,j,cost){
   if(wet[j]===undefined)return
   const d=wet[i]===wet[j]?dist[j]+cost:cost
   if(d>=dist[i])return
   dist[i]=d
   if(!wet[i])kind[i]=kind[j]
  }
  for(let i=dir===1?0:wet.length-1;i>=0&&i<wet.length;i+=dir){
   check(i,i-stride,6)
   const x=i%w
   if(x)check(i,i-stride-1,8)
   if(x<w-1)check(i,i-stride+1,8)
   if(dir===1?x>0:x<w-1)check(i,i-dir,6)
  }
 }
 // 128 is dry. The sign selects a palette and magnitude 64 is the shoreline.
 for(let i=0;i<dist.length;i++){
  const d=dist[i]-3
  const magnitude=wet[i]?64+d:64-d
  dist[i]=magnitude<=1?128:128+(kind[i]===2?-magnitude:magnitude)
 }
 return dist
}

// Only upload 250 m squares near water. One extra texel on every side
// provides the neighbouring sample even at a texture atlas seam.
function pack(field,w){
 const lookup=new Uint8Array(width/cell*depth/cell*2),blocks=[]
 for(let y=0;y<depth/cell;y++)for(let x=0;x<width/cell;x++){
  const start=y*samples*w+x*samples
  let needed=false
  for(let j=0;j<samples&&!needed;j++){
   const i=start+j*w
   for(let u=i;u<i+samples;u++)if(field[u]!==128){needed=true;break}
  }
  if(!needed)continue
  const slot=blocks.length,index=2*(y*width/cell+x)
  lookup[index]=slot%across+1
  lookup[index+1]=Math.floor(slot/across)+1
  blocks.push(start)
 }
 const stride=across*pitch
 const data=new Uint8Array(lookup.length+stride*Math.ceil(blocks.length/across)*pitch)
 data.set(lookup)
 blocks.forEach((start,n)=>{
  const base=lookup.length+pitch*(n%across+Math.floor(n/across)*stride)
  for(let j=0;j<pitch;j++){
   const i=Math.max(0,Math.min(field.length-w,start-start%w+(j-1)*w))
   for(let k=0;k<pitch;k++)data[base+j*stride+k]=field[i+Math.max(0,Math.min(w-1,start%w+k-1))]
  }
 })
 return data
}

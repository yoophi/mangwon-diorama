import {west,north,step,cols,rows} from '../src/han-grid.js'

// Approximate bends digitised from the water cross sections. Keep the side
// channels around Yeouido and the islands, excluding disconnected lakes.
const course=[
 [-13000,-8200],[-11000,-7200],[-10000,-6700],[-8000,-4470],[-6000,-3200],
 [-3000,-1030],[-1000,440],[500,1640],[1500,1800],[2700,2210],[4500,3890],
 [5500,4620],[6500,5010],[7200,4960],[8300,4400],[9200,3500],[10600,1860],
 [11200,1750],[12100,2250],[13000,2500],[14400,3420],[15500,3680],[16400,3530],
 [17500,2570],[19400,-950],[20400,-1690],[21500,-1790],[22500,-2340],[25000,-3790]
]
function axis(x){
 let i=1
 while(i<course.length-1&&x>course[i][0])i++
 const [a,b]=course[i-1],[c,d]=course[i]
 return b+(x-a)*(d-b)/(c-a)
}
export function riverField(){
 const wet=new Uint8Array(cols*rows),distance=new Float32Array(wet.length)
 const column=x=>Math.ceil((x-west)/step-.5)
 const row=z=>Math.ceil((z-north)/step-.5)
 // Rasterise before computing distance so clipped tile edges never become banks.
 function add(q,areas){
  if(q.z+1000<north||q.z-1000>=north+step*rows)return
  for(const [p,k] of areas){
   if(k!=='water')continue
   for(let j=Math.max(0,row(q.z-1000));j<Math.min(rows,row(q.z+1000));j++){
    const z=north+(j+.5)*step-q.z,cuts=[]
    for(let i=0,l=p.length-1;i<p.length;l=i++){
     const [a,b]=p[l],[u,v]=p[i]
     if((b>z)!==(v>z))cuts.push(column(q.x+a+(u-a)*(z-b)/(v-b)))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i+=2)wet.fill(1,j*cols+Math.max(0,cuts[i-1]),j*cols+Math.min(cols,cuts[i]))
   }
  }
 }
 function finish(){
  const queue=new Int32Array(wet.length)
  let end=0
  function visit(i){
   if(wet[i]!==1)return
   wet[i]=2;queue[end++]=i
  }
  visit(row(640)*cols+column(-655))
  for(let n=0;n<end;n++){
   const i=queue[n]
   if(i%cols)visit(i-1)
   if(i%cols!==cols-1)visit(i+1)
   visit(i-cols);visit(i+cols)
  }
  for(let n=0;n<end;n++)distance[queue[n]]=510
  // Two chamfer passes, with no fictitious shoreline at the map boundary.
  for(const s of [1,-1]){
   for(let i=s===1?0:wet.length-1;distance[i]!==undefined;i+=s){
    if(!distance[i])continue
    const prev=i-s*cols
    let d=Math.min(distance[i],(distance[prev]??510)+step)
    for(const dx of [-1,1]){
     if(i%cols+dx<0||i%cols+dx>=cols)continue
     d=Math.min(d,(distance[prev+dx]??510)+step*Math.SQRT2)
     if(dx===-s)d=Math.min(d,distance[i+dx]+step)
    }
    distance[i]=d
   }
  }
  const pixels=new Uint8Array(wet.length*2)
  for(let u=0;u<cols;u++){
   const x=west+(u+.5)*step,z=axis(x)
   const slope=(axis(x+420)-axis(x-420))/840
   for(let v=0;v<rows;v++){
    const i=v*cols+u
    if(!distance[i])continue
    const offset=Math.abs(north+(v+.5)*step-z)
    const weight=Math.min(1,Math.max(0,(1550-offset)/400))
    if(!weight)continue
    // Bend towards the local bank tangent near islands.
    const dx=(distance[i+4]||0)-(distance[i-4]||0)
    const dz=(distance[i+4*cols]||0)-(distance[i-4*cols]||0)
    let angle=Math.atan(slope)
    const adjust=Math.atan2(-dx,dz)-angle
    angle+=.26*Math.sin(2*adjust)*Math.max(0,1-distance[i]/230)
    pixels[i*2]=Math.round((distance[i]-step/2)*.5*weight)
    pixels[i*2+1]=Math.round(128+angle*80)
   }
  }
  return pixels
 }
 return {add,finish}
}

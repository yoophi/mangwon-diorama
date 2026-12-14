// Orthographic top scan of the actual indexed meshes. Report visible samples
// at which two finishes compete for the same depth. Run with node, no GPU.
import {Box3,Color} from 'three'
import {sites} from '../src/landmark-sites.js'
import {makeLandmark} from '../src/landmarks.js'

function scan(group){
 group.updateMatrixWorld()
 const {min,max}=new Box3().setFromObject(group)
 const step=Math.max(.24,(max.x-min.x)/640,(max.z-min.z)/640)
 const width=Math.ceil((max.x-min.x)/step),height=Math.ceil((max.z-min.z)/step)
 const depth=new Float32Array(width*height).fill(-Infinity)
 const shade=new Uint32Array(depth.length),conflicts=new Uint32Array(depth.length)
 const tint=new Color()
 for(const m of group.children){
  const {index,attributes:{position:p,color}}=m.geometry
  if(!color||!index)continue
  for(let j=0;j<index.count;j+=3){
   const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2)
   const x=p.getX(a),z=p.getZ(a),y=p.getY(a)
   const u=p.getX(b)-x,v=p.getZ(b)-z,w=p.getX(c)-x,r=p.getZ(c)-z
   const det=u*r-v*w
   if(Math.abs(det)<1e-6)continue
   const dy=p.getY(b)-y,dz=p.getY(c)-y
   const rgb=dy===0&&dz===0?1+tint.fromBufferAttribute(color,a).getHex()+(m.material===group.userData.lamp?0x1000000:0):0
   const X=x+group.position.x-min.x,Z=z+group.position.z-min.z
   const endX=(X+Math.max(0,u,w))/step,endZ=(Z+Math.max(0,v,r))/step
   for(let i=Math.floor((Z+Math.min(0,v,r))/step);i<endZ;i++){
    const B=(i+.5)*step-Z
    for(let k=Math.floor((X+Math.min(0,u,w))/step);k<endX;k++){
     const A=(k+.5)*step-X,f=(A*r-B*w)/det,g=(u*B-v*A)/det
     if(f<1e-6||g<1e-6||f+g>1-1e-6)continue
     const id=i*width+k,h=y+dy*f+dz*g
     if(h>depth[id]+.00005){
      depth[id]=h;shade[id]=rgb;conflicts[id]=0
     }else if(rgb&&shade[id]&&rgb!==shade[id]&&Math.abs(h-depth[id])<.00005)conflicts[id]=rgb
    }
   }
  }
 }
 let count=0,example
 for(let j=0;j<depth.length;j++)if(conflicts[j]){
  count++
  example=[+depth[j].toFixed(3),...[shade[j],conflicts[j]].map(x=>(x-1).toString(16))]
 }
 return {area:+(count*step*step).toFixed(2),count,example}
}
const selected=new Set(process.argv.slice(2))
let scanned=0,hits=0
for(const site of sites){
 if(selected.size&&!selected.has(site.id))continue
 for(const level of [1,1.5,2,3]){
  const result=scan(makeLandmark(site,level))
  scanned++
  if(result.count>=3){
   console.log(JSON.stringify({id:site.id,profile:site.profile||site.kind||site.name,level,...result}))
   hits++
  }
 }
}
console.error('Checked',scanned,'meshes, found',hits,'potentially conflicting roofs')
if(selected.size&&scanned!==4*selected.size)throw new Error("Unknown landmark ID in selection")
if(!scanned||hits)process.exitCode=1

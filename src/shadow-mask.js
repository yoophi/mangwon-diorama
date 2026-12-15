import {gateSupports} from './campus-models.js'
import {buildingLayer} from './model-layers.js'

// The roof mask covers all owned footprints, including overhang into adjacent
// cells. Ground edges are also sent to the neighbouring canvas by the baker.
export function maskEdges(d){
 const paths={homes:[],business:[],other:[]}
 const [x,z,u,v]=d.bounds
 const span=Math.max(u-x,v-z)+4
 d.rimFrame=[x-2,z-2,span]
 const c=new OffscreenCanvas(512,512).getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,512,512)
 c.scale(512/span,512/span);c.translate(2-x,2-z);c.beginPath()
 for(const [id,row] of d.buildings.entries()){
  const path=paths[buildingLayer(row)],p=d.joins?.[d.buildingRows[id]]?.outline??row[0],gate=row[6]?.kind==='gate'
  // Keep the whole roof rim, but ground contact only at the two piers.
  if(gate)for(const wing of gateSupports(p))for(let j=0;j<wing.length;j++)
   path.push(...wing[j],...wing[(j+1)%wing.length])
  for(let i=0;i<p.length;i++){
   const [a,b]=p[i],[r,t]=p[(i+1)%p.length]
   if(a===r&&Math.abs(a)===1000||b===t&&Math.abs(b)===1000)continue
   if(!gate)path.push(a,b,r,t)
   c.moveTo(a,b);c.lineTo(r,t)
  }
 }
 for(const [width,tone] of [[2.2,'#bebebe'],[1,'#787878']]){
  c.strokeStyle=tone;c.lineWidth=width;c.stroke()
 }
 const rgba=c.getImageData(0,0,512,512).data
 d.rim=new Uint8Array(512*512)
 for(let i=0;i<d.rim.length;i++)d.rim[i]=rgba[i*4]
 for(const [key,...line] of d.edgeShadows||[])paths[key].push(...line)
 delete d.edgeShadows
 d.shadows=Object.fromEntries(Object.entries(paths).map(([k,a])=>[k,new Float32Array(a)]))
 return [d.rim.buffer,...Object.values(d.shadows).map(a=>a.buffer)]
}

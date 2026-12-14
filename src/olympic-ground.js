// World metres, from Seoul aerial interpretation and OSM ways.
// "clearing" outlines reserve open space only, not a second surface.
import surfaces from './olympic-surface.json' with {type:'json'}

const colors={
 scrub:'#668e56',grass:'#abc576',lawn:'#b1c97e',grassland:'#afbd71',
 farm:'#9d9b64',square:'#d8c9b2',apron:'#c8bfae',parking:'#aba9a0',pitch:'#549188'
}
export const olympicTile=id=>id==='x9z2'||id==='x10z2'
const patches=surfaces.filter(([,k])=>colors[k]).map(([id,kind,ring,pond])=>{
 const x=ring.map(p=>p[0]),z=ring.map(p=>p[1])
 return {id,ring,pond,kind,left:Math.min(...x),right:Math.max(...x),top:Math.min(...z),bottom:Math.max(...z)}
})

export function olympicGround(ctx,q,cell){
 if(q&&!olympicTile(q.id))return
 const x=q?.x||0,z=q?.z||0
 const u=x+(cell?.x??-1000),v=z+(cell?.z??-1000),size=cell?500:2000
 ctx.save()
 ctx.translate(-x,-z)
 for(const {id,ring,pond,kind,left,right,top,bottom} of patches){
  if(q&&(right<u||left>u+size||bottom<v||top>v+size))continue
  ctx.beginPath()
  for(const p of ring)ctx.lineTo(...p)
  ctx.closePath()
  // Peace Plaza encloses an existing pool. Leave the water layer visible.
  if(pond){
   ctx.moveTo(...pond[0])
   for(const p of pond)ctx.lineTo(...p)
   ctx.closePath()
  }
  ctx.fillStyle=colors[kind]
  ctx.fill('evenodd')
  if(!q||kind==='scrub')continue
  ctx.save()
  ctx.clip('evenodd')
  ctx.lineWidth=kind==='lawn'?6:2.5
  ctx.strokeStyle=kind==='lawn'?'#a3bc72':'#5b613f40'
  ctx.stroke()
  // Schematic mowing, planting and paving patterns clipped to each plot.
  const angle=kind==='farm'?20:kind==='parking'?(id===76425841||id===76425891?-13:28):
   kind==='square'&&id===473971980?-20:kind==='lawn'||kind==='grass'?-34:27
  const radius=Math.hypot(right-left,bottom-top)*.5
  ctx.translate((right+left)/2,(top+bottom)/2)
  ctx.rotate(angle*Math.PI/180)
  if(kind==='farm'){
   for(let j=-60;j<60;j+=12)for(let i=-57;i<55;i+=9){
    ctx.fillStyle=['#879955','#6d864f','#a0a263','#789555'][Math.abs(i+j/6)%4]
    ctx.fillRect(i,j,7.8,10.6)
   }
  }else if(kind==='pitch'){
   ctx.strokeStyle='#f1f1d2';ctx.lineWidth=.5
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    ctx.fillStyle='#4d8296'
    ctx.fillRect(i*17-7,j*34-15,14,30)
    ctx.strokeRect(i*17-5.5,j*34-12,11,24)
    ctx.fillStyle='#eee9d6';ctx.fillRect(i*17-6,j*34,12,.5)
   }
  }else if(kind==='parking'){
   ctx.fillStyle='#e5e2cc94'
   for(let j=-radius;j<radius;j+=17)for(let i=-radius;i<radius;i+=3)
    ctx.fillRect(i,j,.38,9)
  }else if(kind==='grass'||kind==='lawn'){
   ctx.fillStyle='#f1e6a51a'
   for(let i=-radius;i<radius;i+=27)ctx.fillRect(i,-radius,13,2*radius)
  }else if(kind==='square'){
   ctx.fillStyle='#b7a78d80'
   for(let i=-radius;i<radius;i+=14)ctx.fillRect(i,-radius,.85,2*radius)
  }
  ctx.restore()
 }
 ctx.restore()
}

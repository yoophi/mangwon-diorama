import {parishGround} from './parish-ground.js'
// Paint in local metres before roads. Each streaming canvas clips the
// same ring, including when the camera crosses a 500 m chunk boundary.
function pitchLines(ctx,ring){
 // Only draw schematic markings on rectangular turf, in its own frame.
 let angle=0,longest=0,area=0
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],length=Math.hypot(u-x,v-z)
  area+=x*v-z*u
  if(length>longest){angle=Math.atan2(v-z,u-x);longest=length}
 }
 const c=Math.cos(angle),s=Math.sin(angle)
 const u=ring.map(([x,z])=>c*x+s*z),v=ring.map(([x,z])=>c*z-s*x)
 const x=Math.min(...u),z=Math.min(...v),w=Math.max(...u)-x,d=Math.max(...v)-z
 if(w<38||d<20||w<1.16*d||w>2.45*d||Math.abs(area)<1.76*w*d)return
 ctx.save()
 ctx.clip()
 ctx.rotate(angle);ctx.translate(x+w/2,z+d/2)
 ctx.fillStyle='#f2ffcd10'
 for(let i=0;i<10;i+=2)ctx.fillRect(-w/2+i*w/10,-d/2,w/10,d)
 ctx.lineWidth=.38;ctx.strokeStyle='#fffde1ca'
 ctx.strokeRect(2-w/2,2-d/2,w-4,d-4)
 ctx.beginPath();ctx.moveTo(0,2-d/2);ctx.lineTo(0,d/2-2);ctx.stroke()
 ctx.beginPath();ctx.arc(0,0,d*.13,0,Math.PI*2);ctx.stroke()
 for(const sign of [-1,1])ctx.strokeRect(sign*(w/2-2),-d*.25,-sign*w*.14,d*.5)
 ctx.restore()
}

export function schoolGround(ctx,fields){
 if(!fields?.length)return
 ctx.save()
 ctx.lineJoin='round'
 for(const [ring,kind,tint] of fields){
  ctx.beginPath()
  for(const [x,z] of ring)ctx.lineTo(x,z)
  ctx.closePath()
  ctx.fillStyle=tint;ctx.fill()
  ctx.lineWidth=.85
  ctx.strokeStyle=kind==='sand'?'#b49769':'#f4ecd1'
  ctx.stroke()
  if(kind==='grass')pitchLines(ctx,ring)
 }
 ctx.restore()
}

export function paintSchoolTexture(tex,fields,cover){
 if(!fields?.length&&!cover?.length)return
 const canvas=document.createElement('canvas')
 canvas.width=tex.image.width;canvas.height=tex.image.height
 const ctx=canvas.getContext('2d')
 ctx.drawImage(tex.image,0,0)
 ctx.translate(canvas.width/2,canvas.height/2)
 ctx.scale(canvas.width/2000,canvas.height/2000)
 parishGround(ctx,cover)
 schoolGround(ctx,fields)
 tex.image=canvas;tex.needsUpdate=true
}

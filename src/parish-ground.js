// Rings are tile-local, even on a clipped 500 m streaming canvas.
// Clearings, buildings and mapped roads are holes in the surveyed cover.
export function parishGround(ctx,cover){
 if(!cover?.length)return
 ctx.save()
 for(const [tint,...rings] of cover){
  ctx.beginPath()
  for(const ring of rings){
   ctx.moveTo(...ring[0])
   for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i])
   ctx.closePath()
  }
  ctx.fillStyle=tint
  ctx.fill('evenodd')
 }
 ctx.restore()
}

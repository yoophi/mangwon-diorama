// Align with the mapped approaches, not the camera. These are graphic
// treatments of existing ground, drawn before the road and shadow passes.
const courts={
 'r6384813':[3728,-564,Math.atan2(132,188),promenade],
 'r18619603':[3113,-1243,.25,quad],
 'w26253960':[11382.5,-3809.5,-.833,lawn],
 'w326871536':[13099,-4650,-.347,fountain],
}
export function court(ctx,site){
 const c=courts[site.osm]
 if(c){
  ctx.save()
  // The campus can span tiles. Convert the anchor to the current canvas.
  const [x,z,a,draw]=c
  ctx.translate(x,z);ctx.rotate(a);draw(ctx);ctx.restore()
 }
}
function promenade(ctx){
 ctx.fillStyle='#cdc4af';ctx.fillRect(-10,-230,20,230)
 ctx.fillStyle='#eee4cf';ctx.fillRect(-8,-226,16,225)
 ctx.fillStyle='#adab9f'
 for(let j=0;j<16;j++)ctx.fillRect(-9,-226+j*1.45,18,.6)
 for(const side of [-1,1])ctx.fillRect(8.8*side-.35,-230,.7,230)
}
function circle(ctx,x,z,r,color){
 ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
}
function quad(ctx){
 ctx.fillStyle='#d4c7ab';ctx.fillRect(-4.5,7,9,17)
 for(const side of [-1,1]){
  for(let i=0;i<4;i++)circle(ctx,side*(6.6+i*5.1),12,1.82,'#426643')
  for(const z of [29,41])circle(ctx,side*6,z,1.4,'#49683f')
  for(const z of [26,34,42])circle(ctx,side*23,z,1.65,'#466946')
 }
 circle(ctx,0,68,6.5,'#d1bf99')
 circle(ctx,0,68,4.4,'#6e8746')
 circle(ctx,0,68,1.9,'#a69c89')
}
function lawn(ctx){
 ctx.fillStyle='#c8bca8';ctx.fillRect(-6.3,8,12.6,8)
 for(const side of [-1,1])for(let j=0;j<7;j++)circle(ctx,side*(8+4*j),12,1.45,'#426442')
}
function fountain(ctx){
 ctx.fillStyle='#d6ccba';ctx.fillRect(-14,2,28,14)
 for(const [r,c] of [[15,'#e1d9c6'],[12.5,'#b0a592'],[11.5,'#397d80'],[10.5,'#5da8a7'],[8.7,'#87c4ba'],[6.2,'#549a99'],[2.7,'#d7ceba'],[1.5,'#736858']])
  circle(ctx,0,40,r,c)
 for(let i=0;i<12;i++){
  const angle=Math.PI*i/6
  circle(ctx,7.5*Math.sin(angle),40+7.5*Math.cos(angle),.56,'#d8eee4')
 }
}

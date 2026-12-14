// Seoul orthophoto, aligned with the school fence in tile c. The north
// court is paved. Keep the pale south field and its access gaps open.
export const field=[[644,239],[694,229],[702,264],[659,274],[652,271]]
export const borderTrees=[[618,161],[623,156],[631,155],[637,153],[644,150],
 [635,239],[638,249],[640,256],[643,265],[651,271],[662,275],[672,276],[692,270],[700,269]]
export const iparkTrees=[[-96,236],[-85,245],[-73,254],[-66,261],[-46,251],[-28,240],[-13,251],
 [-64,279],[-73,287],[-65,293],[-34,284],[-23,292],[-42,329],[-25,344],[-35,322],[14,329],
 [24,332],[48,322],[31,348],[21,357],[-1,312],[-53,268]]
export function neighbourhoodGround(ctx,q){
 if(q.id!=='c')return
 const fill=(points,tint)=>{
  ctx.beginPath()
  for(const [x,z] of points)ctx.lineTo(x,z)
  ctx.closePath();ctx.fillStyle=tint;ctx.fill()
 }
 fill([[631,236],[641,234],[649,269],[661,274],[701,265],[705,272],[677,279],[656,276],[640,270]],'#8fa96b')
 fill([[615,158],[648,144],[650,152],[619,166]],'#87a966')
 fill([[647,189],[680,181],[685,199],[651,207]],'#bba588')
 // Donggyo: two planting beds separated by the paved south gate.
 fill([[-108,-286],[-102,-285],[-89,-259],[-66,-265],[-65,-255],[-88,-249]],'#8fa46a')
 fill([[-46,-266],[-33,-275],[-26,-281],[-35,-299],[-30,-301],[-12,-269],[-45,-261]],'#8da565')
 fill([[-55,-255],[-48,-257],[-51,-269],[-58,-267]],'#bd8068')
 // Two parallel rows around a round plaza and a small play court.
 fill([[-109,245],[-72,195],[64,306],[14,368],[-10,374],[-115,280]],'#9cab72')
 ctx.save()
 ctx.lineCap='round';ctx.lineJoin='round'
 for(const path of [[[-95,234],[-55,268],[-1,304],[43,335]],[[-86,308],[-55,268],[-26,238]],
  [[-40,341],[-1,304],[29,281]],[[-99,247],[-76,222],[-35,253],[6,283],[35,309],[14,348],[-1,358],[-99,274],[-99,247]]]){
  ctx.beginPath()
  for(const [x,z] of path)ctx.lineTo(x,z)
  ctx.strokeStyle='#d5c6ac';ctx.lineWidth=4;ctx.stroke()
 }
 for(const [x,z,w,d,tint] of [[-55,268,12,12,'#d5c6ac'],[-55,268,5,5,'#688753'],[-1,304,12,8,'#638e94'],
  [-5,302,2,2,'#e1b76e'],[3,306,2,2,'#e1b76e']]){
  ctx.beginPath();ctx.ellipse(x,z,w,d,.52,0,2*Math.PI);ctx.fillStyle=tint;ctx.fill()
 }
 ctx.restore()
 // Low vegetation west of the alley steps at Mangwonjeong Madang.
 fill([[32,546],[40,551],[48,550],[55,559],[52,566],[43,559],[36,552]],'#92aa72')
 fill(field,'#e3cda0')
 ctx.strokeStyle='#cdb78e';ctx.lineWidth=.8;ctx.stroke()
}

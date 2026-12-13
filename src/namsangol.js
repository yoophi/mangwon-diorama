// Match the checked-in outlines against the operator's illustrated plan.
// Rectangles are illustrative ranges along the main courtyard axes, in metres.
// Each key is the first surveyed point and vertex count, not a row number.
const plans={
 '38.67,-497.7,23':[[15,-45,42,-39],[15,-39,21,-31],[36,-39,42,-31],[15,-31,42,-26]],
 '65.18,-496.69,16':[[60,-42,68,-14],[48,-41,53,-30],[53,-35,60,-30],[48,-27,60,-22],[48,-22,53,-15]],
 '76.39,-477.76,4':[[71,-34,78,-22]],
 '47.96,-462.4,24':[[47,-9,52,15],[52,-1,61,7],[61,-1,71,21]],
 '79.37,-446.46,9':[[73,1,79,11]],
 '69.83,-425.97,15':[[60,26,68,36],[68,31,76,36]],
 '74.17,-402.34,18':[[59,47,71,53],[59,53,64,63],[64,59,71,64]],
 '45.08,-422.16,12':[[28,25,43,31],[33,31,41,39]],
 '25.7,-443.06,4':[[18,-17,25,9]],
 '-6.26,-455.19,11':[[-27,-12,-6,-1]]
}
export function hanokKey([p,f]){
 const key=[...p[0],p.length].join()
 if(f===1&&plans[key])return key
}
const c=Math.cos(.07),s=Math.sin(.07)
const world=(x,y,z)=>[x*c+z*s,y,z*c-x*s-450]

export function hanokModel(key,y,base,tri,detail){
 function quad(A,B,C,D,tint){
  tri(A,B,C,tint);tri(A,C,D,tint)
 }
 for(const [x,z,r,b] of plans[key]){
  const vertical=b-z>r-x
  const a=Math.max(r-x,b-z)/2,d=Math.min(r-x,b-z)/2
  const point=(u,h,v)=>world((x+r)/2+(vertical?-v:u),y+h,(z+b)/2+(vertical?u:v))
  const pavilion=key==='-6.26,-455.19,11'
  const h=pavilion?4.15:3.05
  const crest=h+1.25+d*.32,end=a-d*.64
  const sides=(w,l,height)=>[point(-w,height,-l),point(w,height,-l),point(w,height,l),point(-w,height,l)]
  function band(w,l,low,high,tint){
   const A=sides(w,l,low),B=sides(w,l,high)
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(A[i],B[i],B[j],A[j],tint)
   }
  }
  band(a,d,base-y,.36,0x998875)
  band(a-.3,d-.3,.36,h,pavilion?0x4f372d:0xdcc9ac)
  band(a+.76,d+.76,h-.34,h-.06,0x533829)
  band(a+.8,d+.8,h-.06,h,0x293039)
  for(const sign of [-1,1]){
   const L=point(-end,crest,0),R=point(end,crest,0)
   const A=point(-a-.8,h,sign*(d+.8)),B=point(a+.8,h,sign*(d+.8))
   const shade=sign<0?0x303645:0x404854
   quad(A,B,R,L,shade)
   tri(point(sign*(a+.8),h,-d-.8),point(sign*(a+.8),h,d+.8),point(sign*end,crest,0),0x353a42)
   if(!detail)continue
   const bays=Math.max(2,Math.round(2*a/2.7))
   for(let i=0;i<=bays;i++){
    const t=(2*i/bays-1)*(a-.35),v=sign*(d-.24)
    quad(point(t-.13,.36,v),point(t-.13,h,v),point(t+.13,h,v),point(t+.13,.36,v),0x743e29)
    if(i<bays){
     const u=t+.33,w=t+2*(a-.35)/bays-.33
     quad(point(u,.88,v),point(u,h-.6,v),point(w,h-.6,v),point(w,.88,v),0x634c3b)
    }
   }
   // Thin cap on the ridge and raised hip seams.
   const lip=point(sign*end,crest+.13,0)
   for(const side of [-1,1]){
    const e=sign*(a+.8),v=side*(d+.8)
    quad(lip,point(e,h+.12,v),point(e-sign*.19,h+.12,v),point(sign*end-sign*.19,crest+.13,0),0x797b7e)
   }
  }
  quad(point(-end,crest+.06,-.18),point(end,crest+.06,-.18),point(end,crest+.06,.18),point(-end,crest+.06,.18),0x969597)
 }
}

export function villageGround(ctx,q){
 if(q.id!=='x4z0')return
 ctx.save()
 ctx.translate(0,-450);ctx.rotate(-.07)
 ctx.fillStyle='#d2bb97'
 for(const [x,z,w,h] of [[14,-46,29,21],[47,-43,23,30],[46,-3,26,25],[58,25,19,43],[26,24,19,16],[-28,-13,23,14]]){
  ctx.fillRect(x,z,w,h)
 }
 ctx.restore()
}

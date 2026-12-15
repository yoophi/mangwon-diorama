import {reduce,shell} from './tour-shell.js'

// The two curved wings share one surveyed footprint and a low entrance deck.
export function gardenSuite(kit,s){
 const {far,near,fine,solid,cap,join,quad,box,oval,beam,flush}=shell(kit,s)
 const stone=0xefece4,glass=0x456079,roof=0xb9bfba,bronze=0xb79b66
 const deck=5.4
 function facade(p,b,t,count,offset,back){
  if(far){solid(p,b,t,0xb0bfc9,roof);return}
  if(!near)count=Math.min(count,3)
  const sign=Math.sign(p.reduce((area,[x,z],i)=>{
   const [a,b]=p[(i+1)%p.length]
   return area+x*b-z*a
  },0))
  const pitch=(t-b)/count
  for(let k=0;k<count;k++){
   const y=b+k*pitch,h=y+pitch*.68
   join(p,p,h,y+pitch,stone)
   for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    const length=Math.hypot(u-x,v-z)
    // The protruding stair cores on the rear interrupt the glass ribbons.
    if(back?.(x,z,u,v)){
     quad([x,y,z],[x,h,z],[u,h,v],[u,y,v],0xd6d6c6)
     if(near&&length>3){
      const dx=sign*(v-z)*.035/length,dz=sign*(x-u)*.035/length
      const pane=(a,b)=>[x+(u-x)*a+dx,b,z+(v-z)*a+dz]
      quad(pane(.43,y+.5),pane(.43,h-.3),pane(.57,h-.3),pane(.57,y+.5),glass)
     }
     continue
    }
    const bays=near?Math.max(1,Math.round(length/(fine?2.6:5.4))):1
    const at=(a,y)=>[x+(u-x)*a,y,z+(v-z)*a]
    for(let j=0;j<bays;j++){
     const a=j/bays,e=(j+1)/bays
     const pier=near&&length>2?(offset+k<11&&j===0?.52:fine?.09:0)/length:0
     if(pier)quad(at(a,y),at(a,h),at(a+pier,h),at(a+pier,y),stone)
     const seed=((i+1)*73856093^(j+1)*19349663^(k+offset)*83492791)>>>0
     quad(at(a+pier,y),at(a+pier,h),at(e,h),at(e,y),
      seed%7===0?0x607d90:glass,seed%11<3)
    }
   }
  }
  cap(p,t,roof)
 }
 const base=reduce(s.outline,far?19:near?100:32)
 solid(base,-s.depth,.6,0x869696,stone)
 facade(base,.6,deck,1,0)
 for(const {tiers,core:[x,z]} of s.wings){
  const back=x<0?(a,b,c,d)=>a+c<-96&&a+c>-131&&b+d<-5:
   (a,b,c,d)=>a+c>69&&a+c<91&&b+d<-8
  let y=deck,floor=1
  const ends=far?[17,23]:[17,19,21,23]
  for(const [i,end] of ends.entries()){
   const t=deck+(end-1)*(s.height-8-deck)/(s.floors-1)
   const p=tiers[far?i*2:i]
   facade(reduce(p,far?10:near?p.length:12),y,t,end-floor,floor,back)
   y=t;floor=end
  }
  box(x,y+3.55,z,7,7.1,6.8,0xd7bd8d)
  box(x,s.height-.45,z,8.6,.9,8.4,stone)
  if(near){
   box(x+2.45,y+3.4,z,1.45,6.8,6.93,glass,true)
   box(x-1,y+3.8,z,3.1,.85,6.98,0x304866)
  }
  if(fine)for(const [i,p] of tiers.entries()){
   const h=deck+(ends[i]-1)*(s.height-8-deck)/(s.floors-1)
   // Guard rails along the two exposed ends of each terrace.
   for(const sign of [-1,1]){
    const score=([a,b])=>sign*(.866*a-.5*b)
    const end=Math.max(...p.map(score)),edge=p.findIndex(v=>score(v)===end)
    const [a,b]=p[edge],[c,d]=p[(edge+1)%p.length]
    beam([a,h+.87,b],[c,h+.87,d],.09,bronze)
    for(const f of [0,.5,1])box(a+(c-a)*f,h+.44,b+(d-b)*f,.09,.88,.09,stone)
   }
  }
 }
 const r=s.rotunda
 facade(reduce(r.outline,far?8:near?22:12),deck,r.height,r.floors-1,1)
 if(near){
  oval(3.7,5,4,12,.55,7,bronze)
  for(const x of [-.5,7.9])beam([x,-1,4],[x,5,5.6],.38,0x8ea89c)
 }
 flush()
}

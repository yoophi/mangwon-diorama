import {shell,reduce} from './tour-shell.js'

const ivory=0xeae6db,sand=0xdac5b8,glass=0x476774,frame=0xd1d5ca
const mint=0x9ac5b0,blue=0x486d8b,slate=0x586c70

// Two barrel spans above the gym. Split the glazing and paint into disjoint
// strips so the clerestory and the roof cannot compete for the same depth.
function vault({far,near,fine,quad,beam,box},[left,right,north,south],deck,peak,side){
 const n=far?6:near?24:12
 const spring=deck+(side?1.2:2.2),c=(north+south)/2,r=(south-north)/2
 // Reserve the top 12 cm for the ridge cap and the transverse ribs.
 const crest=near?peak-.12:peak
 if(near)box((left+right)/2,peak-.1,c,right-left,.2,.34,side?frame:mint)
 function point(x,i){
  const a=Math.PI*i/n
  return [x,spring+(crest-spring)*Math.sin(a),c-r*Math.cos(a)]
 }
 const strips=far?1:side?5:11
 for(let j=0;j<strips;j++){
  const a=left+(right-left)*j/strips,b=left+(right-left)*(j+1)/strips
  for(let i=0;i<n;i++){
   const sky=!far&&(side?j%2===1:i===n/2-1||i===n/2)
   quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),
    sky?0x658d97:j%2?0xa4cbb6:mint,sky)
  }
  if(near&&j>0){
   // Low standing seams, with deeper ribs on the glazed annex.
   for(let i=0;i<n;i++)beam(point(a,i),point(a,i+1),side?.21:.095,side?frame:0x8ab39f)
  }
 }
 for(const z of [north,south]){
  quad([left,deck,z],[left,spring,z],[right,spring,z],[right,deck,z],ivory)
  if(near&&!side)for(let j=0;j<12;j++){
   const x=left+.45+j*(right-left)/12,d=z===north?z-.08:z+.08
   quad([x,deck+.44,d],[x,spring-.4,d],[x+2.9,spring-.4,d],[x+2.9,deck+.44,d],glass,j%4===0)
  }
 }
 for(const x of [left,right]){
  if(side&&x===left)continue
  for(let i=0;i<n;i++){
   const a=point(x,i),b=point(x,i+1)
   quad([x,deck,a[2]],a,b,[x,deck,b[2]],ivory)
  }
  if(!near)continue
  const u=x+(x===left?-.06:.06)
  for(let j=-4;j<=4;j++){
   const z=c+j*r*.17,h=deck+(side?2:3.7)
   quad([u,h,z-r*.074],[u,h+1.5,z-r*.074],[u,h+1.5,z+r*.074],[u,h,z+r*.074],glass,true)
  }
  if(fine)for(let i=0;i<n;i++)beam(point(x,i),point(x,i+1),.14,slate)
 }
}

// North-facing rounded lobby and three open levels of practice bays.
export function sporex(kit,s){
 const model=shell(kit,s)
 const {far,near,fine,quad,box,beam,solid,join,flush}=model
 const p=far?reduce(s.outline,15):s.outline
 if(far)solid(p,-s.depth,s.deck,sand,slate)
 else{
  solid(p,-s.depth,.48,0x948a7e)
  join(p,p,.48,s.deck-.54,sand)
  solid(p,s.deck-.54,s.deck,ivory,slate)
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
   const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
   const at=(t,h,d)=>[x+dx*t-dz*d,h,z+dz*t+dx*d]
   function band(a,b,y,h,d,c,lit=false){
    quad(at(a,y,d),at(a,h,d),at(b,h,d),at(b,y,d),c,lit)
   }
   const round=i<19,entry=i===8,range=i===19
   if(round)band(0,l,.48,s.deck-.54,.035,ivory)
   if(range){
    for(let k=0;k<3;k++){
     const y=k*4.2+.55
     band(0,l,y,y+3.75,.08,0x304f50)
     band(0,l,y,y+.46,.13,0x6c9f84)
     if(near)for(let j=0;j<12;j++){
      const a=(j+.5)*l/12
      band(a-.72,a+.72,y+3.41,y+3.56,.16,frame,j%3===k)
      if(fine)beam(at(a,y+.3,.13),at(a,y+1.28,.13),.12,ivory)
     }
    }
    if(near)for(let j=0;j<=6;j++){
     const a=l*j/6
     beam(at(a,0,.17),at(a,13.2,.17),.35,ivory)
    }
   }else{
    band(0,l,4.12,4.98,.085,round?ivory:0x85a0ae)
    if(!round)band(0,l,3.78,4.12,.07,0xd3ac60)
    const bays=Math.max(1,Math.round(l/4.8))
    // Panel joints on the solid gym walls, clear of the aluminium frames.
    if(fine&&!round&&l>4){
     for(const y of [5.36,8.12,10.28,12.44,14.6,17.36]){
      band(0,l,y,y+.045,.032,0xb8a597)
     }
     for(let j=1;j<bays*2;j++){
      const t=l*j/(bays*2)
      band(t-.024,t+.024,5,18.96,.028,0xb8a597)
     }
    }
    for(let k=0;k<4;k++){
     if((!round&&k===2)||(entry&&k===1)||l<1.32)continue
     const y=[1.2,5.78,10.2,14.96][k],h=y+(round?2.65:1.93)
     for(let j=0;j<bays;j++){
      const a=j*l/bays+.26,b=(j+1)*l/bays-.26
      const low=entry&&k===0?.36:y
      band(a,b,low,h,.11,glass,(i*17+j*5+k*3)%7<2)
      if(!near)continue
      band(a,b,h-.68,h-.58,.15,frame)
      const count=Math.ceil((b-a)/1.35)
      if(fine||entry)for(let q=1;q<count;q++){
       const t=a+(b-a)*q/count
       band(t-.05,t+.05,low,h,.17,frame)
      }
     }
    }
   }
   if(entry&&near){
    const mid=l/2,angle=Math.atan2(dz,dx)
    box(...at(mid,4.23,.58),l+.32,.21,1.4,frame,false,angle)
    box(...at(mid,-.56,1.1),l,1.83,2.5,0xbab5a7,false,angle)
    band(.3,l-.3,1.45,1.68,.2,0x2b699c)
    if(fine){
     box(...at(mid,.39,1.2),l*.64,.05,2,0x9e483c,false,angle)
     inscription(beam,at,mid)
    }
   }
  }
 }
 vault(model,s.roofs[0],s.deck,s.height,false)
 vault(model,s.roofs[1],s.deck,s.height-3.8,true)
 flush()
}

// Small blue 신관 letters above the glazed doors.
function inscription(beam,at,mid){
 const strokes=[
  [[0,.43],[.22,.71],[.22,.94]],[[.2,.64],[.46,.43]],[[.67,.97],[.67,.35]],
  [[.14,.27],[.14,.04],[.72,.04]],[[1.26,.91],[1.65,.91],[1.65,.62]],
  [[1.2,.44],[1.81,.44]],[[1.46,.68],[1.46,.44]],[[1.92,.98],[1.92,.33]],
  [[1.92,.6],[2.14,.6]],[[1.42,.27],[1.42,.04],[1.99,.04]]
 ]
 for(const path of strokes){
  const points=path.map(([x,y])=>at(mid-1.07+x,4.62+y,.19))
  for(let i=1;i<points.length;i++)beam(points[i-1],points[i],.085,0x244880)
 }
}

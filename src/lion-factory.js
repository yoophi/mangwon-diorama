import {shell} from './tour-shell.js'

const plaster=0xe2dfd0,trim=0xf2efdf,base=0x938f85,steel=0x536a70
const deck=0x739c8b,rib=0xbac2c1,glass=0x476371,green=0x417e73

// The road faces local -Z. The short arm contains the partial upper storey.
// Only the surveyed L is replaced. Two neighbouring walls are almost flush.
export function lionFactory(kit,s){
 const {solid,box,quad,beam,far,near,fine,flush}=shell(kit,s)
 const [l,n,r,b]=s.upper,top=s.height
 const upper=[[l,n],[l,b],[r,b],[r,n]]
 solid(s.outline,-s.depth,4.8,plaster,deck)
 solid(upper,4.8,top-.32,trim,deck)
 // Low folded metal cover above the long workshop. Stop inside the lot line.
 const a=-18.86,end=19.74
 for(const side of [-1,1]){
  const z=11.08+side*5.75
  quad([a,4.92,z],[end,4.92,z],[end,5.91,11.08],[a,5.91,11.08],side<0?0xaeb8ba:0x929fa4)
  for(const x of [a,end])
   quad([x,4.8,z],[x,4.92,z],[x,5.91,11.08],[x,4.8,11.08],plaster)
  box((a+end)/2,4.84,z,end-a,.2,.14,steel)
  if(near)for(let j=0;j<=(fine?36:12);j++){
   const x=a+.1+(end-a-.2)*j/(fine?36:12)
   beam([x,4.95,z],[x,5.94,11.08],.078,rib)
  }
 }
 box(.44,5.94,11.08,end-a,.14,.24,trim)
 for(const x of [l+.09,r-.09])box(x,top-.17,(n+b)/2,.18,.34,b-n,trim)
 for(const z of [n+.09,b-.09])box((l+r)/2,top-.17,z,r-l-.36,.34,.18,trim)
 if(far){flush();return}

 // Wall coordinates follow the measured edges. Use high windows on the
 // uphill side, and leave the adjoining 2680 and 3043 faces blank.
 function facade(p,second){
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z)
   const dx=(u-x)/len,dz=(v-z)/len
   const at=(t,y,d)=>[x+t*dx-dz*d,y,z+t*dz+dx*d]
   function panel(a,b,y,h,d,c,lit=false){
    quad(at(a,y,d),at(a,h,d),at(b,h,d),at(b,y,d),c,lit)
   }
   const start=second?0:i===2?23.5:0
   const stop=!second&&i===6?15.3:len
   if(!second&&i<2)continue
   const bays=Math.round((stop-start)/4.1),w=(stop-start)/bays
   const low=second?5.59:2.12,high=second?7.45:3.79
   if(!second)panel(start,stop,-s.depth+.08,.6,.03,base)
   panel(start,stop,high+.46,high+.68,.06,second?steel:green)
   for(let j=0;j<bays;j++){
    const c=start+(j+.5)*w
    if(!second&&(i===5&&j===2||i===6&&j===1||i===4&&j===1)){
     panel(c-1.65,c+1.65,-.85,3.92,.09,steel)
     panel(c-1.45,c+1.45,-.75,3.68,.14,0x93aaa5)
     if(near){
      const angle=Math.atan2(dz,dx)
      box(...at(c,4.07,.7),3.94,.17,1.54,green,false,angle)
      panel(c-1.35,c+1.35,2.58,2.95,.19,glass,true)
      if(fine)for(let k=0;k<10;k++)panel(c-1.43,c+1.43,.12+k*.24,.17+k*.24,.18,steel)
     }
     continue
    }
    const width=w*.74
    panel(c-width/2,c+width/2,low,high,.055,steel)
    const panes=near?4:1
    for(let k=0;k<panes;k++){
     const a=c-width/2+k*width/panes
     panel(a+.05,a+width/panes-.05,low+.08,high-.08,.1,glass,(i+j)%3===1)
    }
    if(fine){
     panel(c-width/2,c+width/2,high-.56,high-.49,.15,trim)
     box(...at(c,low-.06,.1),width+.19,.13,.28,trim,false,Math.atan2(dz,dx))
     if(!second)box(...at(start+j*w+.12,2,.09),.18,5.45,.22,trim,false,Math.atan2(dz,dx))
    }
   }
  }
 }
 facade(s.outline,false)
 facade(upper,true)
 if(near){
  for(const z of [-12,-8,-4]){
   box(16.3,top-.19,z,1.5,.28,1.2,rib)
   box(16.3,top-.035,z,1.17,.064,.88,steel)
  }
  // Translucent bands sit just above the pitched panels.
  for(const x of [-12,-3,6,15])
   quad([x-1,5.72,9.6],[x+1,5.72,9.6],[x+1,5.21,6.6],[x-1,5.21,6.6],0x85a6ac)
 }
 flush()
}

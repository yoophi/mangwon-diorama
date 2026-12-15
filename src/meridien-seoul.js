import {shell} from './tour-shell.js'

// Bongeunsa-ro is along local -Z. This is the cleared site, before the
// proposed redevelopment. No hotel tower or below-ground geometry.
export function meridienSeoul(kit,s){
 const {box,beam,quad,near,fine,far,flush}=shell(kit,s)
 const wall=0xeff0eb,steel=0x657177,ash=0xa4a29a,earth=0xc8b8a2,orange=0xdf7433
 const cols=s.columns
 function point(x,z,h=0){
  for(let i=1;i<cols.length;i++){
   const l=cols[i-1][0],r=cols[i][0]
   if(x<=r||i===cols.length-1)return [x,s.grade[i-1]+(s.grade[i]-s.grade[i-1])*(x-l)/(r-l)+.022*z+h,z]
  }
 }
 // Keep every patch on one of the four planes, including the work road.
 function patch(x,z,w,d,h,c){
  quad(point(x,z,h),point(x,z+d,h),point(x+w,z+d,h),point(x+w,z,h),c)
 }
 for(let i=1;i<cols.length;i++){
  const [l,n]=cols[i-1],[r,t]=cols[i]
  quad(point(l,n),point(l,25),point(r,25),point(r,t),i%2?earth:0xc4b6a4)
 }
 const perimeter=[...cols,...cols.slice().reverse().map(([x])=>[x,25])]
 for(let i=0;i<perimeter.length;i++){
  const [x,z]=perimeter[i],[u,v]=perimeter[(i+1)%perimeter.length]
  const len=Math.hypot(u-x,v-z),panels=Math.ceil(len/2.45)
  const at=(a,h,p=0)=>point(x+(u-x)*a-(v-z)*p/len,z+(v-z)*a+(u-x)*p/len,h)
  const bottom=a=>[a[0],-s.depth,a[2]]
  const a=at(0,0),b=at(1,0)
  quad(bottom(a),a,b,bottom(b),ash)
  quad(a,at(0,4.5),at(1,4.5),b,wall)
  if(far)continue
  quad(at(0,4.5),at(0,4.48,.24),at(1,4.48,.24),at(1,4.5),steel)
  quad(at(0,.08,-.045),at(0,.26,-.045),at(1,.26,-.045),at(1,.08,-.045),orange)
  for(let j=0;j<panels;j++){
   const f=j/panels
   if(near){
    beam(at(f,0,.14),at(f,4.37,.14),.12,steel)
    if(fine){
     beam(at(f,0,-.025),at(f,4.42,-.025),.055,0xc4cbcc)
     beam(at(f,.12,1.54),at(f,2.9,.18),.105,steel)
    }
   }
   if(j%6===2)box(...at(f,4.15,.21),.46,.22,.46,0xffce7b,true)
  }
 }
 // Winding haul route across the northern edge, turn at the east gate.
 const route=[[-73,-12],[-57,-12],[-49,-15],[-42,-22],[-36,-25],[-27,-26],
  [-21,-25],[-12,-17],[-5,-15],[0,-15],[15,-16],[38,-16],[56,-16],[73,-14]]
 for(let i=1;i<route.length;i++){
  const [x,z]=route[i-1],[u,v]=route[i]
  function strip(l,r,h,c){
   quad(point(x,z+l,h),point(x,z+r,h),point(u,v+r,h),point(u,v+l,h),c)
  }
  strip(-3.7,3.7,.06,0xb0a89b)
  strip(-2.7,2.7,.12,0x767574)
  if(fine)for(const y of [-1,1])strip(y-.23,y+.23,.16,0x868481)
 }
 // Dark patches on the cleared slab. Recesses are indicated by shading,
 // without cutting into terrain shared by other layers.
 for(const [x,z,w,d] of [[-64,6,15,5],[-51,-4,10,4],[-35,-11,13,4],[-24,4,16,5],
  [-13,14,9,7],[2,-10,8,6],[17,8,13,4],[31,-1,5,6],[42,5,19,7],[57,-7,7,4]]){
  patch(x,z,w,d,.064,0x988e80)
  patch(x+.35,z+.36,w-.72,d-.7,.102,0x746d65)
  if(near)beam(point(x,z,.19),point(x+w,z,.19),.18,0xb5ab99)
 }
 if(far){flush();return}
 // Site cabins and stored materials in the northeast corner.
 for(const [x,z,w,d] of [[12,-31,11,4],[24,-31,9,4],[45,-26,7,3.5],[-61,-31,8,3]]){
  const [,y]=point(x,z)
  box(x,y+1,z,w,3.76,d,0xd7d6ce)
  box(x,y+2.93,z,w+.22,.16,d+.22,0x9eafb5)
  if(near){
   for(const side of [-1,1]){
    box(x+side*w*.24,y+1.6,z+d/2,1.65,1.14,.1,0x4b606a,side===1)
    box(x+side*(w/2-.1),y+1.34,z+d/2,.13,2.88,.14,steel)
   }
   box(x,y+1.13,z+d/2,1,2.31,.13,steel)
  }
 }
 if(near){
  for(const [x,z] of [[-32,15],[-18,-5],[5,6],[21,-7],[42,-7],[51,16]]){
   const color=x<10?0x925936:steel
   for(let k=0;k<(fine?7:4);k++){
    const v=z+k*(fine?.48:.84)
    beam(point(x,v,.34),point(x+8,v,.34),fine?.43:.67,color)
    if(fine)beam(point(x,v,.76),point(x+8,v,.76),.41,color)
   }
   for(const dx of [1.6,6.4])beam(point(x+dx,z-.25,.16),point(x+dx,z+3.24,.16),.26,0x715849)
  }
  for(let i=0;i<36;i++){
   const x=-61+i*3.4,z=i%2?-34:20
   if(x>34&&z<0||Math.abs(x+31)<5&&z>0||x>8&&x<31&&z<0)continue
   kit.oval(...point(x,z,.35),2.4+i%3,1.16,2.6,i%2?0xb29d82:0xaeaaa0,.48,false,6)
  }
  for(let k=0;k<8;k++){
   const x=-53+k*2.2
   box(...point(x,14,.54),1.84,1.43,3.2,k%3?ash:0xd4cabb)
  }
 }
 flush()
}

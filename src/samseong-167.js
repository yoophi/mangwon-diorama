import {BufferGeometry,Float32BufferAttribute} from 'three'
import {shell,rect} from './tour-shell.js'

const ivory=0xeeeae0,light=0xd7dada,blue=0x4e708a,steel=0x63727a
const glass=0x375469,concrete=0xa6a39b,net=0x509c88

// The trace covers a compound on the southeast edge of the GBC works.
// Local X runs along Bongeunsa-ro 108-gil towards Yeongdong-daero 96-gil.
export function samseong167(kit,s){
 const {box,quad,beam,solid,near,fine,far,flush}=shell(kit,s)
 function triangle(a,b,c,tint){
  const face=new BufferGeometry()
  face.setAttribute('position',new Float32BufferAttribute([...a,...b,...c],3))
  face.computeVertexNormals()
  kit.add(face,tint)
 }
 const at=(x,z,dy)=>[x,Math.max(0,4-x)*.104+Math.max(0,z-7)*.098+dy,z]
 for(const [i,f] of s.facets.entries()){
  quad(...f,i<2?0xb79f83:0xbfbcb1)
  for(let k=0;k<4;k++){
   const a=f[k],b=f[(k+1)%4]
   if(a[0]===4&&b[0]===4||a[2]===7&&b[2]===7)continue
   const bottom=([x,,z])=>[x,-s.depth,z]
   quad(a,b,bottom(b),bottom(a),concrete)
   if(near){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/3.3)
    for(let j=0;j<n;j++){
     const [x,y,z]=a.map((v,k)=>v+(b[k]-v)*j/n)
     box(x,(y-s.depth)/2,z,.14,y+s.depth,.14,0x86857d)
    }
    beam(a,b,.19,0xd6cdbb)
   }
  }
 }
 // Green netting over the diagonal braces, shown just above grade. No
 // excavation of the shared terrain or reconstruction below the surface.
 for(const [x,z,w,d] of [[-35,-17,35,22],[5,8,29,14]]){
  const p=at(x,z,.12),q=at(x+w,z,.12),r=at(x+w,z+d,.12)
  triangle(p,r,q,net)
  for(const [a,b] of [[p,q],[q,r],[r,p]])beam(a,b,.39,steel)
  const divisions=far?5:7
  for(let j=1;j<divisions;j++){
   const t=j/divisions
   const start=at(x+w*t,z,.3),end=at(x+w,z+d*(1-t),.3)
   beam(start,end,.34,ivory)
   if(fine)for(const point of [start,end])box(...point,.56,.47,.56,steel)
  }
 }
 for(const z of [-6.8,2.5]){
  solid(rect(23.5,z,28,7.8),0,s.height-.67,light,light)
  for(const x of [9.5,37.5])triangle([x,s.height-.67,z-3.9],[x,s.height,z],[x,s.height-.67,z+3.9],light)
  for(const side of [-1,1]){
   const e=z+side*4.08
   quad([9.24,s.height-.64,e],[9.24,s.height,z],[37.76,s.height,z],[37.76,s.height-.64,e],ivory)
   box(23.5,s.height-.67,e,28.52,.17,.15,steel)
   if(near)for(let j=0;j<=24;j++){
    const x=9.55+j*1.16
    const y=s.height-.073,ridge=z+side*.65
    quad([x,s.height-.602,e],[x,y,ridge],[x+.08,y,ridge],[x+.08,s.height-.602,e],0xc5c6c0)
   }
  }
 }
 if(far){flush();return}
 // Temporary modules at the north and east edges of the paired roofs.
 function module(x,z,w,d,y,c){
  solid(rect(x,z,w,d),-.12,y+2.68,0xc7c9c6,c)
  box(x,y+2.72,z,w+.15,.13,d+.15,c)
  if(near){
   for(const u of [-1,1])box(x+u*w*.24,y+1.59,z-d/2-.04,w*.26,1.06,.1,glass,u>0)
   for(const u of [-1,1])for(const v of [-1,1])box(x+u*w*.49,y+1.32,z+v*d*.49,.12,2.7,.12,steel)
  }
 }
 for(let j=0;j<4;j++)module(8.4+j*6.88,-18,6.14,3.25,0,j===1?blue:ivory)
 for(let j=0;j<3;j++)module(3,-9.5+j*6.5,4.6,5.74,.42,j===2?blue:light)
 for(const z of [-6.8,2.5]){
  for(const side of [-1,1]){
   const f=z+side*3.96
   box(23.5,3.1,f,28,.17,.12,blue)
   if(!near){
    for(const y of [1.64,4.64])box(23.5,y,f,26.5,1.24,.12,glass,y<3)
    continue
   }
   for(let j=0;j<9;j++){
    const x=11.1+j*3.08
    if(near)box(x-1.46,3.08,f,.086,6.1,.12,steel)
    for(let floor=0;floor<2;floor++){
     const door=floor===0&&j===4,y=floor*3+1.64
     box(x,door?1.24:y,f,1.85,door?2.48:1.36,.1,steel)
     box(x,door?1.22:y,f+side*.07,1.67,door?2.38:1.18,.08,glass,(j+floor)%4===1)
     if(fine)box(x,door?1.22:y,f+side*.13,.063,door?2.38:1.18,.06,light)
     if(near&&door)box(x,2.56,f+side*.55,2.36,.16,1.16,blue)
    }
   }
   const x=23.5+side*14.06
   box(x,6.23,z,.16,.12,8.12,steel)
   for(const u of [-1,1])for(const y of [1.66,4.63]){
    box(x,y,z+u*1.9,.15,1.4,1.95,steel)
    box(x+side*.09,y,z+u*1.9,.09,1.2,1.72,glass,u>0)
   }
  }
 }
 if(near){
  // Concrete edge and modular cladding along the site perimeter.
  for(let j=0;j<16;j++){
   const x=5.18+j*2.21
   box(x,1.17,-22.35,2.19,2.36,.23,j%5===1?blue:light)
   box(x-1.06,1.21,-22.35,.095,2.46,.32,steel)
   box(x,2.38,-22.35,2.21,.07,.29,blue)
  }
  for(let j=0;j<9;j++)box(8.5+j*3.58,.041,-13.5,1.84,.04,.13,ivory)
  for(let j=0;j<3;j++){
   const x=-24+j*7
   for(let i=0;i<5;i++)beam(at(x,10+i*.91,.18),at(x+5.82,10+i*.91,.18),.45,steel)
  }
 }
 flush()
}

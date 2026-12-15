import {shell} from './tour-shell.js'

const tile=0xac7468,edge=0xc28b7a,ivory=0xf5ecd9,glass=0x354856,metal=0x77625b
const signs=[0x37557e,0xe4b452,ivory,0x944232,0x537877,ivory,0x303e64,0xd77a40,ivory]

// Saimdang-ro faces local +Z. The two upper floors step back behind six
// open bays. Match the slight skew of the original frontage at the sill.
export function rainbow(kit,s){
 const {solid,box,quad,flush,far,near,fine}=shell(kit,s)
 const front=x=>10.575-.0196*x
 const upper=s.outline.map(([x,z])=>[x,Math.min(z,6.6)])
 // Continue the cut earth down to the atlas skirt only on a single board.
 if(s.apron)solid(s.apron,-30-s.ground,-.25,0xba9576,0xbeb69d)
 solid(s.outline,-s.depth,14.1,tile,0x998477)
 solid(upper,14.1,21.2,tile,0xa79e91)
 box(-11,22.6,-5,6,2.8,5,0xe4d6bf)
 box(2,21.02,7.1,42.6,.60,1.2,edge)
 for(let i=0;i<=6;i++){
  const x=-18.7+6.92*i
  const z=front(x)
  const a=[x-.36,14.1,6.6],b=[x-.36,14.1,z],c=[x-.36,21.2,7.65],d=[x-.36,21.2,6.6]
  const right=([u,y,v])=>[u+.72,y,v]
  quad(a,b,c,d,tile)
  quad(right(d),right(c),right(b),right(a),tile)
  quad(b,right(b),right(c),c,edge)
 }
 if(far){flush();return}
 // South shop windows and recessed upper galleries.
 for(let i=0;i<6;i++){
  const x=-15.24+6.92*i
  for(let k=0;k<6;k++){
   const y=k===0?.25:3.9+(k-1)*3.4,z=k<4?front(x):6.6
   const n=near?4:1
   for(let j=0;j<n;j++){
    const u=x+((j+.5)/n-.5)*6.1
    box(u,y+1.25,k<4?front(u)+.06:6.66,6.1/n-.09,2.28,.13,glass,(i+j+k)%3===0,k<4?-.0196:0)
   }
   if(k===0||k===4)box(x,y+2.84,z+.24,6.9,.88,.54,k===0?ivory:edge)
   if(!near)continue
   if(k<4||k===5){
    const c=signs[(i*2+k*5)%signs.length]
    box(x,y+2.8,z+.33,6.53,.94,.28,c)
    if(fine){
     const ink=c===ivory?0x36495c:ivory
     for(let j=0;j<5;j++)box(x-1.9+j*.92,y+2.8,z+.50,.56,j%2?.32:.44,.08,ink,true)
    }
   }
   if(k===4){
    box(x,15.14,z+1.7,6.25,.09,.09,metal)
    for(let j=-4;j<=4;j++)box(x+j*.74,14.62,z+1.7,.06,1.04,.06,metal)
   }
  }
  if(near){
   // Projecting shop directory above the awning and a glazed entry below.
   if(i===2||i===3){
    box(x,3.38,front(x)+1.78,6.92,.94,.24,ivory)
    if(fine)for(let j=0;j<4;j++)box(x-2.4+j*1.6,3.4,front(x)+1.95,.72,.57,.12,0x49829c)
    for(const dx of [-1.5,0,1.5])box(x+dx,1.4,front(x)+.2,.12,2.8,.17,ivory)
   }
   box(x-3.27,7.1,front(x-3.27)+.16,.32,13.9,.35,edge)
   box(x,3.16,front(x)+.88,6.8,.24,1.8,ivory)
  }
 }
 // Paired slit windows either side of the eastern entrance, two directory stacks.
 for(const z of [-5.1,1.2]){
  for(const offset of [-.44,.44]){
   box(23.3,11,z+offset,.14,15,.72,metal)
   if(near)for(let k=0;k<5;k++)box(23.42,5.15+k*3.22,z+offset,.13,1.98,.56,glass,k%2===0)
  }
 }
 box(23.34,1.62,-2,.24,3.3,4.9,glass,true)
 box(24.1,3.53,-2,2,.64,5.6,ivory)
 if(near)for(const z of [-8.31,4.35])for(let j=0;j<10;j++)
  box(23.45,4.25+j*.87,z,.48,.53,3.98,signs[(2*j+1)%signs.length])
 // Service elevation and roof equipment.
 for(let k=0;k<6;k++)for(let j=0;j<(near?10:1);j++)
  box(near?-16+j*4:2,1.95+k*3.38,-10.96,near?2.54:38,1.52,.26,glass,(k+j)%5===1)
 if(near){
  box(-23.29,9.21,-6.45,.25,18.42,7.39,0x86ae8b)
  for(let k=0;k<5;k++)box(-23.45,2.1+k*3.39,-6.45,.17,1.7,1.8,glass,k%3===0)
  box(-11,22.56,-2.46,3,1.57,.16,0x698889)
  for(let j=0;j<5;j++){
   const x=-3+j*4
   box(x,21.57,-6,2.84,.74,2.36,0xccc8b9)
   if(fine)box(x,21.99,-6,2.3,.1,1.85,metal)
  }
  for(let j=0;j<7;j++)box(18+j*.51,22.25,-6,.09,2.1,.09,metal)
 }
 flush()
}

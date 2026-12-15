import {shell,rect} from './tour-shell.js'

// -Z faces Bongeunsa-ro. Rose stone at the entrance, a separate glass
// ballroom on the west, and the long glazed guest wing set back to the east.
export function samjungHotel(kit,s){
 const {solid,box,quad,beam,oval,far,near,fine,outline,flush}=shell(kit,s)
 const stone=0xb48a79,bronze=0x493f3c,frame=0x42505c,glass=0x526e7d,roof=0x86978b
 const silver=0xc5ccd0,light=0xfff2cd,top=34.9,deck=9.7
 const [x,z,w]=s.tower
 function panel(l,r,y,t,f,c,lit=false){
  quad([l,y,f],[l,t,f],[r,t,f],[r,y,f],c,lit)
 }
 solid(outline,-s.depth,deck,stone,roof)
 // The floor areas change with storey. Keep the wing axis fixed.
 for(const [j,area] of s.areas.entries()){
  const d=area/w,y=deck+j*2.8
  solid(rect(x,z,w,d),y,y+2.8,glass,j===8?silver:frame)
  if(far)continue
  for(const side of [-1,1]){
   const f=z+side*(d/2+.055)
   panel(x-w/2,x+w/2,y,y+.86,f,0x738795)
   if(!near){
    panel(x-w/2,x+w/2,y+.88,y+2.66,f,glass,j%3===1)
    continue
   }
   const count=32,step=w/count
   for(let i=0;i<count;i++){
    const l=x-w/2+step*i,tint=(Math.floor(i/2)*13+j*7+i*j*3+j*j+side+9)%11
    panel(l+.06,l+step-.06,y+.9,y+2.72,f,tint<2?0x74808c:tint<5?glass:0x405967,tint===1||tint===6)
    panel(l,l+.064,y,y+2.8,f+side*.046,frame)
    if(fine&&i%2&&j<8){
     panel(l-.06,l+.06,y+.03,y+2.77,f+side*.1,0x354654)
     panel(l+.11,l+.19,y+.95,y+2.69,f+side*.056,silver)
    }
   }
   // Short accents follow the rising and falling front light pattern.
   if(side<0&&fine)for(let k=0;k<31;k++){
    const u=x-w/2+(k+1)*step
    if(Math.abs(j-(3.8+3.4*Math.cos((k-16)*.19)))<.71)
     panel(u-.09,u+.09,y+.51,y+2.49,f-.19,k%3?0x8ca4e3:0xac91c4,true)
   }
   panel(x-w/2,x+w/2,y+2.71,y+2.8,f+side*.052,frame)
  }
 }
 // Mechanical penthouse returns around the exposed plant deck.
 solid([[-8.1,-1.77],[38.6,-1.77],[38.6,2.64],[6,2.64],[6,12.15],[-8.1,12.15]],top,s.height-.21,silver,0xd5d9d7)
 box(x,s.height-.105,-1.69,46.7,.21,.23,0xdfe1dc)
 const arc=(a,h)=>[4+12.7*Math.cos(a),h,-12.02-8.76*Math.sin(a)]
 const n=far?6:near?24:12
 const hood=Array.from({length:n+1},(_,j)=>{
  const [a,,b]=arc(Math.PI*j/n,0)
  return [a,b]
 })
 solid(hood,5.03,5.46,frame,0x8a999f)
 if(far){flush();return}
 // The side stair strips sit outside the glazed panels.
 for(const side of [-1,1]){
  const g=x+side*w/2
  box(g,22.25,4.34,.35,25.1,11.4,stone)
  box(g,22.25,11.03,.59,25.26,2.56,frame)
  if(near)for(let j=0;j<9;j++){
   box(g+side*.28,11.41+2.8*j,11.04,.14,1.88,2.23,glass,j%4===0)
   box(g+side*.19,11.46+2.8*j,1.14,.12,1.5,.89,glass)
  }
 }
 // Lobby and banquet glazing. Keep the deep stone frame on the east bay.
 for(const [l,r,f,t] of [[-40.7,-10.82,-18.05,9.32],[-10.58,18.78,-12.4,8.1],[19.85,38.64,-16.16,7.66]]){
  const count=near?Math.round((r-l)/1.85):4
  for(let i=0;i<count;i++){
   const left=l+(r-l)*i/count,right=l+(r-l)*(i+1)/count
   panel(left,right,.14,t,f,i%3?glass:0x456373,i%4!==1)
   if(near)box(left,t/2,f-.09,.13,t,.19,bronze)
  }
  for(const y of [2.6,4.8,6.32])box((l+r)/2,y,f-.11,r-l,.12,.22,frame)
 }
 box(-40.98,4.82,-6.8,.28,9.27,22,glass,true)
 box(39.78,6.14,-6,.27,3.3,19.54,glass)
 panel(-16.4,40.3,4.6,8.21,18.07,glass,true)
 panel(-40.7,-16.78,3.2,8.21,4.57,glass)
 if(near){
  for(let i=0;i<13;i++)box(-41.14,4.76,-17.75+i*1.82,.16,9.45,.11,frame)
  for(let i=0;i<10;i++)box(39.98,4,-15.46+i*2.04,.24,8,.35,silver)
  for(let i=0;i<28;i++)box(-16.28+i*2.08,6.4,18.14,.21,3.81,.16,bronze)
  box(29.15,8.72,-16.31,20.9,1.96,.52,stone)
  for(let i=0;i<9;i++){
   const a=21+i*2.11
   box(a,10.99,-15.22,.064,2.64,.064,silver)
   if(fine)box(a-.39,12,-15.23,.76,.48,.06,[0xb45047,0xe3e0d5,0x3b5989][i%3])
  }
  // Arrival court and short ramp to the covered lobby. The exposed
  // eastern side has a retaining wall where the road drops away.
  const apron=(u,v,h=0)=>[u,.2+.043*(v+18.5)+h,v]
  const front=[[-16,-42],[46,-42],[46,-18.5],[-16,-18.5]]
  quad(...front.slice().reverse().map(p=>apron(...p)),0x898985)
  front.forEach(([l,n],i)=>{
   const [r,b]=front[(i+1)%4]
   quad([l,-s.depth,n],apron(l,n),apron(r,b),[r,-s.depth,b],0x99938a)
   if(i!==2)beam(apron(l,n,.07),apron(r,b,.07),.18,silver)
  })
  for(let i=0;i<16;i++){
   const u=-7+i*2.55
   beam(apron(u,-41,.06),apron(u,-35.8,.06),.09,light)
   if(i<15)beam(apron(u+.05,-41,.06),apron(u+2.5,-41,.06),.09,light)
  }
  if(fine){
   for(const u of [-4,12,26]){
    beam(apron(u,-30,.06),apron(u+3,-30,.06),.13,light)
    for(const sign of [-1,1])beam(apron(u,-30,.06),apron(u+.89,-30+.61*sign,.06),.15,light)
   }
   for(let i=0;i<8;i++){
    const u=20.5+i*2.34
    box(u,-1.13,-17.29,2.38,2.64,2.27,stone)
    oval(u,.56,-17.27,2.45,.97,1.84,0x496746,.83,false,8)
   }
  }
  // Main entrance, radial steel ribs and rounded leading edge.
  solid(rect(4,-15.26,23.8,6.48),-s.depth,.25,0x948e84,0xc9c0ac)
  for(const side of [-1,1]){
   const u=4+side*9.6
   box(u,1.42,-15,.27,2.54,.28,frame)
   beam([u,2.62,-15],[u+side*2.05,5.1,-15],.24,frame)
   beam([u,2.62,-15],[u-side*1.72,5.1,-17.2],.24,frame)
  }
  for(let i=0;i<n;i++){
   const a=Math.PI*i/n,b=Math.PI*(i+1)/n
   beam(arc(a,5.41),arc(b,5.41),.15,light,true)
   if(fine&&i%2===1){
    const [u,,v]=arc(a,5.5)
    beam([u,5.5,-12.34],[u,5.5,v],.115,silver)
    beam([u,4.98,-12.34],[u,4.98,v],.12,light,true)
   }
  }
  box(4,2.01,-12.71,14.6,3.51,.68,bronze)
  for(let j=0;j<8;j++)box(-2.12+j*1.75,1.86,-13.09,1.58,3.1,.13,glass,true)
  // Set-back garden beds on the west hall and plant on the service roof.
  solid(rect(-26,-6.5,27.5,19.5),deck,9.92,bronze,0xb6aa97)
  for(const u of [-32,-20]){
   box(u,10.08,-6,8.3,.36,6.2,0x64724a)
   if(fine)for(let j=0;j<5;j++)oval(u+1.43*j-3,10.58,-6,1.57,.97,2.67,0x707c4d,.78,false,7)
  }
  for(const u of [10,15.2])oval(u,35.85,8,4.35,1.9,4.35,silver,1,false,14)
  for(let j=0;j<6;j++){
   const u=20.5+j*2.96
   box(u,35.53,7.45,2.41,1.26,5.55,0xaab5b6)
   if(fine)for(const v of [6.14,8.77])oval(u,36.22,v,1.72,.12,1.72,frame,1,false,10)
  }
  if(fine){
   // Pale lettering on the east fascia, read right to left along local X.
   const letters={H:'55755',O:'75557',T:'72222',E:'74747',L:'44447',S:'74717',A:'75755',M:'57755',J:'11157',U:'55557',N:'57775',G:'74557'}
   for(const [i,c] of [...'HOTEL SAMJUNG'].entries())for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    if(!(Number(letters[c]?.[j])&(4>>k)))continue
    const u=35.4-i-.21*k,y=9.23-.234*j
    panel(u-.22,u,y-.238,y,-16.65,light,true)
   }
  }
 }
 flush()
}

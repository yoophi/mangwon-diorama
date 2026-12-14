import {rect,shell} from './tour-shell.js'

// Both halls share one old cadastral outline. Local +X points towards
// Gangnam-daero 94-gil, +Z towards the library across Teheran-ro 7-gil.
export function scienceCentre(kit,s){
 const k=shell(kit,s)
 const {solid,box,curtain,near,fine,far,glass,roof,trim}=k
 const stone=0xe4e4df,metal=0xbac4cc,slate=0x465b66
 const first=rect(-25,0,29,37),second=rect(17,-4.5,44,32)
 solid(k.outline,-s.depth,1.1,0x9a9a94,stone)
 if(far){
  solid(first,1.1,54,stone)
  solid(second,1.1,52.87,metal)
 }else{
  curtain(first,1.1,6.4,1,'fins',stone)
  curtain(first,6.4,53.3,12,'grid',stone)
  solid(first,53.3,54,stone)
  // Recessed glass joints between the three offset blocks of Hall 2.
  for(const [p,y,t,n,style,c] of [
   [rect(16,-4,48,34),1.1,14,3,'fins',metal],
   [rect(15,-4,43,30),14,15.7,1,'panes',slate],
   [rect(14,-4,45,33),15.7,29,3,'ribs',stone],
   [rect(15,-4,39,29),29,31,1,'panes',slate],
   [second,31,52.35,5,'fins',trim]]){
   curtain(p,y,t,n,style,c)
  }
  solid(second,52.35,52.87,stone)
  box(-9,7,0,4,6,13,glass,true)
  box(-9,10.1,0,4.5,.35,13.5,trim)
  box(7,4.9,18,57,.65,10,stone)
  if(near){
   for(let x=-21;x<36;x+=7)box(x,2.93,21,.45,4.1,.45,metal)
   // Narrow strip windows behind the square punched openings on the older hall.
   for(let j=0;j<12;j++)for(const side of [-1,1]){
    box(-25,7.1+j*3.91,side*18.72,29.4,1.95,.22,stone)
    box(-25+side*14.72,7.1+j*3.91,0,.22,1.95,37.4,stone)
   }
   for(let i=0;i<2;i++){
    box(14+i*10,5.27,18,7,.15,3,glass)
    if(fine)for(let v=-3;v<=3;v++)box(14+i*10+v,5.37,18,.08,.09,3,trim)
   }
   for(let i=0;i<8;i++)box(7,.9-i*.19,23.3+i*.42,22,.38,.49,stone)
   for(let x=1;x<33;x+=5)box(x,52.6,-5,3,.52,9,roof)
   if(fine)for(let j=0;j<3;j++)for(let x=-8;x<37;x+=3.3)
    box(x,17.9+j*4.43,12.85,1.35,4.36,.42,stone)
  }
 }
 box(-25,55.52,0,15,3.04,17,stone)
 if(!far)box(-25,55.52,8.56,13,1.3,.15,0x436c9e,true)
 k.flush()
}

// Library entrance at +X. The diagonal south-west reading-room wall and
// the stepped northern service core follow the original polygon.
export function youthLibrary(kit,s){
 const k=shell(kit,s)
 const {box,solid,near,fine,far,glass,curtain}=k
 const amber=0xf5b443,lemon=0xf4d562,blue=0x247d9a,white=0xfff6dc
 const colors=[blue,0xf8bb52,0xe98043,lemon]
 solid(k.outline,-s.depth,.65,0x958f85)
 if(far)solid(k.outline,.65,18,amber)
 else curtain(k.outline,.65,18,4,'grid',amber)
 box(-6,19.45,-9,14,2.9,9,amber)
 box(23.12,8.97,-1.6,3,17.9,5.1,amber)
 box(22.65,14.84,12.54,3.8,6.52,22.8,0x94b9c4,true)
 if(!far){
  box(24.4,4.24,12,7,.5,24,blue)
  box(24.6,5.98,11.8,.32,11.3,20.8,glass,true)
  box(13,4.25,24,19,.51,3,blue)
  for(let j=0;j<4;j++){
   const y=4.4+j*4.44,c=colors[j]
   box(25.25,y,-14.49,4.2,.88,21.1,c)
   box(14.42,y,-25.72,25.86,.88,1.62,c)
   if(!near)continue
   for(const z of [-5,-14,-23])box(26.75,y-2.28,z,.38,4.1,.38,white)
   if(j===3)continue
   for(let n=0;n<(fine?5:1);n++)box(27.22,y+1.42-n*.18,-14.5,.09,.095,20.8,0x3a515b)
   for(let z=-24;z<-4;z+=2.3)box(27.19,y+.93,z,.11,1.06,.11,0x42575a)
  }
  if(near){
   for(let z=2;z<=23;z+=3.45){
    box(24.97,6,z,.33,11.4,.33,white)
    box(24.6,14.86,z,.15,6.6,.12,blue)
   }
   for(const y of [11.62,14.84,18.09])box(24.64,y,12.55,.22,.19,22.9,blue)
   for(let i=0;i<9;i++)box(28+i*.4,.52-i*.18,12,.46,.26,17,0xd0ccc1)
   if(fine)for(let i=0;i<11;i++)box(24.74,16.84-i*.95,-1.85,.18,.62,.87,blue)
  }
 }
 k.flush()
}

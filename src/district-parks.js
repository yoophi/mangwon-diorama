const white=0xece6d6,wood=0xa46e48,red=0xb84d3d,glass=0x598b99,steel=0x758187
export function parkModel({box,beam,oval,skin,level,near,fine},id){
 const far=level===1
 function post(x,z,h,c=steel,w=.28){box(x,h/2-4,z,w,h+8,w,c)}
 switch(id){
  case 'mirror':
   box(0,-.87,0,54,2,8.6,0x948475)
   box(0,.15,0,52,.1,7.4,0x45858b,true)
   for(const sign of [-1,1]){
    box(0,.2,4.8*sign,53,.34,1.3,wood)
    if(!far)for(let j=-24;j<=24;j+=8){
     box(j,.62,6.6*sign,4,.31,.92,wood)
     for(const u of [-1,1])post(j+u,6.6*sign,.5,steel)
    }
   }
   if(near)for(let j=-25;j<=25;j++){
    box(j,.21,Math.sin(j*13)*2.8,1.3,.02,.11,0x85b6ae)
    for(const sign of [-1,1])box(j,.38,4.8*sign,.05,.03,1.3,0x755141)
   }
   break
  case 'dream':
   box(0,-3,0,65,7,8,steel)
   box(-24,20,0,9,47,10,white)
   box(-24,21,5,6,44,1,glass,true)
   // Inclined gallery running up to the cantilevered observation floor.
   for(const sign of [-1,1]){
    beam([28,2,sign*3],[-21,37,sign*3],4,white)
    beam([28,5,sign*3],[-21,40,sign*3],2.6,glass,true)
   }
   box(-24,43,0,25,8,15,glass,true)
   for(const y of [39,47])box(-24,y,0,27,1.2,17,white)
   box(-27,49,0,14,4,10,steel)
   if(!far){
    for(let i=0;i<4;i++)post(i*10-13,0,29-i*7,steel,2)
    for(let i=-35;i<=-13;i+=2)for(const sign of [-1,1])box(i,43,sign*7.6,.23,8,.29,white)
   }
   break
  case 'fountain':{
   const water=0x93d6e2
   oval(-4,.03,0,32,.28,25,0x498692,1,false,far?10:32)
   oval(-4,.2,0,7,.34,7,steel)
   for(let j=0;j<(near?16:6);j++){
    const t=j*2*Math.PI/(near?16:6),n=near?10:2
    function jet(i){
     const r=12-i/n*9
     return [-4+r*Math.cos(t),.23+(j%2?6:8)*Math.sin(i/n*Math.PI),r*.78*Math.sin(t)]
    }
    for(let i=0;i<n;i++)beam(jet(i),jet(i+1),.21,water,true)
   }
   oval(-4,7,0,1,14,1,water,.2,true)
   if(near)for(let j=-3;j<=3;j++)beam([-4,.3,0],[-4+j*.8,13-Math.abs(j)*2,j*.4],.31,water,true)
   break
  }
  case 'bmx':{
   // Follow the existing cycleway centre lines (local metres), leaving
   // crossings and the paths to the river at their original grade.
   const tracks=[
    [[51,-25],[41,-23],[33,-19],[25,-14],[21,-9],[19,-5],[16,6],[16,14],[18,22],[27,29],[31,29],[35,25],[31,13],[31,6],[34,0],[39,-5],[45,-8],[50,-9],[55,-15],[54,-22],[51,-25]],
    [[-48,-31],[-51,-27],[-55,-17],[-55,-6],[-53,4],[-51,7],[-44,6],[-39,2],[-30,-8],[-27,-9],[-25,-1],[-27,7],[-23,24]],
    [[-18,23],[-22,12],[-22,4],[-17,-3],[-7,-6],[1,-12],[1,-15],[-13,-11],[-16,-21],[-1,-26]]
   ]
   for(const path of tracks){
    const rows=path.map(([x,z],j)=>{
     const [u,v]=path[Math.max(j-1,0)],[a,b]=path[Math.min(j+1,path.length-1)]
     const t=Math.atan2(b-v,a-u),rise=j===0||j===path.length-1?.08:j%3===0?1.6:.4
     return [-2.6,-1.6,1.6,2.6].map((d,i)=>[x-d*Math.sin(t),i===0||i===3?-.38:rise,z+d*Math.cos(t)])
    })
    skin(rows,0xbf8251,false)
    if(near)for(const k of [1,2])for(let i=1;i<rows.length;i++)beam(rows[i-1][k],rows[i][k],.13,white)
   }
   if(!far)for(const sign of [-1,1]){
    post(-17+sign*3,23,5);box(-16+sign*3,4.4,23,1.8,1.1,.12,red)
   }
   break
  }
  case 'pool':
   box(0,-2,0,52,4.3,35,white)
   box(0,.18,0,50,.12,32,0x51b2ca)
   for(let i=-3;i<=3;i+=far?2:1){
    box(0,.26,i*4,50,.12,.22,i%2?white:0x257a9c)
    if(near)for(const side of [-1,1])box(side*22,.29,i*4,6,.13,.27,red)
   }
   if(!far)for(let i=-4;i<4;i++){
    box(-25,.61,i*4+2,1.1,.92,1.2,glass)
    if(near)box(-25,1.08,i*4+2,1.2,.12,1.23,white)
   }
   for(let i=-3;i<=3;i+=far?2:1){
    post(i*7,20,3)
    oval(i*7,3.45,20,6,1.3,6,i%2?white:0x417fa5,.08,false,8)
    if(near)box(i*7,.52,19,4,.28,1.6,wood)
   }
   break
  case 'field':
   box(0,-1,0,112,2.25,72,0x789e60)
   if(!far)for(let j=0;j<10;j++)box(j*10-45,.145,0,10,.05,64,j%2?0x81a765:0x769f5f)
   for(const sign of [-1,1]){
    box(50*sign,.21,0,.33,.06,64,white);box(0,.21,32*sign,100,.06,.33,white)
    if(!far){
     box(34*sign,.21,0,.32,.06,40,white)
     for(const t of [-1,1]){
      box(42*sign,.21,20*t,16,.06,.32,white)
      post(50*sign,3.65*t,2.7,white)
      post(54*sign,34*t,12,steel,.44);box(54*sign,12,34*t,3.6,1.8,.41,white,true)
     }
     box(50*sign,2.7,0,.27,.27,7.5,white)
    }
   }
   box(0,.21,0,.33,.06,64,white)
   if(near)for(let i=0;i<36;i++){
    const p=k=>[9*Math.cos(k*Math.PI/18),.21,9*Math.sin(k*Math.PI/18)]
    beam(p(i),p(i+1),.23,white)
   }
   break
  case 'taereung':
   // Individual greens follow the hill. Keep the source fairway polygons.
   for(const [x,y,z] of [[-148,-4,-29],[142,9,0],[110,11,-61]]){
    oval(x,y-2,z,31,5,22,0x88b752,1,false,far?8:24)
    box(x,y+2.6,z,.54,5,.54,white)
    box(x+1.3,y+4.5,z,2.43,1.61,.21,red)
    if(!far){
     oval(x-12,y-1.8,z+9,13,4.2,7,0xe7d6ab)
     oval(x+8,y-1.8,z-11,11,4.4,6,0xe7d6ab)
    }
   }
   if(!far)for(const [x,y,z] of [[-92,-3,-42],[-44,-2,-30],[0,1,-24],[45,5,-23],[80,7,-21],[120,10,-31]]){
    for(let j=-1;j<=1;j++){
     const u=x+j*8+Math.sin(x)*2,v=z+j*4+6*Math.cos(j+x)
     box(u,y,v,1,14,1,wood)
     oval(u,y+7+j,v,9,11+j,9,j?0x517952:0x3b674c,.16,false,7)
    }
   }
   break
  default:throw Error('Unknown district landmark '+id)
 }
}

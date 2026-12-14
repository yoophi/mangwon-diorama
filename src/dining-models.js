// Floating pontoons, public quays and sheltered dining terraces. Local -Z
// faces the river. Keep deck furniture out of the two distant LODs.
const cream=0xf7f1dc,slate=0x334857,iron=0x243a42,cedar=0xb98559,
 glass=0x396978,brass=0xcfac70,light=0xffd398,green=0x527855

function rails({box,fine},x,y,z,w){
 box(x,y+1.05,z,w,.11,.12,cream)
 const n=Math.ceil(w/(fine?2.1:4.2))
 for(let i=0;i<=n;i++)box(x+w*(i/n-.5),y+.53,z,.1,1.06,.11,iron)
 if(fine)box(x,y+.55,z,w,.06,.08,iron)
}

function seats(k,x,y,z,n,spacing,color,umbrellas=false){
 if(!k.near)return
 const {box,oval,fine}=k
 for(let i=0;i<n;i++){
  const a=x+(i-(n-1)/2)*spacing
  box(a,y+.42,z,.14,.84,.14,iron)
  box(a,y+.84,z,1.25,.11,.8,cream)
  for(const side of [-1,1]){
   box(a+side*.93,y+.27,z,.55,.54,.66,cedar)
   if(fine)box(a+side*1.16,y+.76,z,.12,.57,.66,color)
  }
  if(umbrellas&&i%2===0){
   box(a,y+1.49,z,.09,2.98,.09,cream)
   oval(a,y+2.76,z,3.9,.84,3.9,i%4?color:cream,.05,false,8)
   oval(a,y+2.33,z,3.9,.18,3.9,i%4?color:cream,1,false,8)
  }
 }
}

function canopy(k,x,y,z,w,d,color){
 const {box,near,fine}=k
 if(!near)return
 for(const side of [-1,1])box(x+side*(w/2-.18),y+1.6,z-d/2+.16,.16,3.2,.16,iron)
 const n=Math.ceil(w/1.12)
 for(let i=0;i<n;i++){
  const u=x+w*((i+.5)/n-.5),c=i%2?color:cream
  box(u,y+3.17,z,w/n,.17,d,c)
  if(fine)box(u,y+3,z-d/2,w/n,.32,.12,c)
 }
}

// A recessed glass volume, balcony edge, and a second plane of mullions.
function room(k,x,y,z,w,d,h,trim,tint=glass){
 const {box,near,fine}=k
 box(x,y+h/2,z,w,h,d,tint,true)
 box(x,y+h-.13,z,w+1.4,.42,d+1.3,trim)
 if(!near)return
 for(const side of [-1,1]){
  const count=Math.ceil(w/(fine?2.6:4.5))
  for(let j=0;j<=count;j++)box(x+w*(j/count-.5),y+h/2,z+side*d/2,.18,h,.28,iron)
  const end=Math.ceil(d/3.1)
  for(let j=1;j<end;j++)box(x+side*w/2,y+h/2,z+d*(j/end-.5),.22,h,.16,slate)
  box(x,y+.43,z+side*d/2,w,.83,.18,slate)
  if(fine){
   box(x,y+h-.83,z+side*d/2,w,.105,.24,cream)
   for(let j=1;j<count;j+=3)box(x+w*(j/count-.5)+.6,y+h-.52,z+side*(d/2+.23),.96,.16,.2,light,true)
  }
 }
}

function gangway(k,a,start,shore,top,crest=1,truss=false){
 const {box,beam,near}=k
 const path=[[a,start]]
 if(crest<1)path.push([a+(shore-a)*crest,top])
 path.push([shore,top])
 k.skin(path.map(([z,y])=>[[-1.78,y,z],[1.78,y,z]]),cedar,false)
 for(let i=1;i<path.length;i++){
  const [z,y]=path[i-1],[end,h]=path[i]
  for(const x of [-1.65,0,1.65])beam([x,y-.18,z],[x,h-.18,end],.33,slate)
  for(const x of [-1.7,1.7]){
   const rail=truss?1.45:1
   beam([x,y+rail,z],[x,h+rail,end],.17,cream)
   if(!near)continue
   const n=Math.ceil((end-z)/2.6)
   const at=(j,v)=>[x,y+(h-y)*j/n+v,z+(end-z)*j/n]
   for(let j=0;j<=n;j++){
    if(!j&&i>1)continue
    beam(at(j,0),at(j,rail),.13,iron)
    if(truss&&j)beam(at(j-1,rail*(j%2)),at(j,rail*(1-j%2)),.13,cream)
   }
  }
 }
 box(0,start-.16,a-1,4,.32,2.4,cedar)
 if(start>4)for(const x of [-1.8,1.8])box(x,(start+2)/2,a-.3,.25,start-2,.25,slate)
 box(0,top-1,shore,4,1.9,2.5,slate)
}

function pontoon(k,s){
 const {w,d,shore,accent}=s,{box,near,fine}=k
 box(0,.16,0,w,3.32,d,slate)
 box(0,1.94,0,w+.3,.32,d+.3,cedar)
 if(k.level===1)return
 const {id}=s
 const top=s.landing-s.ground+.35
 // On steep banks the path reaches the crest before it meets the promenade.
 const crest={busTtukseom:.57,jamdubong:.66,apgujeongCruise:.8,busJamsil:.8}[id]??1
 gangway(k,d/2-.4,id==='busTtukseom'?6.25:2.1,shore,top,crest,s.style==='bus')
 box(0,1.55,-d/2,w,.26,.27,accent)
 if(!near)return
 for(const side of [-1,1]){
  for(let i=0;i<4;i++)box(side*(w/2-.92),2.55,-d/2+1+i*(d-2)/3,.36,.96,.36,cream)
  for(const x of [-w*.4,w*.4]){
   box(x,3.4,side*(d/2-1),.16,2.8,.16,slate)
   box(x,4.83,side*(d/2-1),.51,.32,.51,light,true)
  }
 }
 rails(k,0,2.1,-d/2+.25,w-1)
 const n=Math.ceil(w/4)
 for(let j=0;j<n;j++){
  const x=w*((j+.5)/n-.5)
  box(x,.92,-d/2-.24,.69,1.74,.6,iron)
  if(fine)box(x,1.42,-d/2-.54,.72,.21,.05,cream)
 }
}

function bus(k,s){
 const {w,d,accent:c,height}=s,{box,level,near}=k
 const h=(height-3.4)/3
 for(let i=0;i<3;i++){
  const y=2.1+i*h
  room(k,i===0?1:0,y,i===0?1:0,w-(i?4:8),d-(i?4:7),h,cream,i===2?0x3d646c:0x294b5d)
  if(level!==1){
   box(0,y+h-.43,-d/2+1.2,w-2,.49,.6,i===2?c:cream)
   if(near)box(0,y+h-.7,-d/2+1,w-2,.08,.25,light,true)
  }
 }
 const vent=({busMangwon:.18,busYeouido:-.16,busApgujeong:0,busTtukseom:.23,busJamsil:-.25})[s.id]*w
 box(vent,height-.67,0,w*.27,1.16,d*.32,slate)
 if(!near)return
 for(let i=-3;i<=3;i++)box(vent+w*.038*i,height-.06,0,w*.03,.12,d*.31,0x82969c)
 for(const side of [-1,1]){
  const x=side*w*.4
  box(x,height-1.22,0,w*.082,.18,d*.7,c)
  for(let i=-2;i<=2;i++)box(x,height-1.08,i*d*.13,w*.079,.14,.14,cream)
 }
 box(-w*.31,height-2,-d/2+1,w*.22,1.8,.4,c)
 for(let i=-3;i<=3;i++)box(-w*.31+i*.86,height-2,-d/2+.75,.42,.79,.2,cream,true)
 seats(k,0,2.1,-d/2+1.4,Math.floor(w/4.7),3.6,c)
 rails(k,0,height-1.2,-d/2+2,w-4)
}

function barbecue(k,s){
 const {w,d,style,accent:c}=s,{box,near,level}=k
 const twin=style==='grill',n=twin?2:1
 room(k,0,2.1,3,w-6,d-11,4.1,cream)
 for(let i=0;i<n;i++){
  const x=twin?(i-.5)*w*.46:0,width=twin?w*.39:w-7
  room(k,x,6.2,2,width,d-10,3.5,slate)
  // Low gabled sunrooms on Yanghwa, flat rooftop dining at Jamdubong.
  if(twin){
   const profile=z=>[[x-width*.52,9.7,z],[x,11.85,z],[x+width*.52,9.7,z]]
   k.skin([profile(2-d/2+4),profile(2+d/2-4)],0x5d7b78,false)
   for(const z of [6-d/2,d/2-2]){
    const [l,p,r]=profile(z)
    k.skin([[l,p],[[x,9.7,z],r]],glass,false,true)
   }
   if(near)for(const side of [-1,1])k.beam([x,11.86,6-d/2],[x+side*width*.52,9.7,6-d/2],.34,cream)
  }else{
   room(k,5,9.7,3,14,8,3.15,cream)
   seats(k,-9,9.78,.5,3,3.25,c,true)
  }
 }
 if(level===1)return
 box(0,6,-d/2+7,w-3,.61,3.4,c)
 if(!near)return
 canopy(k,0,2.1,-d/2+6,w-7,5,c)
 seats(k,0,2.1,-d/2+5.6,Math.floor(w/3.9),3.4,c)
 seats(k,0,2.1,-d/2+1.88,Math.floor(w/4.25),3.8,c,true)
 rails(k,0,6.34,-d/2+5.55,w-4)
}

function liner(k,s){
 const {box,oval,beam,level,near}=k
 for(let i=0;i<2;i++){
  const y=2.1+i*4.45
  room(k,0,y,1,55-i*4,26-i*3,4.45,cream,0x3a5963)
  box(0,y+4.1,0,62-i*3,.46,31-i*3,cream)
  if(near)rails(k,0,y+.05,-14.6+i*1.5,59-i*4)
 }
 room(k,0,11,3,30,13,3.45,cream)
 oval(0,15.5,1,10,2.8,10,slate,.93,false,level===1?6:24)
 if(level===1)return
 for(let j=-5;j<=5;j++){
  box(j*5,8.8,-12.4,.52,4.5,.7,cream)
  if(near)for(const side of [-1,1]){
   const x=j*5+1.25+side*.6
   beam([x,10,-12.4],[x+side*.62,10.65,-12.4],.41,cream)
  }
 }
 seats(k,0,11.14,-8,12,4.1,s.accent,true)
 if(near)rails(k,0,11.22,-13.61,56)
}

// White translucent bands on The River and a small finger marina. The source
// row covers the entire mooring basin, which must stay open between docks.
function river(k,s){
 const {box,level,near,oval,beam}=k
 room(k,0,2.1,1,83,24,5.1,slate)
 room(k,-4,7.2,1,72,20,5.4,cream,0xb5b5a8)
 room(k,-10,12.6,2,47,15,2.25,cream,0x90a4a5)
 box(0,1,-50,157,1.16,4,cedar)
 box(0,1,-33,4,1.16,36,cedar)
 for(let i=-2;i<=2;i++)box(i*32,1,-75,2.1,1.16,51,cedar)
 if(level===1)return
 for(let i=-2;i<=1;i++){
  const x=i*32+16
  oval(x,.73,-71,8.4,2,25,cream,.92,false,near?12:6)
  box(x,2.56,-68,6.6,2.2,11,slate)
  if(near)beam([x,1.8,-72],[x,14,-72],.19,cream)
 }
 if(!near)return
 for(let j=-22;j<=22;j++)box(j*1.62-4,9.92,-9.35,.18,5.4,.66,cream)
 seats(k,0,2.1,-13,17,4.5,s.accent)
}

function pavilion(k,s){
 const {w,d,height,style,accent:c}=s,{box,near}=k
 const cafe=style==='mapoint',garden=style==='garden'
 const n=cafe||garden?2:3,h=(height-(garden?3.35:2.85))/n
 for(let i=0;i<n;i++){
  const width=w-(garden?9:5)-i*2
  room(k,0,2.1+h*i,1.8,width,d-8,h,i===0?c:cream,cafe?0x538e96:glass)
 }
 box(0,height-.65,2,w*.54,1.3,d*.35,slate)
 if(!near)return
 canopy(k,0,2.1,-d/2+3,w-6,3.8,c)
 seats(k,0,2.1,-d/2+2.8,Math.floor(w/4.6),3.8,c)
 if(cafe){
  for(let i=-9;i<=9;i++)box(i*2.05,height*.51+1,-d/2+5.48,.19,height-2.7,.53,0x96c3b9)
  box(0,6.4,-d/2+5.3,w-4,.5,.51,cream)
 }else if(garden){
  for(let i=-4;i<=4;i++)box(i*4,11.18,-d/2+6.5,2.8,1.27,1.3,green)
  rails(k,0,height-1.15,-d/2+6,w-12)
 }else for(let i=0;i<3;i++)box(0,2.1+h*(i+1),-d/2+5.1,w-i*2-4,.55,1.48,brass)
}

export function floatingModel(k,s){
 pontoon(k,s)
 const build={bus,grill:barbecue,nine:barbecue,liner,marinaDining:river}[s.style]||pavilion
 build(k,s)
}

// Reuse the existing cruise and cultural buildings, including their owners.
export function addDiningDetail(k,s){
 if(k.level===1)return
 const {box,oval,near}=k
 if(s.id==='marina'){
  box(0,1.86,-17.5,39,1.28,10,cedar)
  for(const x of [-10,10]){
   seats(k,x,2.5,-19,4,4.25,green,true)
   if(near)rails(k,x,2.5,-22.2,15)
  }
 }else if(s.id==='yeouidoPier'||s.id==='yeouidoSouth'){
  const buffet=s.id==='yeouidoPier',z=buffet?-16:-13.5,c=buffet?0xa63c33:0x314e6b
  oval(4,11.84,4,9,1.51,8,c,.84,false,12)
  box(-4,7,z+6,35,.56,6,cream)
  seats(k,0,2.2,z+2.6,10,3.85,c)
  seats(k,-4,7.28,z+4.8,9,3.6,c,!buffet)
  if(near)rails(k,-4,7.28,z+3.2,34)
 }else if(s.id==='waveArt'){
  gangway(k,12.6,2.58,52,1.45)
  if(!near)return
  seats(k,0,2.5,-11.8,11,3.76,green)
  rails(k,0,2.5,-12.85,47)
 }
}

export function islandTerrace(k,x,z,w,d,h){
 if(k.level===1)return
 const {oval}=k
 oval(x,1.68,z,w+7,.45,d+7,cedar)
 for(let y=6;y<h;y+=5){
  const scale=.82+.14*y/h
  oval(x,y,z,w*scale+2,.48,d*scale+2,cream)
 }
 if(x>0){
  for(const offset of [-6,0,6])seats(k,x+w*.47,1.91,z+offset,1,0,slate,true)
 }else{
  const sign=z>0?1:-1
  seats(k,x,1.91,z+sign*(d*.45+1),5,4.4,z>0?green:slate,true)
 }
}

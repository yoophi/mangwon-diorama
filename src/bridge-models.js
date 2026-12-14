// The bridge and its fittings all follow the same arc-length parameter.
export function crossing(kit,s){
 const {skin,beam,box,oval,near,level,fine}=kit
 const {id,structure:type,deckWidth:w,line,lanes,tint,altitude,top}=s
 const l=line.length,half=w*.5,stone=0xbab7aa,edge=0xd8d8c9
 const at=(t,side=0,h=0)=>{
  const [x,z]=line.at(t,side)
  return [x-s.x,altitude(t)+h-s.ground,z-s.z]
 }
 const n=near?Math.ceil(l/35):level===1?9:17
 function strip(a,y,b,v,col,lit=false,start=0,end=l){
  const row=(k,h)=>Array.from({length:n+1},(_,i)=>at(start+(end-start)*i/n,k,h))
  skin([row(a,y),row(b,v)],col,false,lit)
 }
 const railway=type==='rail'||type==='truss'
 strip(-half,0,half,0,railway?0x8c8173:0x505864)
 strip(-half,-2.6,half,-2.6,0x899494)
 for(const k of [-1,1]){
  strip(k*half,-2.6,k*half,.16,tint)
  if(level>1){
   strip(k*half,0,k*(half-(type==='park'?5.5:1)),.035,type==='park'?0x77a46f:edge)
   strip(k*(half-.2),0,k*(half-.2),1.03,0x99a9ac)
  }
 }
 const centerRail=type==='mixed'||id==='dongjak'
 if(near){
  const railHalf=id==='jamsilrail'?4.6:4
  if(centerRail)strip(-railHalf,.07,railHalf,.07,0x887d73)
  if(id==='jamsilrail')strip(railHalf,.08,half-.6,.08,0xa56551)
  if(!railway&&!centerRail)strip(-.19,.09,.19,.09,0xe8b551)
  if(railway||centerRail){
   const tracks=type==='truss'?5:2
   for(let i=0;i<tracks;i++)for(const sign of [-1,1]){
    const u=(i-(tracks-1)/2)*(type==='truss'?5.8:3.6)+sign*.72
    strip(u-.1,.16,u+.1,.16,0xdedcce)
   }
  }
  for(const k of [-1,1]){
   const inner=centerRail?railHalf:0
   if(!railway)for(let j=1;j<lanes/2;j++){
    const u=k*(inner+(half-1.2-inner)*j*2/lanes)
    if(fine){
     for(let t=3;t<l-6;t+=15)skin([[at(t,u-.09,.13),at(t+6,u-.09,.13)],[at(t,u+.09,.13),at(t+6,u+.09,.13)]],edge,false)
    }else strip(u-.07,.1,u+.07,.1,0x9ca4a7)
   }
   if(fine)for(let t=17;t<l;t+=52){
    const side=(half-.65)*k
    beam(at(t,side),at(t,side,7),.22,0x566167)
    beam(at(t,side,7),at(t,side-2*k,7.2),.36,0xffebbd,true)
   }
  }
 }
 const count=level===1?9:s.spans||Math.ceil(l/Math.min(s.span,150))
 const towers=id==='godeok'?[l/2-270,l/2+270]:[l*(id==='worldcup'?.42:.5)]
 const span=id==='hangang'?l*.38/6:l/count
 const lower=type==='double'||type==='fountain'
 const wide=type==='double'?5:9
 const from=type==='double'?0:(l-795)/2,to=l-from
 function support(t){
  const bottom=-6,y=altitude(t)-s.ground-2.6
  const [x,,z]=at(t),a=line.at(t)[2]
  if(level>1&&lower&&t>=from&&t<=to){
   for(const side of [-1,1]){
    const [u,,v]=at(t,side*(wide+1.5))
    box(u,(bottom+y)/2,v,3,y-bottom,2,stone,false,a)
   }
  }else box(x,(bottom+y)/2,z,4.2,y-bottom,w*.38,stone,false,a)
  if(near)box(x,y-1,z,5.4,2.5,w*.85,0x929b95,false,a)
 }
 if(type==='bow'){
  for(let i=1;i<7;i++)support(l-span*i)
  for(let i=1;i<6;i++)support(l*.45*i/6)
 }else for(let i=1;i<count;i++){
  const t=l*i/count
  if(top&&towers.some(c=>Math.abs(t-c)<s.span*.49))continue
  support(t)
 }
 if(type==='stayed'){
  for(const t of towers){
   support(t)
   const shift=id==='worldcup'?top/Math.tan(78*Math.PI/180):0
   for(const k of [-1,1]){
    const dual=id==='godeok',u=dual?half*k:0
    const tip=at(t+shift,u,top)
    beam(at(t,k*(half-1.5),-2),tip,dual?5.6:3.8,edge)
    if(level===1)continue
    const steps=near?14:5
    for(let j=1;j<=steps;j++){
     const anchor=at(t+shift*(.65+.35*j/steps),u,top*(.65+.35*j/steps))
     const reach=(id==='godeok'?270:s.span*.86)*j/steps
     for(const dir of [-1,1])beam(anchor,at(t+dir*reach,k*(half-.6),.5),near?.43:.76,0xe5e4dc)
    }
   }
   if(id==='olympicBridge'&&level>1){
    oval(...at(t,0,top+2),10,3,10,0x9e7f57)
    oval(...at(t,0,top+8),7,11,7,0xf2944a,.12,true)
   }
  }
 }
 if(level===1)return
 if(lower){
  const low=type==='double'?-7:-11
  if(near&&type==='double')for(const side of [-1,1])for(const rail of [-1,1]){
   const u=side*1.8+rail*.72
   strip(u-.12,low+.1,u+.12,low+.1,edge,false,from,to)
  }
  strip(-wide,low,wide,low,0x6a7174,false,from,to)
  for(const k of [-1,1]){
   strip(k*wide,low-1.5,k*wide,low,stone,false,from,to)
   if(near&&type==='fountain')for(let t=l*.27;t<l*.85;t+=fine?16:32){
    const spray=f=>at(t,k*(half+f*19),.8+13*f*(1-f)-16*f*f)
    for(let j=0;j<5;j++)beam(spray(j/5),spray((j+1)/5),.33,0x8fd4e1,true)
   }
  }
 }
 if(type==='truss'||type==='under'){
  const h=type==='truss'?9:-8
  for(const u of type==='truss'&&near?[-half,-half/3,half/3,half]:[-half,half]){
   strip(u-.5,h,u+.5,h,0x68888b)
   const n=near?count*5:count
   for(let i=0;i<n;i++)beam(at(l*i/n,u,i%2?h:0),at(l*(i+1)/n,u,i%2?0:h),1,tint)
  }
 }
 if(['arch','bow','half'].includes(type)){
  const many=type!=='arch',loops=type==='bow'?6:many?Math.max(3,Math.min(9,count-3)):1
  const run=many?span:s.span
  const start=type==='bow'?l-6*span:id==='yanghwa'?l*.68-run/2:id==='seogang'?l*.69-run/2:(l-run*loops)/2
  for(let i=0;i<loops;i++)for(const k of [-1,1]){
   const y=type==='half'?-4:0
   const arc=f=>at(start+run*(i+f),k*(half-.55),y+4*f*(1-f)*run*(type==='half'?.108:.175))
   const n=fine?14:near?(many?6:14):3
   for(let j=0;j<n;j++){
    beam(arc(j/n),arc((j+1)/n),many?1.36:2.2,tint)
    if(near&&j)beam(arc(j/n),at(start+run*(i+j/n),k*(half-.55)),.48,tint)
    if(fine&&type==='half')beam(arc(j/n),at(start+run*(i+(j+1)/n),k*(half-.55)),.42,tint)
   }
  }
 }
}

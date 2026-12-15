import {shell,rect} from './tour-shell.js'

// The surveyed outline is retained. Bay counts, fenestration and colours are illustrative.
export function fireModel(kit,s){
 const {solid,quad,flush,wall,roof,near,fine,far}=shell(kit,s)
 const red=0xbb3931,bright=0xdc4935,white=0xfff5db,graphite=0x35444c,glass=0x3e616d
 const {outline:p,height:h,floors,sign}=s
 const [x,z,r]=s.roof
 const top=h-Math.min(1.65,h*.088,r*.6)
 const door=Math.min(5.6,top/(1+(floors-1)*.59))
 const jamsil=s.id==='fire-1120105'
 solid(p,-s.depth,jamsil?top:door,graphite,roof)
 if(floors>1)solid(p,door,top,wall,roof)
 // The plant enclosure stays inside the roof even on L-shaped buildings.
 const w=Math.min(r*1.32,9),d=Math.min(r,5)
 solid(rect(x,z,w,d),top,h,wall,0xc3c4bb)
 if(jamsil&&near){
  // The Olympic complex has a single-storey rectangular apparatus hall.
  // Continue its garage canopy around the corner and split the roof vents.
  kit.box(0,door*.85,-13.75,43,.32,1.7,white)
  kit.box(0,door*.85,-14.62,43,.21,.1,red)
  for(let i=0;i<4;i++){
   const u=2+i*5
   solid(rect(u,0,3,7),top,h-.18,wall,graphite)
   if(fine)for(let j=-3;j<=3;j++)kit.box(u,h-.14,j,3,.08,.19,white)
  }
 }
 if(near)for(let i=-1;i<=1;i++)kit.box(x+i*w*.24,top+(h-top)*.5,z+d*.5,w*.18,(h-top)*.54,.09,graphite)

 for(let i=0;i<p.length;i++){
  const front=i===s.front
  if(far&&!front)continue
  const [u,v]=p[i],[a,b]=p[(i+1)%p.length],l=Math.hypot(a-u,b-v)
  if(l<1)continue
  const dx=(a-u)/l,dz=(b-v)/l
  // Horizontal coordinate increases to the right when seen from the street.
  function at(t,y,offset){
   const along=sign>0?l-t:t
   return [u+dx*along+sign*dz*offset,y,v+dz*along-sign*dx*offset]
  }
  function pane(left,right,low,high,offset,color,lit=false){
   quad(at(left,low,offset),at(left,high,offset),at(right,high,offset),at(right,low,offset),color,lit)
  }
  if(!far&&floors>1){
   const step=(top-door)/(floors-1)
   const n=near?Math.max(1,Math.round(l/(fine?2.7:4))):1
   for(let k=1;k<floors;k++){
    const y=door+(k-1)*step
    for(let j=0;j<n;j++){
     const t=l/n,edge=Math.min(.36,t*.16)
     pane(j*t+edge,(j+1)*t-edge,y+step*.26,y+step*.82,.07,glass,true)
     if(fine&&t>2)pane((j+.5)*t-.04,(j+.5)*t+.04,y+step*.26,y+step*.82,.13,graphite)
    }
    if(near&&l>4)pane(0,l,y+.06,y+.21,.11,s.hq?graphite:0xb8ad9e)
   }
  }
  if(near){
   // Low coping around each roof segment and ground-floor side lights.
   kit.beam(at(0,top+.08,0),at(l,top+.08,0),.18,wall)
   if(!front&&l>4){
    for(let j=1;j<l-2;j+=3.4)pane(j,j+1.6,door*.38,door*.72,.085,glass,true)
    pane(0,l,door*.86,door*.92,.08,red)
   }
  }
  if(!front)continue
  const badge=Math.min(l*.37,door*1.12)
  const end=l-badge
  pane(end,l,0,top,.18,red)
  pane(0,end,door*.82,door,.16,bright)
  if(far)continue
  if(floors>1&&near){
   const mid=end+badge/2,half=Math.min(1.25,badge*.35)
   pane(mid-half,mid+half,.05,door*.62,.25,glass,true)
   pane(mid-.045,mid+.045,.05,door*.62,.33,white)
   kit.beam(at(mid-half-.22,door*.63,.32),at(mid+half+.22,door*.63,.32),.32,white)
  }
  // White geometric 119 numerals, readable in both daylight and evening.
  const cy=floors>1?door+(top-door)*.52:door*.52
  const unit=Math.min(badge/13,(floors>1?top-door:door)/7)
  const stroke=(a,b,c,d)=>pane(end+badge*.5+a*unit,end+badge*.5+b*unit,cy+c*unit,cy+d*unit,.27,white,true)
  for(const j of [-4,-1.6]){
   stroke(j,j+1,-2.5,2.5)
   stroke(j-.55,j,1,1.95)
  }
  stroke(.6,4,1.6,2.5)
  stroke(.6,4,-.55,.35)
  stroke(.6,1.52,.35,1.6)
  stroke(3.08,4,-2.5,1.6)
  stroke(.95,3.08,-2.5,-1.65)
  const bays=Math.max(1,Math.min(s.hq?8:4,Math.floor(end/4.4)))
  for(let j=0;j<bays;j++){
   const t=end/bays,left=t*j+.19,right=t*(j+1)-.19
   pane(left,right,.06,door*.79,.08,0x67808a,true)
   pane(left-.19,left,0,door*.82,.17,wall)
   if(!near)continue
   pane(left,right,.09,door*.22,.13,red)
   for(let k=1;k<=4;k++){
    const y=k*door*.15
    pane(left,right,y,y+.06,.19,0xc4c9c6)
   }
   for(let k=1;k<4;k++){
    const m=left+(right-left)*k/4
    pane(m-.034,m+.034,.1,door*.79,.21,graphite)
   }
  }
  if(near){
   kit.beam(at(0,door*.81,.35),at(end,door*.81,.35),.37,red)
   kit.beam(at(0,door*.785,.51),at(end,door*.785,.51),.075,white,true)
   if(fine&&s.hq)for(let t=1;t<end;t+=3.2)kit.beam(at(t,door,.24),at(t,top,.24),.19,0xe3e2d5)
  }
 }
 flush()
}

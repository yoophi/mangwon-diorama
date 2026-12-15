import {shell,rect} from './tour-shell.js'

// Strokes in small local grids keep the signs legible without a texture atlas.
const police=['111 111 100 111 111 111','101 101 100 010 100 100','111 101 100 010 100 111','100 101 100 010 100 100','100 111 111 111 111 111']
const office=['1110100 0111001','1010100 1000101','1110100 0111001','0000100 1111101','0100000 0010111','0100000 1000001','0111110 1111111']

export function civicModel(kit,s){
 const {solid,quad,flush,wall,glass,roof,near,fine,far}=shell(kit,s)
 const local=s.civic==='office',hq=s.civic==='police'
 const trim=local?0x226b60:0x154483,accent=local?0xc18556:0xf4c147
 const stone=local?0xc5a785:0xa9b8c1,white=0xfff6e1,frame=0x354d57
 const {outline:p,height:h,sign,floors}=s
 const [x,z,r]=s.roof
 const top=h-Math.min(h*.11,1.8,r*.6)
 const base=top/(1+(floors-1)*.82)
 solid(p,-s.depth,top,wall,roof)
 // A recessed, louvred rooftop plant room fits the largest interior clearance.
 const w=Math.min(r*1.35,hq?14:8),d=Math.min(r,6)
 solid(rect(x,z,w,d),top,h,stone,0xb1b8b5)
 if(near)for(let i=-1;i<=1;i++)kit.box(x+i*w*.25,(h+top)/2,z+d/2,w*.19,(h-top)*.52,.09,frame)
 for(let i=0;i<p.length;i++){
  const front=i===s.front
  if(far&&!front)continue
  const [u,v]=p[i],[a,b]=p[(i+1)%p.length],l=Math.hypot(a-u,b-v)
  if(l<.6)continue
  const dx=(a-u)/l,dz=(b-v)/l
  function at(t,y,o){
   const along=sign>0?l-t:t
   return [u+dx*along+sign*dz*o,y,v+dz*along-sign*dx*o]
  }
  function panel(left,right,low,high,depth,c,lit=false){
   quad(at(left,low,depth),at(left,high,depth),at(right,high,depth),at(right,low,depth),c,lit)
  }
  const mid=l/2,entry=Math.min(l*.44,hq?5:local?3.7:2.9)
  const canopy=base*.68
  if(!far){
   panel(0,l,0,base,.035,local?0x9c6246:stone)
   const bays=near?Math.ceil(l/(fine?3.1:5)):1
   const bay=l/bays
   for(let j=0;j<bays;j++){
    const left=j*bay,right=left+bay
    if(!front||left>=mid+entry||right<=mid-entry)
     panel(left+bay*.1,right-bay*.1,base*.15,base*.72,.07,glass,true)
    const step=(top-base)/Math.max(1,floors-1)
    for(let k=1;k<floors;k++){
     const y=base+step*(k-1),gap=bay*(local?.15:hq?.06:.105)
     panel(left+gap,right-gap,y+step*.23,y+step*.84,.06,glass,true)
     if(fine&&bay>1.8)panel(left+bay*.5-.04,left+bay*.5+.04,y+step*.23,y+step*.84,.12,frame)
    }
    if(near&&local&&front&&floors>1&&j>0)kit.beam(at(left,base,.17),at(left,top,.17),.24,accent)
   }
   if(near){
    kit.beam(at(0,top,0),at(l,top,0),.15,stone)
    if(hq)for(let k=1;k<floors;k++){
     const y=base+(k-1)*(top-base)/(floors-1)
     panel(0,l,y,y+.14,.09,stone)
    }
   }
   if(!local)panel(0,l,base*.83,base*.93,.13,trim)
  }
  if(!front)continue
  if(hq&&floors>1){
   panel(mid-entry,mid+entry,base,top,.2,trim)
   if(!far)for(let k=-1;k<=1;k++){
    const t=mid+k*entry*.61
    panel(t-entry*.26,t+entry*.26,base,top-.28,.24,glass,true)
   }
  }
  const side=local?entry:mid
  panel(mid-side,mid+side,canopy,base,.3,trim)
  panel(mid-side,mid+side,canopy-.1,canopy,.32,accent)
  if(far)continue
  panel(mid-entry,mid+entry,0,canopy,.19,frame)
  for(let j=-2;j<2;j++)
   panel(mid+j*entry/2+.045,mid+(j+1)*entry/2-.045,.08,canopy-.06,.23,0x628894,true)
  if(near){
   const detail=local?accent:white
   for(const t of [mid-entry,mid+entry])kit.beam(at(t,0,.45),at(t,canopy,.45),.31,detail)
   kit.beam(at(mid-entry,canopy-.12,.52),at(mid+entry,canopy-.12,.52),.37,detail)
   const text=local?office:police
   const unit=Math.min(side*1.65/text[0].length,(base-canopy)*.72/text.length)
   for(const [row,line] of text.entries()){
    const y=(base+canopy)/2+(text.length/2-row)*unit
    for(const run of line.matchAll(/1+/g)){
     const start=mid+(run.index-line.length/2)*unit
     panel(start,start+unit*run[0].length,y-unit,y,.38,white,true)
    }
   }
  }
 }
 flush()
}

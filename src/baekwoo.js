import {shell,rect} from './tour-shell.js'

// The angled bays along Bongeunsa-ro are part of the original perimeter.
// Keep that line even in the distant silhouette, with no internal parapet.
export function baekwoo(kit,s){
 const {solid,join,quad,box,near,fine,far,flush}=shell(kit,s)
 const p=s.outline,brick=0xa75f46,pier=0xbf7959,frame=0x3d393b,glass=0x526470
 const roof=s.height-1.55,base=3.65
 // A district shows only one terrain tile at a time. Support the complete
 // outline down to its cutaway base where the adjacent tile is absent.
 if(s.districtBase)join(p,p,s.districtBase,-s.depth,0xba9576)
 join(p,p,-s.depth,-1.15,0x897971)
 solid(p,-1.15,roof,brick,0x898c83)
 solid(rect(5.48,4.5,7.96,5),roof,s.height,0x967869,0xb6b1a4)
 if(far){flush();return}
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],l=Math.hypot(u-x,v-z)
  const dx=(u-x)/l,dz=(v-z)/l
  function at(t,h,d){return [x+t*dx-dz*d,h,z+t*dz+dx*d]}
  function panel(a,b,y,t,d,c,lit=false){
   quad(at(a,y,d),at(a,t,d),at(b,t,d),at(b,y,d),c,lit)
  }
  panel(0,l,roof-.22,roof,.055,0xd3c7b4)
  if(near)box((x+u)/2,roof+.095,(z+v)/2,l+.04,.19,.16,0xc0b29e,false,Math.atan2(dz,dx))
  const front=x<-8&&u<-8&&l>1.6
  if(!front&&l<2.6)continue
  const shops=front||z>10&&v>10
  const n=front?1:Math.max(1,Math.round(l/3.6))
  for(let j=0;j<n;j++){
   const a=j*l/n,b=(j+1)*l/n
   const inset=front?.055:Math.min(.43,(b-a)*.18)
   if(shops){
    const color=front?(z<-3?0xeee5cf:z<2?0x594a43:0xdba53d):0x574d47
    panel(a+.1,b-.1,-.94,2.65,.06,0x465053,true)
    panel(a,b,2.65,3.42,.16,color)
    if(near){
     panel(a,a+.16,-.94,base,.12,pier)
     panel((a+b)/2-.04,(a+b)/2+.04,-.9,2.65,.1,frame)
     if(fine)quad(at(a,2.65,.04),at(b,2.65,.04),at(b,2.52,.44),at(a,2.52,.44),color)
    }
   }
   if(front)panel(a,b,base,roof-.35,.04,frame)
   for(let k=0;k<4;k++){
    const y=base+k*2.71
    const left=a+inset,right=b-inset
    panel(left,right,y+.62,y+2.38,.07,glass,true)
    if(!near)continue
    panel(left,right,y+.56,y+.64,.12,frame)
    if(fine){
     const mid=(a+b)/2
     panel(mid-.036,mid+.036,y+.6,y+2.4,.105,frame)
     panel(left,right,y+1.94,y+2,.11,frame)
    }
   }
  }
 }
 if(fine)for(const x of [3,4.4,5.8]){
  box(x,roof+.33,8.4,1.14,.66,.82,0xdad4c9)
  box(x,roof+.34,8.82,.86,.45,.05,0x615d57)
 }
 flush()
}

import {shell,reduce} from './tour-shell.js'

const roofRise=h=>Math.min(2.6,h*.055)
const wardFloors=(s,t)=>Math.max(1,t.floors-Math.round(s.base/4))
export function hospitalGrid(s){
 const t=s.towers[0]
 return [s.base,(t.height-roofRise(t.height)-s.base)/wardFloors(s,t)]
}

// A shallow canopy on a long facade, not a surveyed entrance or a routing pin.
function portico(k,p){
 const {box,wall,trim,glass,fine}=k
 const [a,b]=p.map((v,i)=>[v,p[(i+1)%p.length]]).sort(([a,b],[c,d])=>
  Math.hypot(c[0]-d[0],c[1]-d[1])-Math.hypot(a[0]-b[0],a[1]-b[1]))[0]
 const dx=b[0]-a[0],dz=b[1]-a[1],angle=Math.atan2(dz,dx),w=Math.min(21,Math.hypot(dx,dz)*.72)
 const part=(u,y,width,h,d,c,lit=false)=>box((a[0]+b[0])/2+u*Math.cos(angle),y,(a[1]+b[1])/2+u*Math.sin(angle),width,h,d,c,lit,angle)
 part(0,4.4,w,.48,4,trim)
 part(0,4.18,w*.93,.27,4.1,0x247b81)
 part(0,2,w*.72,4,.62,glass,true)
 for(const sign of [-1,1])part(sign*w*.42,2,.48,4,2.8,wall)
 if(fine)for(let i=-2;i<=2;i++)part(i*w*.14,2,.12,4,.8,trim)
}

export function hospitalModel(kit,s){
 const k=shell(kit,s)
 const {near,fine,far,curtain,solid,box,wall,trim,roof,join,beam}=k
 const p=near?s.outline:k.outline
 const {base,design}=s
 const accent=({ewha:0x367167,kbs:0x367c88,sm:0x468372,brm:0x406990,sn:0x217d92,asan:0x398784})[s.hospital]||0x44768b
 const roofColor=({slate:0x707d86,zinc:0x9da7a6,blue:0x6595b2})[s.roofTone]??(['sm','asan'].includes(s.hospital)?0x709482:roof)
 if(far)solid(p,-s.depth,base,wall,roofColor)
 else{
  join(p,p,-s.depth,.7,roof)
  curtain(p,.7,base-.55,Math.round(base/4),'panes',wall)
  solid(p,base-.55,base,trim,roofColor)
  if(near)portico(k,p)
 }
 for(const t of s.towers){
  const q=near?t.outline:reduce(t.outline,far?10:17)
  const top=t.height-roofRise(t.height),[x,z,r]=t.plant
  const style=['fins','atrium','curve'].includes(design)?'fins':
   ['bar','ribbon','court','terrace'].includes(design)?'panes':'grid'
  curtain(q,base,top,wardFloors(s,t),style,wall)
  box(x,(top+t.height)/2,z,r*1.14,t.height-top,r*.68,trim)
  if(!near)continue
  // Screen the mechanical floor and add steel fins to the ward end walls.
  box(x,t.height-.53,z,r*1.16,.48,r*.7,accent)
  for(const sign of [-1,1]){
   box(x,top+.32,z+sign*r*.54,r*.96,.64,r*.23,0x536671)
   if(fine)for(let j=-2;j<=2;j++)box(x+r*j*.19,top+.71,z+sign*r*.54,r*.15,.17,r*.19,trim)
  }
  for(let i=0;i<q.length;i++){
   const [u,v]=q[i],[a,b]=q[(i+1)%q.length]
   const len=Math.hypot(a-u,b-v)
   if(len<12)continue
   const at=(f,y)=>[u+(a-u)*f,y,v+(b-v)*f]
   const h=top-base
   if(design==='diagonal'){
    const count=Math.ceil(len/14)
    for(let j=0;j<count;j++)beam(at(j/count,base+.5),at((j+1)/count,top-.5),.86,trim)
   }else if(design==='ribbon'||design==='court'||design==='bar'){
    beam(at(.02,top-1),at(.98,top-1),.78,accent)
   }else{
    const f=design==='spine'?.5:.13
    beam(at(f,base+.64),at(f,top-.64),1.2,accent)
    if(fine&&len>22)beam(at(f+1.6/len,base+.64),at(f+1.6/len,top-.64),1.1,trim)
   }
   if(design==='stair')for(let j=1;j<4;j++)beam(at(.2,base+h*j/4),at(.92,base+h*j/4),.8,trim)
  }
 }
 k.flush()
}

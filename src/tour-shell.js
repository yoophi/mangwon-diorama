// Materials are artistic choices. All profile coordinates are in site-local metres.
import * as T from 'three'

// Cladding, glass, trim and roof.
const colors={
 ice:[0xd1dfe0,0x51879b,0xf0eee1,0x75949d], steel:[0xa7b8bf,0x3d6377,0xcedade,0x657886],
 silver:[0xc6cac6,0x638091,0xf0ebe1,0x898f91], glass:[0x96bbc1,0x377e93,0xe9f3ea,0x749ba5],
 cream:[0xeee7d7,0x53636c,0xfff3d8,0xada69a], sand:[0xd5bfa0,0x605c57,0xf6e3bd,0x918880],
 cocoa:[0x926f5b,0x414951,0xccab85,0x826c61], clay:[0xb7654b,0x414856,0xf2c5a0,0x855a48],
 brick:[0x974e3d,0x404653,0xd18962,0x4a5864], jade:[0x5d9077,0x763f34,0xd7ad6b,0x39474e],
 graphite:[0x46515c,0x273944,0xa2b3b7,0x626d76], brass:[0xc4a475,0x5c6870,0xefdcb0,0x948978]
}
export function rect(x,z,w,d){
 return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
}
export function scale(p,w,d=w,x=0,z=0){
 return p.map(([a,b])=>[a*w+x,b*d+z])
}
// Drop the least significant corners only on distant meshes.
export function reduce(points,count){
 const p=points.slice()
 while(p.length>count){
  let best=Infinity,k=0
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[a,b]=p[(i+1)%p.length],[c,d]=p[(i+p.length-1)%p.length]
   const area=Math.abs((x-a)*(d-b)-(z-b)*(c-a))
   if(area<best){best=area;k=i}
  }
  p.splice(k,1)
 }
 return p
}
export function shell(kit,s){
 const {level,near,fine,add}=kit
 const [wall,glass,trim,roof]=colors[s.palette]
 const far=level===1,outline=reduce(s.outline,far?12:near?100:26)
 // Batch panels before passing them to modelKit. A full facade has thousands
 // of panes but needs just one position/index buffer per tint.
 const groups=new Map()
 function batch(c,lit){
  const key=c*2+Number(lit)
  if(!groups.has(key))groups.set(key,{p:[],index:[],c,lit})
  return groups.get(key)
 }
 function quad(a,b,c,d,color,lit=false){
  const g=batch(color,lit),i=g.p.length/3
  g.p.push(...a,...b,...c,...d)
  g.index.push(i,i+1,i+2,i,i+2,i+3)
 }
 function cap(p,y,c){
  const g=batch(c,false),base=g.p.length/3
  const triangles=T.ShapeUtils.triangulateShape(p.map(([u,v])=>new T.Vector2(u,v)),[])
  for(const [x,z] of p)g.p.push(x,y,z)
  for(const [a,b,d] of triangles)g.index.push(base+a,base+d,base+b)
 }
 function join(p,q,y,h,c,lit=false){
  for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length
   const [x,z]=p[i],[a,b]=p[j],[u,v]=q[i],[r,t]=q[j]
   quad([x,y,z],[u,h,v],[r,h,t],[a,y,b],c,lit)
  }
 }
 function solid(p,y,h,c,top=roof,lit=false){
  join(p,p,y,h,c,lit)
  cap(p,h,top)
 }
 function curtain(p,b,t,n,style='panes',c=wall){
  solid(p,b,t,glass,roof,true)
  if(far||t-b<2)return
  const vertical=style==='fins'||style==='ribs',masonry=style==='grid'||style==='hotel'
  const levels=Math.min(fine?70:near?34:7,Math.max(1,n))
  const step=(t-b)/levels
  // Follow the normal of each street elevation, including re-entrant corners.
  const sign=Math.sign(T.ShapeUtils.area(p.map(([x,z])=>new T.Vector2(x,z))))
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],l=Math.hypot(x-u,z-v)
   if(l<.3)continue
   function at(f,h,r){return [x+(u-x)*f+sign*r*(v-z)/l,h,z+(v-z)*f-sign*r*(u-x)/l]}
   function panel(a,b,y,t,r,color){
    quad(at(a,y,r),at(a,t,r),at(b,t,r),at(b,y,r),color)
   }
   const thick=Math.min(step*.44,step*(masonry?.35:vertical?.08:.135))
   for(let k=0;k<levels;k++){
    const y=b+step*k
    panel(0,1,y,y+thick,.09,c)
   }
   panel(0,1,t-Math.min(.8,step*.14),t,.11,trim)
   if(!near)continue
   const bays=Math.min(60,Math.max(1,Math.round(l/(fine?(vertical?2:3.5):5.5))))
   const side=Math.min(.42,(masonry?.76:vertical?.56:.17)*bays/l)
   for(let j=0;j<bays;j++){
    const a=j/bays,e=(j+side)/bays
    panel(a,e,b,t,.16,c)
    if(fine&&vertical)quad(at(a,b,.16),at(a,b,.57),at(a,t,.57),at(a,t,.16),trim)
    if(fine&&masonry)for(let k=0;k<levels;k++){
     if((j*37+k*13+i*17)%11>1)continue
     panel(e,(j+1)/bays,b+k*step+thick,b+(k+1)*step-.16,.06,0x7c8788)
    }
   }
  }
 }
 function flush(){
  for(const {p,index,c,lit} of groups.values()){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setIndex(index);g.computeVertexNormals()
   add(g,c,lit)
  }
 }
 return {...kit,s,far,wall,glass,trim,roof,outline,quad,cap,join,solid,curtain,flush}
}

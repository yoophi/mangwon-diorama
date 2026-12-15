import {shell} from './tour-shell.js'
import {ShapeUtils,Vector2,BufferGeometry,Float32BufferAttribute} from 'three'

const stone=0xafa99d,metal=0x263644,edge=0x566472,glass=0x7399a7,roof=0xb3b9b9
const paving=0xbab6a9,paint=0xede8d5
export function seochoGallery(kit,s){
 const {solid,box,quad,skin,oval,near,fine,far,flush}=shell(kit,s)
 const grade=z=>Math.max(0,14-z)*s.slope
 // Ramp and parking stripes share a plane, even on the steeper city terrain.
 function slab(p,c){
  const top=p.map(([x,z])=>[x,grade(z),z])
  skin([p.map(([x,z])=>[x,-s.depth,z]),top],stone)
  const face=new BufferGeometry()
  face.setAttribute('position',new Float32BufferAttribute(top.flat(),3))
  face.setIndex(ShapeUtils.triangulateShape(p.map(([x,z])=>new Vector2(x,z)),[]).flatMap(([i,j,k])=>[i,k,j]))
  face.computeVertexNormals()
  kit.add(face,c)
 }
 const g=s.gallery
 slab(s.outline,0x777d7e)
 slab([s.outline[5],s.outline[6],s.outline[7],[15,14],[-14,14]],paving)
 solid([[-13,14],[-13,20],[15,20],[15,14]],-s.depth,0,paving,paving)
 solid(g,-s.depth,5.8,stone)
 solid(g,5.8,18.8,metal,roof)
 // Unequal folded screens frame the recessed central glass wall.
 const west=[[-13.43,13],[-13.64,21.89],[-11.18,25.2],[-3.45,24],[-3.45,13.12]]
 const east=[[2.65,16.98],[2.65,24],[16.22,25],[16.22,21.68],[12.26,16.75]]
 for(const wing of [west,east])solid(wing,5.5,s.height,0x334655,edge)
 const front=[[-3.45,13.12],[.02,17.32],[2.65,17.28]]
 solid([...front,[2.65,20],[-3.45,20]],1.4,19.9,glass,edge,!far)
 box(.32,5.16,13.7,7.52,.36,7.96,metal)
 if(far){flush();return}
 // Screen folds are specified clockwise in local X/Z. Offset the grid outwards.
 function screen(a,b,low,high,atrium=false){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz)
  const at=(f,y,d)=>[x+f*dx-d*dz/len,y,z+f*dz+d*dx/len]
  function panel(l,r,y,t,d,c,lit=false){
   quad(at(l,y,d),at(l,t,d),at(r,t,d),at(r,y,d),c,lit)
  }
  const bays=Math.ceil(len/(fine?1.18:2.1))
  for(let j=0;j<bays;j++){
   const f=j/bays
   if(near&&!atrium)panel(f,(j+1)/bays,low,high,.04,j%3===1?0x415464:0x394957)
   panel(f,f+.082/len,low,high,.09,metal)
   if(fine&&!atrium)for(let k=1;k<6;k++){
    const u=(j+k/6)/bays
    panel(u,u+.035/len,low,high,.07,edge)
   }
  }
  for(let i=0;i<=6;i++){
   const y=low+(high-low-.12)*i/6
   panel(0,1,y,y+.12,.12,metal)
   if(near&&!atrium&&i===5)panel(.04,.96,y+.14,y+.38,.1,0x648490,true)
  }
 }
 for(const wing of [west,east])for(let i=0;i<wing.length;i++)screen(wing[i],wing[(i+1)%wing.length],5.5,s.height)
 for(let i=1;i<front.length;i++)screen(front[i],front[i-1],1.4,19.9,true)
 box(.32,3.06,14.82,6.5,3.24,.32,glass,true)
 for(const x of [-3.03,3.67])for(const z of [10.25,12.15,14.05])box(x,2.47,z,.2,5.1,.2,edge)
 for(let i=0;i<10;i++){
  const z=9.96+i*.39
  const h=grade(9.76)+(i+1)*.16
  box(.32,h/2-.04,z,6.42,h+.08,.4,stone)
 }
 const landing=grade(9.76)+1.6
 box(.32,landing/2,14.28,6.42,landing,1.25,stone)
 if(near){
  // Reveal stone joints at the base and vertical panel seams along the hall.
  for(let i=0;i<g.length;i++){
   const [x,z]=g[i],[u,v]=g[(i+1)%g.length]
   const len=Math.hypot(u-x,v-z)
   const at=(t,y,d)=>[x+((u-x)*t-(v-z)*d)/len,y,z+((v-z)*t+(u-x)*d)/len]
   const count=Math.ceil(len/1.85)
   for(let k=0;k<count;k++){
    const t=len*k/count
    quad(at(t,0,.04),at(t,5.43,.04),at(t+.042,5.43,.04),at(t+.042,0,.04),0x817f79)
    if(i>=3&&i<=5)quad(at(t,5.8,.06),at(t,18.7,.06),at(t+.13,18.7,.06),at(t+.13,5.8,.06),edge)
   }
   for(let j=1;j<5;j++){
    const y=j*1.12
    quad(at(0,y,.06),at(0,y+.04,.06),at(len,y+.04,.06),at(len,y,.06),0x817f79)
   }
   if(i>=3&&i<=5)kit.beam(at(0,18.72,0),at(len,18.72,0),.24,edge)
  }
  for(let j=0;j<5;j++)box(-2.78+j*1.55,3.25,14.6,.11,3.74,.15,metal)
  for(let i=0;i<7;i++)box(.32,4.92,10.02+i*.67,7.38,.13,.11,edge,i%2===0)
  for(const x of [-3.01,3.65])kit.beam([x,grade(9.76)+1.06,9.9],[x,grade(9.76)+2.5,13.63],.09,edge)
  for(const x of [-11,-8.6,-6,6.1,8.55,11.1]){
   const z=x<0?11.65:15.62
   box(x,.48,z,1.75,.97,1.64,0x727a70)
   oval(x,2.63,z,1.55,3.79,1.55,0x3c674d,.15,false,7)
   oval(x,.99,z,1.81,.54,1.73,0x698348,.77,false,7)
  }
  for(const x of [-7.8,7.8]){
   box(x,18.96,44,3.1,.32,37,roof)
   for(let i=0;i<5;i++)box(x,19.16,30+i*7,2.82,.12,5.72,0x799197)
  }
 }
 function stripe(x,z,w,d){
  const p=(a,b)=>[a,grade(b)+.034,b]
  quad(p(x,z),p(x,z+d),p(x+w,z+d),p(x+w,z),paint)
 }
 for(const start of [-16.2,4.2]){
  stripe(start,6.82,12,.11)
  for(let j=0;j<=4;j++)stripe(start+j*3,1.7,.105,5.17)
 }
 if(near)for(const [x,c] of [[-14.7,0x344353],[-8.7,paint],[-5.7,0x969da4],[5.7,metal],[11.7,paint]]){
  const body=(w,l,h)=>[[-w,-l],[-w,l],[w,l],[w,-l]].map(([u,v])=>[x+u,h+grade(4+v),4+v])
  skin([body(.88,2.12,0),body(.93,2.19,.79)],c)
  skin([body(.93,2.19,.79),body(.83,1.54,.86)],c)
  skin([body(.83,1.54,.86),body(.73,1.03,1.45)],metal)
  quad(...body(.73,1.03,1.45),c)
  if(fine)for(const u of [-.65,.65])box(x+u,.58+grade(1.78),1.78,.44,.17,.08,paint)
 }
 flush()
}

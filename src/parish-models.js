import * as T from 'three'
import {shell} from './tour-shell.js'

const brick=0xac6850,stone=0xc5baa6,bronze=0x555852,glass=0x456172
function cross(k,x,z,h,size){
 const w=size*.087
 k.box(x,h-size*.5,z,w,size,w,bronze)
 k.box(x,h-size*.31,z,size*.61,w,w,bronze)
 k.box(x,h-size*.31,z,w,w,size*.61,bronze)
}

// Local -X faces the river. The church, campanile and cloister share
// one municipal footprint. Keep the courtyard open above the podium.
function jeoldusan(k){
 const {s,box,solid,oval,dome,far,near,fine}=k
 solid(k.outline,-s.depth,1.05,0x887869,stone)
 const n=far?7:near?32:14
 oval(-20,(8.4-s.depth)/2,-6.6,17.5,8.4+s.depth,17.5,brick,1,false,n)
 oval(-20,8.49,-6.6,20,.25,20,bronze,1,false,n)
 if(far)oval(-20,9.3,-6.6,20,1.4,20,stone,.52,false,n)
 else dome(-20,8.6,-6.6,20,1.4,20,0xb5a993)
 box(-8,4.29,-6.65,14,8.58,15.6,brick)
 box(-8,8.7,-6.65,16,.24,18,0x8f897d)
 // Three sides of the museum face the inner cloister.
 for(const [x,z,w,d] of [[12.7,13.9,34,7],[12.7,-.9,34,6.5],[26.6,6.3,6.2,9.6]]){
  box(x,4,z,w,8,d,brick)
  box(x,8.25,z,w+1.6,.5,d+1.4,stone)
 }
 // Split stone bell wall with a long slit of sky.
 box(.4,8.8,-3.8,3.4,17.6,2.8,stone)
 box(.4,8.8,.2,3.4,17.6,1.6,stone)
 box(.4,17.9,-2.1,3.4,1,6.2,stone)
 cross(k,.4,.2,20,2.1)
 if(far)return
 box(.4,14.8,-1.47,1.14,1.25,1.13,bronze)
 for(const z of [-14.5,1.2])box(-8,5.25,z,9,1.72,.2,glass,true)
 for(const z of [-4.25,17.5])box(14,4.72,z,27,1.54,.24,glass,true)
 box(1.25,6.15,6,5,.34,10,stone)
 for(let i=0;i<6;i++)oval(2.7,3.3,1.65+i*1.72,.44,5.55,.44,stone,1,false,8)
 if(!near)return
 for(const z of [-4.43,17.68])for(let i=0;i<13;i++){
  box(1+i*2.24,4.65,z,.17,1.96,.23,bronze)
  if(i%2===0)box(1+i*2.24,7.24,z,.22,1.8,.68,stone)
 }
 for(let j=0;j<9;j++){
  const a=1.7+j*.35
  box(-20+8.73*Math.cos(a),4.8,-6.6+8.73*Math.sin(a),.2,3.6,.42,glass,true,a)
 }
 if(fine)for(let i=0;i<10;i++)box(5.6+i*.38,1.15+i*.095,6.3,.42,.2+i*.19,5.5,stone)
}

// Split each roof triangle at the ridge before raising it. Concavities
// and setback corners remain inside the source outline.
function gable(k,p,at,tint){
 const triangles=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
 const vertices=[]
 for(const ids of triangles)for(const side of [-1,1]){
  const cut=[]
  for(let i=0;i<3;i++){
   const a=p[ids[i]],b=p[ids[(i+1)%3]]
   if(side*a[1]>=0)cut.push(a)
   if(a[1]*b[1]<0)cut.push([a[0]-a[1]*(b[0]-a[0])/(b[1]-a[1]),0])
  }
  for(let j=2;j<cut.length;j++)for(const i of [0,j,j-1]){
   const [x,z]=cut[i]
   vertices.push(x,at(z),z)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.computeVertexNormals()
 k.add(geometry,tint)
}

// The projecting stair bay faces the planting beds on the street side.
function seongsanEntrance({box,far,near,fine}){
 const x=-8.24
 box(x,6.6,11.68,4.1,14.8,2.94,brick,false,.15)
 box(x,14.35,11.68,4.42,.7,3.25,bronze,false,.15)
 if(far)return
 box(x+.52,8.03,13.32,.7,10.6,.21,glass,true,.15)
 box(x-1,11.63,13.1,.18,2.67,.22,0xf8efe6)
 box(x-1,12.12,13.1,1.42,.2,.22,0xf8efe6)
 box(-11.48,3.23,8.57,2.48,3.45,.34,glass,true,.15)
 box(-11.48,5.12,9.08,2.93,.29,1.86,stone,false,.15)
 if(!near)return
 for(let i=0;i<9;i++)box(-11.58-i*.06,.75-i*.095,9+i*.4,2.49,1.85-i*.19,.42,stone,false,.15)
 for(let i=0;i<8;i++)box(x+.52,3.65+i*1.28,13.46,.74,.12,.13,bronze,false,.15)
 for(let i=0;i<6;i++){
  const u=-4+i*3.05
  box(u,7.63,11.25+u*.148,2.45,.79,.24,glass,true,.148)
  if(fine)box(u,8.13,11.25+u*.148,2.76,.13,.48,stone,false,.148)
 }
}

function yanghwaEntrance({box,near,fine}){
 // The oblique west wall faces the memorial court.
 const a=1.233,c=Math.cos(a),r=Math.sin(a)
 function panel(t,h,w,b,d,tint,lit=false){
  box(-12.07+c*t-r*d*.42,h,2.19+r*t+c*d*.42,w,b,d,tint,lit,a)
 }
 panel(0,9.5,6.92,19.18,.4,bronze)
 panel(-1.03,10.25,4.38,17.7,.66,0x643f43)
 panel(2.15,9.6,1.74,18.3,.57,glass,true)
 panel(0,3.46,6.94,.33,1.98,bronze)
 if(!near)return
 for(let i=1;i<5;i++)panel(2.15,i*3.73,2.19,.25,.82,stone)
 if(fine)for(let i=0;i<15;i++)panel(-3+i*.28,11.41,.045,15.2,.78,0x50363a)
}

function nave(k){
 const {s,outline:p,box,near,fine,far}=k
 const main=s.profile==='church'||s.profile==='seongsan'
 const mission=s.profile==='mission'
 const h=s.height,sign=main||mission?Math.min(h*.21,3.2):0
 const roof=h-sign,rise=s.pitched?Math.min(roof*.36,s.d*.24):0
 const at=z=>roof-rise*Math.min(1,Math.abs(z)*2/s.d)
 const tint=s.profile==='seongsan'?0xa5624d:mission?0x6d797d:parseInt(s.roofColor.slice(1),16)
 const wall=mission?0xcac1ae:s.profile==='visitor'?0xcac3b0:s.pitched?brick:0xc7b59b
 if(!rise)k.solid(p,-s.depth,roof,wall,tint)
 else gable(k,p,at,tint)
 const bays=[]
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z)
  if(rise){
   const top=[[x,z]]
   if(z*v<0)top.push([x-z*(u-x)/(v-z),0])
   top.push([u,v])
   for(let j=1;j<top.length;j++){
    const [a,b]=top[j-1],[c,d]=top[j]
    k.quad([a,-s.depth,b],[c,-s.depth,d],[c,at(d),d],[a,at(b),b],wall)
   }
  }
  if(s.profile==='visitor'&&x< -13&&v>z)continue
  if(length>1.8)bays.push({x,z,u,v,length})
  else if(mission&&!far&&length>.92){
   // Recessed glazing between the two stepped concrete end walls.
   const y=at((z+v)/2)
   const a=Math.atan2(v-z,u-x)
   box((x+u)/2-.04*Math.sin(a),y*.52,(z+v)/2+.04*Math.cos(a),
    length*.54,y*.69,.11,glass,true,a)
   if(near)box(x,y*.49,z,.19,y*.98,.19,stone)
  }
 }
 if(s.profile==='seongsan')seongsanEntrance(k)
 else if(sign){
  // Select a supported ridge end even on an L-shaped plan.
  const ends=[]
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
   if((z>0)!==(v>0))ends.push(x-z*(u-x)/(v-z))
  }
  ends.sort((a,b)=>a-b)
  let end=0,span=0
  for(let i=1;i<ends.length;i+=2)if(ends[i]-ends[i-1]>span){
   span=ends[i]-ends[i-1];end=ends[i-1]
  }
  const x=end+Math.min(1.65,span/2),w=Math.min(span*.22,s.d*.22,2.4)
  if(main&&w>.6)box(x,roof*.89,0,w,roof*.26,w,stone)
  cross(k,x,0,h,sign+.22)
 }
 if(far)return
 if(s.profile==='visitor')yanghwaEntrance(k)
 const levels=Math.min(6,Math.max(1,s.floors||2),Math.max(1,Math.floor((roof-rise)/2.5)))
 const step=(roof-rise)/levels
 bays.sort((a,b)=>b.length-a.length)
 let budget=fine?670:near?310:72
 for(const {x,z,u,v,length} of bays){
  const a=Math.atan2(v-z,u-x),c=Math.cos(a),r=Math.sin(a)
  function panel(t,y,w,b,d,color,lit=false){
   box(x+c*t-r*d*.38,y,z+r*t+c*d*.38,w,b,d,color,lit,a)
  }
  const count=near?Math.min(18,Math.max(1,Math.floor(length/3))):1
  for(let j=0;j<count;j++){
   const t=(j+.5)*length/count,width=length/count
   for(let i=0;i<levels;i++){
    if(--budget<0)return
    const y=step*(i+.55)
    panel(t,y,width*(near&&main?.41:.69),step*.58,.16,glass,true)
    if(near&&budget>0){
     panel(t,y-step*.31,width*.79,.13,.27,stone)
     budget--
    }
    if(fine&&budget>0){
     panel(t,y,.075,step*.58,.22,bronze)
     budget--
    }
   }
  }
 }
}

export function parishModel(kit,s){
 const k=shell(kit,s)
 if(s.profile==='jeol')jeoldusan(k)
 else nave(k)
 k.flush()
}

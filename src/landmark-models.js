import * as T from 'three'
const {cos,sin,PI,abs}=Math
const silver=0xc8d4d6,glass=0x477182,stone=0xe2daca,slate=0x384550,wood=0xa14732,jade=0x367369

export function lotte({skin,ring,near,fine,level,beam}){
 // Rounded square at grade, continuously tending towards a circle at the crown.
 function point(a,y,extra=0){
  const t=y/555,r=39-10*t-13*t*t+extra
  const u=v=>Math.sign(v)*Math.pow(abs(v),.49+.51*t)
  return [r*u(cos(a)),y,r*u(sin(a))]
 }
 const n=level===1?4:near?18:9
 skin(Array.from({length:n+1},(_,i)=>ring(a=>point(a,i?493*i/n:-6))),0x6997ac)
 for(const side of [-1,1]){
  const m=near?16:6
  const rows=[493,520,555].map(y=>Array.from({length:m+1},(_,i)=>{
   const f=(y-493)/62,a=.04+.32*f+(PI-.08-.64*f)*i/m
   return point(side*a,y-22*f*Math.pow(abs(cos(a)),6))
  }))
  skin(rows,silver,false)
  if(near)for(const i of [0,m])for(let k=1;k<rows.length;k++)beam(rows[k-1][i],rows[k][i],1.1,0x536e81,true)
 }
 if(level===1)return
 const step=fine?1:near?2:9
 for(let i=step;i<=123;i+=step){
  const y=i*493/123
  skin([ring(a=>point(a,y-1,.2)),ring(a=>point(a,y,.2))],i%9===0?glass:0xc1d7dc,true,i%9===0)
 }
 if(near)for(let k=0;k<8;k++)for(let j=0;j<n;j++){
  const a=PI*(k+.5)/4
  beam(point(a,493*j/n,.45),point(a,493*(j+1)/n,.45),1.18,silver)
 }
}
export function namsan({oval,near,level,beam}){
 const part=(a,b,w,d,c,lit=false)=>oval(0,(a+b)/2,0,w,b-a,w,c,d/w,lit)
 part(-12,9,45,42,stone);part(9,13,42,32,glass)
 part(13,111,17,12,stone);part(111,118,12,34,stone)
 part(118,135.7,34,30,0x344958,true)
 if(level>1)for(let i=0;i<5;i++)part(118+i*4,119.35+i*4,35-i*.55,35-i*.55,stone)
 if(near)for(let i=0;i<24;i++){
  const a=PI*i/12
  beam([17*cos(a),118,17*sin(a)],[15*cos(a),135,15*sin(a)],.52,silver)
 }
 if(level===1){part(135.7,236.7,9,1,0xad6460);return}
 for(let i=0;i<12;i++){
  const y=135.7+101*i/12,h=101/12,r=4.5-i*.32,c=i%2?0xd44a3e:stone
  part(y,y+h,r*(near?.93:2),r*(near?.78:1.85),c)
  if(near)for(let j=0;j<4;j++){
   const pt=(k,f)=>[(r-f*.32)*cos(k*PI/2),y+h*f,(r-f*.32)*sin(k*PI/2)]
   beam(pt(j,0),pt(j,1),.46,c);beam(pt(j,0),pt(j+1,1),.34,c)
  }
 }
}
function roof({skin,box,near,beam},w,d,y,h){
 const rows=[0,.3,1].map(t=>{
  const a=(w-t*d*.91)/2,b=d*(1-t*.985)/2
  return [[-a,b],[0,b],[a,b],[a,0],[a,-b],[0,-b],[-a,-b],[-a,0]].map(([x,z])=>[x,y+h*t+(x&&z?.22*h:0)*(1-t),z])
 })
 skin(rows,slate)
 skin([rows[0].map(([x,v,z])=>[x,v-.44,z]),rows[0]],jade)
 box(0,y-.25,0,w*.88,.5,d*.85,wood)
 box(0,y+h,0,w-d*.87,.42,.52,0x727878)
 if(near)for(const i of [0,2,4,6])for(let j=1;j<3;j++)beam(rows[j-1][i],rows[j][i],.33,0x838581)
}
export function gate(kit,s){
 const {box,near,add,level}=kit
 const palace=s.id==='palace',east=s.id==='east',w=palace?41:30,h=palace?9:7
 if(level===1){
  box(0,h/2,0,w,h,14,stone)
  for(const y of [h+3,h+9]){
   box(0,y,0,w-7,6,9,wood);roof(kit,w-3,14,y+2,3)
  }
  return
 }
 const shape=new T.Shape()
 shape.moveTo(-w/2,-8)
 for(const x of palace?[-10,0,10]:[0]){
  shape.lineTo(x-2.8,-8);shape.lineTo(x-2.8,3)
  shape.absarc(x,3,2.8,PI,0,true);shape.lineTo(x+2.8,-8)
 }
 shape.lineTo(w/2,-8);shape.lineTo(w/2,h);shape.lineTo(-w/2,h);shape.closePath()
 add(new T.ExtrudeGeometry(shape,{depth:14,bevelEnabled:false,curveSegments:near?9:3}).translate(0,0,-7),0xbab1a0)
 for(const sign of [-1,1])box(0,h+.16,6.8*sign,w,.4,1,stone)
 for(let i=0;i<2;i++){
  const a=w-6-i*3,y=h+i*5.5
  box(0,y+2,0,a,4,8,jade,true)
  if(level>1)for(const sign of [-1,1])for(let k=0;k<=5;k++)box(a*(k/5-.5),y+2,sign*4.1,.76,4.2,.72,wood)
  box(0,y+3.8,0,a+2,.68,10,wood)
  roof(kit,a+5,14,y+4.3,i?4.6:3)
 }
 if(east&&level>1)for(let i=0;i<20;i++){
  const a=(i+.5)*PI/21
  box(19*cos(a),2,19*sin(a)+1,3.2,6,3.2,0xb0a99a,false,a+PI/2)
  box(19*cos(a),5.2,19*sin(a)+1,3.3,.5,3.3,slate,false,a+PI/2)
 }
}
export function ddp({skin,near,fine,level}){
 // Cross sections along the two curved wings of the surveyed footprint.
 const paths=[
 [[27,-137,1,9],[23,-112,19,19],[19,-75,28,28],[13,-22,34,34],[12,6,32,32],[-8,29,31,30],[-42,49,28,26],[-63,78,30,23],[-51,102,30,21],[-23,106,30,21],[26,97,21,18],[78,82,14,11],[92,79,.3,6]]]
 const count=level===1?8:near?48:20,steps=near?18:8
 for(const path of paths){
  const curve=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)))
  function line(i,a,r=1){
   const t=i/count,p=curve.getPoint(t),dir=curve.getTangent(t)
   const u=t*(path.length-1),j=Math.min(path.length-2,Math.floor(u))
   const read=k=>path[j][k]+(path[j+1][k]-path[j][k])*(u-j)
   const b=read(2)*r*Math.cos(a)
   return [p.x-b*dir.z,read(3)*(.56+.44*r*sin(a)),p.z+b*dir.x]
  }
  const rows=(a,b,r=1)=>Array.from({length:count+1},(_,i)=>Array.from({length:steps+1},(_,j)=>line(i,a+(b-a)*j/steps,r)))
  skin(rows(-.73,PI+.73),0xb5c1c6,false)
  const foot=rows(-.73,PI+.73,.83)
  for(const j of [0,steps]){
   const edge=foot.map(row=>row[j])
   skin([edge,edge.map(([x,,z])=>[x,-5,z])],glass,false,true)
  }
  skin(rows(PI+.73,2*PI-.73),0x72848c,false)
  if(near)for(let i=2;i<count;i+=fine?2:4){
   skin([i,i+.077].map(k=>Array.from({length:steps+1},(_,j)=>line(k,-.73+(PI+1.46)*j/steps,1.004))),0x8999a1,false)
  }
 }
}
export function peace({box,skin,near}){
 box(0,-1.7,0,76,5.6,55,0xd6c7b5)
 for(const sign of [-1,1]){
  box(10*sign,6,0,4,21,9,stone)
  const row=f=>[0,9,17,24,31].map((x,i)=>[sign*x,[16,17,18,21,24][i]-f*2.8,[8,7,5,2,-3][i]])
  const front=row(0),back=front.map(([x,y,z])=>[x,y,-10-z*.3])
  const lower=a=>a.map(([x,y,z])=>[x,y-2.7,z])
  skin([front,back],0xf9e9ce,false)
  skin([front,lower(front)],0xd5b681,false)
  skin([back,lower(back)],stone,false)
  skin([lower(front),lower(back)],0x9f503c,false)
  if(near)for(const face of [-1,1])for(let i=0;i<6;i++)box(sign*10,8+i*.6,face*4.56,4,.34,.15,i%2?0x335c79:wood)
 }
}
export function arena({oval,dome,near,beam,level},s){
 const ball=s.id==='dome',w=ball?148:146,d=ball?211:146,y=ball?27:17
 oval(0,y/2-4,0,w*.85,y+8,d*.85,glass,1.15,true)
 oval(0,y,0,w,3,d,silver)
 dome(0,y+1,0,w,ball?38:14,d,ball?0xe6e8e4:0xabbec2)
 if(level>1)oval(0,y*.55,0,w*.94,1.4,d*.94,stone)
 if(near)for(let i=0;i<40;i++){
  const a=i*PI/20
  const pt=(k,h)=>[cos(a)*w*k,h,sin(a)*d*k]
  beam(pt(.44,-2),pt(.5,y),1.2,stone)
  for(let j=0;j<8;j++){
   const q=t=>pt(.501*cos(t*PI/16),y+1+(ball?38:14)*sin(t*PI/16))
   beam(q(j),q(j+1),.38,0x9fadb1)
  }
 }
}

export function hall(kit){
 const {box,near,level}=kit
 for(let i=0;i<2;i++){
  const w=62-i*10,d=46-i*8,y=2+i*2
  box(0,y-6,0,w,12,d,0xcac4b7)
  if(near)for(const side of [-1,1]){
   for(const x of [-1,1])box(x*w*.3,y+1,d/2*side,w*.36,.35,.32,stone)
   for(let j=-9;j<=9;j++)if(abs(j)>2)box(j*w/20,y+.63,d/2*side,.35,1.26,.35,stone)
  }
  const a=29-i*6,b=19-i*4,v=4+i*7
  box(0,v+3.1,0,a,6.2,b,0x29624e,true)
  if(level>1)for(const sign of [-1,1]){
   for(let j=0;j<=5;j++)box(a*(j/5-.5),v+3,sign*b*.51,1,6.4,1,wood)
   for(let j=1;j<=3;j++)box(a*sign*.51,v+3,b*(j*.25-.5),1,6.4,1,wood)
  }
  box(0,v+5.8,0,a+3,.65,b+3,wood)
  roof(kit,a+8,b+8,v+6.3,i?7:4)
 }
 if(near)for(let j=0;j<10;j++)box(0,-1-j*.42,18+j,12,10,1.2,stone)
}
export function parc({box,near,fine,beam},s){
 const h=s.height,red=0xb93627
 box(0,h*.5-5,0,44,h+10,48,0x477084)
 for(const sign of [-1,1]){
  for(const u of [-1,1]){
   box(22*sign,h/2,24*u,3.4,h,3.4,red)
   if(near)for(let j=0;j<5;j++){
    const y=h*j/5
    beam([sign*22,y,24.4*u],[sign*14,y+13,24.4*u],1.4,red)
    beam([22.4*sign,y,24*u],[22.4*sign,y+13,16*u],1.4,red)
   }
  }
  if(near)for(let i=-3;i<=3;i++){
   box(i*5.2,h/2,24.03*sign,.3,h,.42,silver)
   box(22.03*sign,h/2,i*5.7,.42,h,.3,silver)
  }
 }
 for(let i=1;i<=5;i++)box(0,h*i/5-1.25,0,46,2.35,50,red)
 if(near)for(let i=1;i<(s.id==='parc'?69:53);i+=fine?1:2){
  box(0,h*i/(s.id==='parc'?69:53),0,44.15,.68,48.15,0x8faab5,i%4===1)
 }
 box(0,h-.25,0,38,.5,42,slate)
}
export function museum({box,near,level}){
 for(const side of [-1,1]){
  const x=side*111
  box(x,4,0,176,42,109,0xbfb6a4)
  box(x,26,0,178,4,110,glass,true)
  box(x,29,0,181,3,114,stone)
  box(x,9,54,161,9,3,glass,true)
  if(near)for(let j=-9;j<=9;j++)box(x+j*8.7,14,56,1.35,24,2,stone)
  box(x,19,55,172,7,3,0xd7d0c1)
  box(x,28,1,143,6,76,0xaaa69c)
 }
 box(0,29,0,88,8,111,stone)
 box(0,24,0,76,2,105,slate)
 box(0,-5,0,62,10,110,0xbebbad)
 box(0,-2,98,76,5,22,stone)
 if(level>1)for(let j=0;j<12;j++)box(0,-6.5-j*.31,56+j*1.5,52,13,1.6,stone)
}
export function raim({add,oval,skin,ring,near,beam}){
 const profile=[[-4,15],[3,18],[7,20],[12,21],[17,20],[21,17.5],[24,13],[26,8],[27,.01]]
 skin(profile.map(([y,r])=>ring(a=>[cos(a)*r,y,sin(a)*r])),0xc5cacf)
 oval(0,2,1,38,7,39,glass,1,true)
 if(near)for(let i=1;i<8;i++){
  const [y,r]=profile[i]
  add(new T.TorusGeometry(r,.065,3,32).rotateX(PI/2).translate(0,y,0),0x8f9a9e)
 }
 for(let i=-1;i<=1;i+=2){
  beam([0,5,22],[i*12,8,18],1.4,silver)
  beam([i*12,8,18],[i*7,0,19],1,silver)
 }
}
export function station({box,dome,oval,near,level}){
 const brick=0xa65e49,patina=0x679381
 box(0,4,0,134,17,21,brick)
 box(0,13,0,135,1.7,23,stone)
 box(0,14,0,130,1,20,slate)
 for(const x of [-50,0,50]){
  const main=x===0
  box(x,6,3,23,20,27,brick)
  box(x,16,3,24,.82,28,stone)
  if(level>1)oval(x,17,3,20,2,21,0xcab89c)
  dome(x,18,3,20,main?8:4,21,patina)
  if(level>1)oval(x,main?26:22,3,3,2,3,patina)
  if(near)for(const i of [-8,0,8]){
   box(x+i,6,16.6,5,11,.44,stone)
   box(x+i,5.4,16.9,3.7,10,.3,glass,true)
   dome(x+i,10.4,17,3.7,1.8,.6,glass)
  }
 }
 if(near)for(let j=-16;j<=16;j++)if(abs(j)>3&&abs(abs(j)-12)>3){
  box(j*4,7,10.6,2.1,9,.5,glass,true)
  box(j*4,7,10.95,2.6,.8,.5,stone)
 }
 box(0,5.7,19,25,.65,6,patina)
}
export function islands({oval,near,beam,level}){
 for(const [x,z,w,d,h,c] of [[-25,49,78,84,22,0x42858b],[64,-29,67,62,17,0x58779c],[-33,-40,56,35,13,0x906992]]){
  oval(x,0,z,w+5,3,d+5,0x908d81)
  oval(x,h/2,z,w*.82,h,d*.82,c,1.17,true)
  oval(x,h,z,w,.9,d,silver)
  if(level>1)oval(x,h+.6,z,w*.81,.55,d*.81,0x637e83)
  if(near)for(let j=0;j<24;j++){
   const a=j*PI/12,b=a+.23
   beam([x+cos(a)*w*.425,1,z+sin(a)*d*.425],[x+cos(b)*w*.5,h,z+sin(b)*d*.5],.72,silver)
  }
 }
}
export function bridge({beam,box,near,fine,level}){
 // Track the two bends of the existing road. Leave its traffic at the deck level.
 const path=[[-68,-251],[182,423],[353,865]]
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],theta=Math.atan2(v-z,u-x),len=Math.hypot(u-x,v-z)
  const pt=(t,y,side)=>[x+(u-x)*t-182-sin(theta)*side,y,z+(v-z)*t-423+cos(theta)*side]
  for(const side of [-1,1]){
   const k=13.8*side
   box(...pt(.5,.45,k),len,.88,.82,0x6a858a,true,theta)
   if(level>1)for(let j=0;j<len;j+=36)box(...pt(j/len,1.6,k),.36,3.2,.36,slate)
   if(near)for(let j=0;j<len;j+=fine?11:24){
    const t=j/len,y=5+3*cos(j*.047)
    const arc=f=>pt(t,.6+4*y*f*(1-f),k+side*f*17)
    for(let a=0;a<5;a++)beam(arc(a/5),arc((a+1)/5),.32,0x8ec6d7,true)
   }
  }
 }
}
export function tanks({oval,near,beam,level}){
 for(const [x,z,g,d,c] of [[31,-42,29,44,0x805346],[-64,44,14,38,glass],[-125,-47,36,46,0x995f45],[114,-28,28,30,0x827870],[-45,-80,33,38,0x784939]]){
  oval(x,g+3,z,d,21,d,c,1,c===glass)
  if(level>1)oval(x,g+13.5,z,d+.45,.65,d+.45,0x635951)
  if(near)oval(x,g+14,z,d*.88,.45,d*.88,c===glass?glass:0x99867c)
  if(near)for(let j=0;j<20;j++){
   const a=j*PI/10,u=x+d*.5*cos(a),v=z+d*.5*sin(a)
   beam([u,g-2,v],[u,g+13.9,v],.43,0x51443b)
  }
 }
}
export function garden({skin,ring,near,fine,oval}){
 const n=fine?96:near?48:24
 function p(a,t){
  const r=t*48
  return [r*cos(a),11+Math.pow(t,1.8)*(13+4*cos(a*12)),r*sin(a)]
 }
 const top=t=>ring(a=>p(a,t),n)
 skin([ring(a=>[48*cos(a),-4,48*sin(a)],n),top(1)],0x76a7a3,true,true)
 skin([top(.001),top(.3),top(.55),top(.8),top(1)],0xa4c7bf)
 oval(0,11,0,22,1,22,glass)
 if(near)for(let j=0;j<24;j++){
  const a=PI*j/12
  const line=t=>[p(a-.012,t),p(a+.012,t)].map(([x,y,z])=>[x,y+.2,z])
  skin([.21,.3,.55,.8,1].map(line),silver,false)
  skin([line(1),line(1).map(([x,,z])=>[x,0,z])],stone,false)
 }
}

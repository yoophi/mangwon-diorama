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
 if(east)for(let i=0;i<20;i++){
  const a=(i+.5)*PI/21
  box(19*cos(a),2,19*sin(a)+1,3.2,6,3.2,0xb0a99a,false,a+PI/2)
  box(19*cos(a),5.2,19*sin(a)+1,3.3,.5,3.3,slate,false,a+PI/2)
 }
}
export function ddp({skin,near,fine,level}){
 // Cross sections along the two curved wings of the surveyed footprint.
 const paths=[
 [[27,-137,1,9],[23,-112,19,19],[19,-75,28,28],[13,-22,34,34],[12,6,32,32],[-8,29,31,30],[-42,49,28,26],[-63,78,30,23],[-51,102,30,21],[-23,106,30,21],[26,97,21,18],[78,82,14,11],[92,79,.3,6]]]
 const count=level===1?12:near?48:20,steps=near?18:8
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
 box(0,-.42,0,76,1,55,0xd6c7b5)
 for(const sign of [-1,1]){
  box(10*sign,6,0,4,21,9,stone)
  const row=f=>[0,9,17,24,31].map((x,i)=>[sign*x,[16,17,18,21,24][i]-f*2.8,[8,7,5,2,-3][i]])
  const front=row(0),back=front.map(([x,y,z])=>[x,y,-10-z*.3])
  const lower=a=>a.map(([x,y,z])=>[x,y-2.7,z])
  skin([front,back],0xf9e9ce,false)
  skin([front,lower(front)],0xd5b681,false)
  skin([back,lower(back)],stone,false)
  skin([lower(front),lower(back)],0x9f503c,false)
  if(near)for(let i=0;i<6;i++)box(sign*10,8+i*.6,4.56,4,.34,.15,i%2?0x335c79:wood)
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

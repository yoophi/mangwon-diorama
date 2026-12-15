import {shell,reduce} from './tour-shell.js'

// The survey runs clockwise. Local +Z faces the schoolyard.
export function seounMain(kit,s){
 const {far,near,fine,box,quad,solid,join,cap,flush}=shell(kit,s)
 const stone=0xeee8d9,red=0xba5d45,glass=0x475e69,frame=0xd2cfc0,roof=0x86a49c
 const p=far?reduce(s.outline,19):s.outline
 const parapet=s.height-1.12
 solid(p,-s.depth,.48,0x988b7a)
 if(far){
  solid(p,.48,parapet,red)
  solid(p,parapet,s.height,stone,roof)
 }else{
  join(p,p,.48,parapet,stone)
  // Recess the roof surface below a narrow continuous parapet.
  join(p,p,parapet,s.height,stone)
  join(p,s.deck,s.height,s.height,frame)
  join(s.deck,s.deck,s.height,s.height-.51,0xb5b6ac)
  cap(s.deck,s.height-.51,roof)
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
   const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
   if(len<4)continue
   const pt=(w,y,d)=>[x+dx*w-dz*d,y,z+dz*w+dx*d]
   const panel=(a,b,y,t,d,c,lit=false)=>quad(pt(a,y,d),pt(a,t,d),pt(b,t,d),pt(b,y,d),c,lit)
   // The eastern end sits uphill. Keep all four rows below one roofline.
   const sill=.5+Math.max(0,Math.min(s.rise,((x+u)/2-2)*.2))
   const pitch=(parapet-sill)/s.floors
   const bays=near?Math.max(1,Math.round(len/5.1)):1
   const entrance=i===29
   for(let k=0;k<s.floors;k++){
    const y=sill+pitch*k,lo=y+pitch*.34,hi=y+pitch*.93
    panel(0,len,y,lo,.045,entrance&&k<2?frame:red)
    if(!near)continue
    for(let j=0;j<bays;j++){
     const a=len*j/bays+.43,b=len*(j+1)/bays-.43
     const door=entrance&&k===0&&j>0&&j<bays-1
     const bottom=door?1.47:lo+.06
     panel(a,b,bottom,hi,.069,glass,(i*7+j*3+k*11)%13<4)
     if(fine){
      const count=Math.max(2,Math.round((b-a)/1.05))
      for(let m=1;m<count;m++){
       const t=a+(b-a)*m/count
       panel(t-.045,t+.045,bottom,hi,.1,frame)
      }
      panel(a,b,hi-.53,hi-.45,.12,frame)
      panel(a,b,bottom,bottom+.075,.12,frame)
     }
    }
   }
   if(!near)panel(.5,len-.5,sill+.65,parapet-.28,.02,glass,i%3===0)
  }
 }
 // Projecting, columned entrance and a shallow stepped canopy.
 box(-.7,7.17,3.65,21.9,.64,4.6,stone)
 for(const x of near?[-10,-5.4,-.7,4,8.6]:[-10,8.6])box(x,2,5.15,.8,9.8,.83,stone)
 if(near){
  box(-.7,7.59,3.65,20.9,.2,4.1,frame)
  box(-.7,6.78,5.6,21.6,.2,.48,0x647471)
  // Step the landing down into the sloping yard. Each tread reaches below grade.
  box(-.7,-1.26,3.75,21.4,5.46,4.5,0xb6a48b)
  for(let i=0;i<12;i++){
   const top=1.29-i*.18
   box(-.7,(top-4)/2,6.16+i*.32,4.6,top+4,.32,i%2?0xc1b8a8:0xd2c8b6)
  }
  for(const x of [-3.15,1.75])box(x,-1.19,7.9,.3,5.62,3.82,frame)
  for(const x of [-7,5.9]){
   box(x,-1.12,6.65,6.5,5.76,1.3,0x9d826f)
   box(x,1.96,6.65,6.14,.56,1.05,0x658053)
  }
  for(const x of [-33,25,54]){
   box(x,s.height-.34,-10,4,.35,2.8,frame)
   if(fine)for(const u of [-1.2,0,1.2])box(x+u,s.height-.13,-10,1,.08,2,0x778582)
  }
 }
 if(fine)schoolName(quad)
 flush()
}

// Raised navy lettering on the long parapet, in metres in the facade plane.
function schoolName(quad){
 const circle=(x,y,r)=>Array.from({length:13},(_,i)=>[x+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6)])
 const letters=[
  [[[.06,.15],[.31,.6],[.31,.92]],[[.28,.56],[.54,.15]],[[.53,.55],[.81,.55]],[[.81,.96],[.81,.05]]],
  [circle(.46,.74,.2),[[.05,.41],[.91,.41]],[[.48,.4],[.48,.2]],[[.17,.28],[.17,.04],[.83,.04]]],
  [[[.14,.93],[.82,.93]],[[.48,.91],[.16,.58]],[[.48,.91],[.8,.58]],[[.05,.5],[.91,.5]],[[.48,.5],[.48,.37]],circle(.48,.2,.17)],
  [[[.2,.94],[.43,.94]],[[.03,.81],[.6,.81]],circle(.31,.59,.16),[[.73,.96],[.73,.4]],[[.73,.69],[.95,.69]],[[.17,.32],[.74,.32],[.74,.03]]],
  [[[.14,.91],[.81,.91],[.81,.38]],[[.32,.56],[.32,.1]],[[.56,.56],[.56,.1]],[[.04,.1],[.92,.1]]]
 ]
 letters.forEach((paths,i)=>{
  for(const path of paths)for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[c,d]=path[j],r=.055/Math.hypot(c-a,d-b)
   const point=(x,y,k)=>[32+i*3.4+x+k*r*(d-b),13.76+y-k*r*(c-a),-3.49]
   quad(point(a,b,1),point(c,d,1),point(c,d,-1),point(a,b,-1),0x233454)
  }
 })
}

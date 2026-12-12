import * as T from 'three'
import {meters} from './heights.js'
import {fits} from './geography.js'
const {round,hypot,sin,cos,min}=Math
export function cityModel({D,h,box,mat,mesh,rand,pick,compact=false,custom=null}){
const color=new T.Color()
let surface=0,styles=[];let pos=[],tint=[],uv=[],idx=[]
function vert(x,y,z,c,u=-1,v=-1,s=1){styles.push(surface);pos.push(x,y,z);color.set(c);tint.push(color.r*s,color.g*s,color.b*s);uv.push(u,v)}
function wall(a,b,bottom,top,c,n=0){
 const i=pos.length/3,w=round(hypot(b[0]-a[0],b[1]-a[1])/(surface>=5?3.9:surface>=4?3.45:2.95))
 for(const [p,y,u,v] of [[a,bottom,0,0],[a,top,0,n],[b,top,w,n],[b,bottom,w,0]])vert(p[0],y,p[1],c,n?u:-1,v,y===top?1:.64)
 idx.push(i,i+1,i+2,i,i+2,i+3)
}
function cap(p,y,c){
 const i=pos.length/3
 for(const q of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))idx.push(i+q[2],i+q[1],i+q[0])
 for(let [x,z] of p)vert(x,y,z,c)
}
if(!compact)for(let j=0;j<4;j++)for(let i=-1000;i<1000;i+=7.8125){
 const p=t=>[[t,-1000],[1000,t],[-t,1000],[-1000,-t]][j],a=p(i),b=p(i+7.8125)
 const k=pos.length/3
 for(const [p,y] of [[a,-1],[a,h(...a)],[b,h(...b)],[b,-1]])vert(p[0],y,p[1],0xb39876)
 idx.push(k,k+1,k+2,k,k+2,k+3)
}
const night={value:0},snow={value:0}
const roofs=[0x749384,0x599181,0xbe846c,0x928e87,0xa99586,0x79a29e,0xceccc3,0x979b99,0x638978,0xb6afa2,0xb5b9b1,0xa86958]
const facades=[0xecdac4,0xddd7d1,0xe5d7cc,0xca9681,0xc78468,0xab735e,0xb4a499,0xdbbd9e,0xdcd7c3,0xb6c3c4]
const ends=[],firstFace=idx.length/3
for(const house of D.buildings){
 if(house===custom||compact&&house[5]==='서울월드컵경기장'){ends.push(idx.length/3);continue}
 const [p,floors,k,height]=house,f=floors||2
 let x=0,z=0,l=0,a=0,y=0
 for(let j=0;j<p.length;j++){
  const [u,v]=p[j],[X,Z]=p[(j+1)%p.length];x+=u;z+=v;y+=h(u,v)
  if(hypot(X-u,Z-v)>l){l=hypot(X-u,Z-v);a=Math.atan2(Z-v,X-u)}
 }
 x/=p.length;z/=p.length;y/=p.length
 const foundation=min(...p.map(q=>h(...q)))-.6
 const brick=k.includes('벽돌')
 surface=(f>7?5:house[4].includes('근린생활')?4:brick?1:k.includes('철근')?2:3)+rand()*.96
 const gym=house[5]==='망원나들목체육관'
 const tall=f>7,b=y+meters(house)-.32,c=gym?0x687666:brick?pick([0xbd7459,0x99574a,0xb77664,0xae6554,0x95594c]):tall?pick([0xf1efdf,0xe8e3d9,0xcbd2d3]):pick(facades),roof=tall?0xb2b8b7:pick(roofs)
 cap(p,compact?b+.32:b,gym?0xb3bdc1:roof)
 if(gym){
  // Two blue photovoltaic strips are visible on the gym in Seoul S-MAP.
  const angle=Math.atan2(28.87,31.72)
  for(let u=-15;u<=15;u+=1.5)for(const v of [2.2,4.4]){
   box(x+cos(angle)*u-sin(angle)*v,b+.21,z+sin(angle)*u+cos(angle)*v,1.42,.18,2.05,0x284963,angle)
  }
 }
 for(let j=0;j<p.length;j++){
  const u=p[j],v=p[(j+1)%p.length]
  if(compact){wall(u,v,foundation,b+.32,c,gym?0:f);continue}
  wall(u,v,y-.35,b,c,gym?0:f);wall(u,v,b,b+.32,0xe4dace)
  const len=hypot(v[0]-u[0],v[1]-u[1])
  if(len>2.8)box((u[0]+v[0])/2,b+.16,(u[1]+v[1])/2,len+.1,.32,.23,0xd7d3c9,Math.atan2(v[1]-u[1],v[0]-u[0]))
  if(foundation<y-.35)wall(u,v,foundation,y-.34,0xafa69b)
 }
 ends.push(idx.length/3)
 if(!height&&l>8&&rand()<.7&&fits(p,x,z,min(5,l*.35),tall?4:2.5,a))box(x,b+(tall?1.6:.9),z,min(5,l*.35),tall?3.2:1.8,tall?4:2.5,pick([0xe3ddd0,0xc6cbc6,0x91aa99]),a)
 if(!height&&l>10&&rand()<.4&&fits(p,x+cos(a)*2.6,z+sin(a)*2.6,1.5,1,a))box(x+cos(a)*2.6,b+.45,z+sin(a)*2.6,1.5,.9,1,0xe8e3d5,a)
}
const cityMat=mat({vertexColors:true,side:T.DoubleSide})
cityMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{night,snow})
 s.vertexShader='attribute float finish; varying vec2 tile; varying vec3 wp; varying float wallID;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tile=uv;wp=position;wallID=finish;')
 s.fragmentShader='varying vec2 tile; varying vec3 wp; varying float wallID; uniform float night,snow;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 f=fract(tile);
 float windowPane=0.,lightOn=0.;
 if(tile.x>=0.){
   float style=fract(wallID);
   float aa=clamp(max(fwidth(tile.x),fwidth(tile.y)),.002,.48);
   float nearFade=1.-smoothstep(.018,.115,aa);
   vec2 grid=tile*(wallID<2.?vec2(11.,38.):vec2(4.,5.));
   if(wallID<2.)grid.x+=mod(floor(grid.y),2.)*.5;
   vec2 joint=abs(fract(grid)-.5);
   float grout=smoothstep(.44,.5,max(joint.x,joint.y));
   float tone=fract(sin(dot(floor(grid),vec2(12.9,78.2)))*5432.);
   float detail=wallID<2.?1.-smoothstep(.006,.026,aa):nearFade;
   diffuseColor.rgb*=1.+detail*((tone-.5)*.21+grout*(wallID<2.?.42:-.21));
   vec2 d=abs(f-vec2(.5,.54));
   bool shop=wallID>=4.&&wallID<5.&&tile.y<1.;
   bool apartment=wallID>=5.;
   vec2 edge=(shop?vec2(.43,.38):apartment?vec2(.38,.29):vec2(.23+.15*style,.225+.08*style))-d;
   if(apartment&&mod(floor(tile.x),3.)<1.)edge.x-=.15;
   if(shop&&f.y>.88)diffuseColor.rgb*=vec3(.53,.68,.63);
   float rim=min(edge.x,edge.y);
   float frame=smoothstep(-.038-aa,-.038+aa,rim);
   windowPane=smoothstep(-aa,aa,rim);
   vec2 wallDirection=abs(normalize(cross(dFdx(wp),dFdy(wp))).xz);
   float variation=fract(sin(dot(floor(tile)+style+wallDirection,vec2(44.1,38.3)))*253.2);
   lightOn=step(.58,variation);
   vec3 glass=mix(vec3(.026,.067,.09),vec3(.26,.42,.51),.25*style+.45*f.y+.24*variation);
   glass*=1.-.42*nearFade*smoothstep(.65,.8,f.y);
   if(variation>.69 && f.y>.49+.25*style)glass=mix(glass,vec3(.57,.56,.46),.58*nearFade);
   float mullion=1.-smoothstep(.009,.012+aa,min(d.x,abs(f.y-.68)));
   glass=mix(glass,vec3(.61,.65,.65),mullion*nearFade);
   if(apartment&&f.y<.39)glass=mix(glass,vec3(.78,.76,.72),.46);
   if(shop)glass*=vec3(.72,.87,.76);
   if(apartment){
    float rail=1.-smoothstep(.012,.017+aa,abs(f.y-.36));
    float bars=(1.-smoothstep(.02,.06+aa*4.,abs(fract(f.x*10.)-.5)))*step(f.y,.36);
    glass=mix(glass,vec3(.105,.122,.14),max(rail,bars)*nearFade);
   }
   float recess=(1.-smoothstep(0.,.085,max(rim,0.)))*nearFade;
   glass*=1.-.42*recess;
   vec3 trim=mix(vec3(.075,.08,.08),vec3(.74,.71,.65),step(.5,style));
   diffuseColor.rgb=mix(diffuseColor.rgb,trim,nearFade*frame);
   diffuseColor.rgb=mix(diffuseColor.rgb,glass,windowPane*.94);
   diffuseColor.rgb*=.84+.16*smoothstep(.0,.095,f.y);
   if(edge.x>-.05&&edge.y<0.&&f.y<.5)diffuseColor.rgb*=1.+.33*nearFade*(1.-smoothstep(.02,.07,-edge.y));
 }else if(abs(normalize(cross(dFdx(wp),dFdy(wp))).y)>.8)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.98,1.),snow);`).replace('#include <opaque_fragment>',`outgoingLight+=vec3(1.,.58,.21)*windowPane*night*lightOn;
 #include <opaque_fragment>`)
}
const geo=new T.BufferGeometry()
for(const [k,v,n] of [['finish',styles,1],['position',pos,3],['color',tint,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n))
geo.setIndex(idx);geo.computeVertexNormals();const city=mesh(geo,cityMat)
styles=pos=tint=uv=idx=null
return {city,ends,firstFace,night,snow}
}

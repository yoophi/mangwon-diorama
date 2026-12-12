import {exitStops,marketAxis,tourSpan} from './locations.js'
import {elevation,coordinates,fits,landAt} from './geography.js'
import {promenade} from './deck.js'
import {species as trees} from './botany.js'
import {stationStep,advanceWalker,sensor,setDemand,demandByHour,isStationSegment} from './mobility.js'
import {meters,heightText,provenance} from './heights.js'
import {roads as streetMesh} from './streets.js'
import {makeRelief} from './relief.js'
import {mapKey} from './locations.js';import {neighborhood} from './local.js'
import * as T from 'three'
const $=s=>document.querySelector(s),cv=$('#scene'),D=await fetch('./map.json').then(r=>r.json())
const {sin,cos,PI,hypot,max,min,round}=Math, clamp=(v,a,b)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t
let seed=621
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), pick=a=>a[Math.floor(rand()*a.length)]
const h=(x,z)=>elevation(D.terrain,x,z)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,8000)
const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(0xfff3d8,2.15),sky=new T.HemisphereLight(0xf1f8ff,0xe3d3cd,1.84)
scene.add(sun,sun.target,sky)
sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<700?2048:4096)
Object.assign(sun.shadow.camera,{left:-1450,right:1450,top:1450,bottom:-1450,near:1,far:6500})
sun.shadow.bias=-.00012;sun.shadow.normalBias=.14;sun.shadow.radius=1.3
sun.position.set(-1300,2350,1300)
const mat=(p={})=>new T.MeshLambertMaterial(p)
function mesh(g,m,cast=true){
 const o=new T.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o
}
const ground=new T.PlaneGeometry(2000,2000,256,256).rotateX(-PI/2),gp=ground.attributes.position
for(let i=0;i<gp.count;i++)gp.setY(i,h(gp.getX(i),gp.getZ(i)))
ground.computeVertexNormals()
const tex=await new T.TextureLoader().loadAsync('./ground.webp')
tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
const nearbyRoads=streetMesh(T,D,h);scene.add(nearbyRoads)
const terrain=mesh(ground,mat({map:tex}),false)
const dummy=new T.Object3D(),unit=new T.BoxGeometry(),color=new T.Color()
function inst(g,m,n,cast=true){
 const o=new T.InstancedMesh(g,m,n);o.castShadow=cast;o.receiveShadow=true;o.count=0;o.frustumCulled=false;scene.add(o);return o
}
function put(o,x,y,z,w,b,d,c,a=0,tilt=0){
 dummy.position.set(x,y,z);dummy.scale.set(w,b,d);dummy.rotation.set(tilt,-a,0,'YXZ');dummy.updateMatrix()
 o.setMatrixAt(o.count,dummy.matrix);o.setColorAt(o.count++,color.set(c))
}
const blocks=inst(unit,mat(),110000)
function box(x,y,z,w,b,d,c,a=0){put(blocks,x,y,z,w,b,d,c,a)}
box(0,-28,0,2000,56,2000,0xab8065);box(0,-57,0,2001,13,2001,0x433c39);box(0,-67,0,2003,9,2003,0x22363f)

const sh=document.createElement('canvas');sh.width=sh.height=512
const ctx=sh.getContext('2d');ctx.filter='blur(11px)';ctx.fillStyle='#19242b';ctx.fillRect(33,33,446,446)
const shade=mesh(new T.PlaneGeometry(2280,2280).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x151a1b,map:new T.CanvasTexture(sh),transparent:true,opacity:.47,depthWrite:false}),false)
shade.position.set(16,-74,21)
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
for(let j=0;j<4;j++)for(let i=-1000;i<1000;i+=7.8125){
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
 cap(p,b,gym?0xb3bdc1:roof)
 if(gym){
  // Two blue photovoltaic strips are visible on the gym in Seoul S-MAP.
  const angle=Math.atan2(28.87,31.72)
  for(let u=-15;u<=15;u+=1.5)for(const v of [2.2,4.4]){
   box(x+cos(angle)*u-sin(angle)*v,b+.21,z+sin(angle)*u+cos(angle)*v,1.42,.18,2.05,0x284963,angle)
  }
 }
 for(let j=0;j<p.length;j++){
  const u=p[j],v=p[(j+1)%p.length]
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
const leaves=inst(new T.IcosahedronGeometry(1,0),mat({flatShading:true}),58000),forest=[]
function tree(x,z,size=1,species=null,limit=Infinity){
 if(limit<.6)return
 const y=h(x,z),s=min(size*(.8+rand()*.4),limit/4.85),kind=species||pick(['느티나무','기타','회화나무','복자기'])
 const profile=trees[kind]||trees['기타'],[,w,d,rise,top]=profile
 const a0=rand()*PI*2, hue=.91+rand()*.16,lean=(rand()-.5)*.58,cone=kind==='은행나무'
 box(x,y+2.15*s,z,.36*s,4.35*s,.36*s,kind==='양버즘나무'?0x988771:0x694c39)
 const count=species?6+Math.floor(rand()*3):4
 for(let i=0;i<count;i++){
  const a=a0+i*2.4,b=i?1:0,dist=b*rise*s*(.76+rand()*.38)
  const height=i?top+rand()*.9-(cone?i*.19:0):top+(cone?2.55:1)
  const rad=s*(.76+rand()*.34)*(i>4?.72:1)
  forest.push([profile,hue*(.81+rand()*.28)])
  put(leaves,x+sin(a)*dist+lean,y+height*s,z+cos(a)*dist,rad*w*(cone&&!i?.76:1),rad*d,rad*w*(.8+rand()*.35),profile[5],a,lean)
 }
}
D.trees.forEach(([x,z])=>tree(x,z,1.18))
function path(p){
 const seg=[];let length=0
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,l=hypot(dx,dz)
  if(!l)continue
  seg.push({x,z,a:Math.atan2(dz,dx),start:length});length+=l
 }
 return {length,at(t,side=0){
  let q=seg[0];for(const item of seg){if(item.start>t)break;q=item}
  const {x,z,a,start}=q;return [x+cos(a)*(t-start)-side*sin(a),z+sin(a)*(t-start)+side*cos(a),a]
 }}
}
const [street,shops,flow,walking,guide,deck,canopy]=await Promise.all(['trees','places','flow','walks','guide','deck','canopy'].map(name=>fetch(name+'.json').then(r=>r.json())))
promenade(deck,h,box,tree)
for(const [i,[x,z,species]] of street.entries()){
 tree(x,z,({'양버즘나무':1.25,'은행나무':.99,'느티나무':1.1,'이팝나무':.9}[species]||.93),species,canopy[i])
}
function season(k){
 forest.forEach(([id,v],i)=>leaves.setColorAt(i,color.set(id[k+5]).multiplyScalar(v)))
 leaves.instanceColor.needsUpdate=true;snow.value=k===3?.85:0
 terrain.material.color.set([0xffffff,0xd9f3cb,0xffdfba,0xeaf6ff][k])
 terrain.material.emissive.set(k===3?0x79828b:0);terrain.material.emissiveIntensity=k===3?.7:0
}
// Objects placed along a street use metres tangent and transverse to the centreline.
function local(x,z,a){
 const at=(u,v)=>[x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v]
 const b=(u,v,y,w,t,d,c,angle=0,tilt=0)=>{
  const [X,Z]=at(u,v);put(blocks,X,h(X,Z)+y,Z,w,t,d,c,a+angle,tilt)
 }
 function sign(u,v,y,w,d,text,bg,fg='#fff',angle=0){
  const [X,Z]=at(u,v),cn=document.createElement('canvas');cn.width=768;cn.height=Math.round(768*d/w)
  const ctx=cn.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,cn.height)
  ctx.fillStyle=fg;ctx.font='800 '+cn.height*.67+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,cn.height*.55,730)
  const m=new T.CanvasTexture(cn);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8
  const o=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:m}),false)
  o.rotation.y=-a+angle;o.position.set(X,h(X,Z)+y,Z)
 }
 return {at,b,sign}
}
const axis=.9506,st=local(592.54,-83.99,axis),b=st.b,steel=0x34454a,cream=0xe6e6da
for(let j=-60;j<57;j+=3){
 b(j,0,.115,3.02,.14,13,0x505860)
 for(let side of [-1,1]){
  if(j<13||j>22){
   b(j,side*10.25,.2,3,.28,7.5,0xc9c4b6)
   b(j,side*6.6,.27,3,.2,.25,0xe3dfd4)
   b(j,side*7.52,.36,2.99,.04,.39,0xe2b34a)
   for(let z=7;z<14;z++)b(j,side*z,.344,3,.01,.022,0xa89f91)
   for(let k=-1;k<=1;k++)b(j+k,side*10,.345,.022,.012,6.6,0xa89f91)
  }
  b(j,side*.14,.196,3.01,.013,.11,0xf9bd4b)
  if(j%6===0)b(j,side*3.24,.197,2.87,.017,.15,cream)
  b(j,side*6.21,.2,3.01,.013,.11,0xffc646)
 }
}
for(let i=-6;i<=6;i++)for(let x of [8,-37])b(x,i*.95,.22,3.5,.027,.49,0xf1f0e5)
for(let x of [5,11,-40,-34])b(x,0,.22,.38,.03,12.55,cream)
const signal=[]
for(const side of [1,-1]){
 const z=side*9.75
 b(-4,z,.44,13,.21,3.35,0x34434a)
 for(let j=0;j<11;j++)b(2.26-j*.32,z,.54-j*.013,.25,.075,2.9,0x788587)
 for(const edge of [-1,1]){
  const v=z+edge*1.62
  b(-4,v,.85,13.45,1,.21,0x899ba2)
  b(-4,v,1.4,13.5,.1,.25,steel)
  b(-4,v,3.66,13.5,.26,.21,steel)
  for(let j=-10.5;j<3;j+=2.6)b(j,v,2.42,.135,2.8,.14,steel)
  for(let y of [1.72,2.83])b(-4,v,y,13.1,.065,.07,0xc5d3d1)
 }
 for(let i=0;i<8;i++){
  const ang=(i-3.5)*.17
  b(-4,z+(i-3.5)*.48,4.32-.048*(i-3.5)**2,13.7,.09,.59,i%2?0x56878e:0x81b0b6,0,ang)
  for(let j=-10.8;j<3.1;j+=1.95)b(j,z+(i-3.5)*.48,4.39-.048*(i-3.5)**2,.075,.08,.61,0xd2dbd7,0,ang)
 }
 const num=side===1?'2':'1'
 b(2.96,z,3.58,.25,1.09,3.78,steel)
 st.sign(3.1,z,3.58,3.72,1.04,'⑥  망원   '+num,'#16303b','#fff7de',PI/2)
 b(3.1,z,3.02,.26,.097,3.75,0xc97732)
 b(3.6,z+side*1.53,2.86,.31,5.1,.31,steel)
 b(3.6,z+side*1.53,5.31,.38,1.57,1.62,0xe5aa27)
 st.sign(3.8,z+side*1.53,5.31,1.61,1.55,num,'#f6bc37','#262a28',PI/2)
 b(-3,z-side*1.75,3.39,8.2,1,.25,0x173835)
 st.sign(-3,z-side*1.89,3.4,8.15,.98,'⑥  망원역   Mangwon    '+num,'#1d3538','#fff',side===1?PI:0)
 b(-3,z-side*1.89,2.83,8.3,.13,.14,0xc67b37)
 for(let j of [-32,12,33]){
  b(j,side*6.9,3.37,.15,6,.15,steel);b(j,side*5.4,6.3,.15,.16,3.15,steel);b(j,side*4,6.22,.59,.13,1.03,cream)
  if(j===12){b(j,side*4.43,5.82,2,.71,.41,0x1c292c);signal.push(st.at(j,side*4.43))}
 }
 for(let j=3;j<=12;j+=1.5)b(j,side*6.82,.81,.14,.94,.15,0x484c52)
}
// Covered market, along its mapped centre line

const market=path(marketAxis)
for(let t=0;t<market.length;t+=4){
 const [x,z,a]=market.at(t),{b,sign}=local(x,z,a)
 for(let k of [-1,1]){
  b(0,k*3.45,3,.16,6,.16,0x345854)
  b(0,k*3.42,2.94,4.05,.49,1.29,pick([0xe47938,0xa93425,0xf0bb4c,0x358c79]))
  b(0,k*3.27,.65,3.65,1.25,1.2,0x825841)
  for(let j=0;j<4;j++)b(j-.9,k*3.15,1.41,.83,.28,.86,pick([0xf37c32,0x86b441,0xf2cf69]))
 }
 for(let j=-3;j<=3;j++){
  b(0,j*1.03,7.23-.14*j*j,4.2,.12,1.22,j===0?0xb9d7db:0x669998,0,j*.21)
  b(0,j*1.03,7.32-.14*j*j,.13,.14,1.25,cream,0,j*.21)
 }
 if(t===0||t===68||t===220){
  b(-2,0,5.75,.59,2.22,8,0xd77631)
  sign(-2.32,0,5.86,7.95,2,'망 원 시 장','#d56824','white',-PI/2)
 }
}
// River ripples, riverside deck and pitches
for(let i=0;i<2600;i++){
 const x=-997+rand()*1240,z=rand()*995
 if(fits(D.water,x,z,10,1,-.22)){
  const y=h(x,z)
  if(y<6.5)box(x,y+.12,z,1+rand()*9,.08,.28+rand()*.65,pick([0x96d4d6,0x4d9baa,0xaadee3]),-.22)
 }
}
blocks.instanceMatrix.needsUpdate=leaves.instanceMatrix.needsUpdate=true
blocks.instanceColor.needsUpdate=leaves.instanceColor.needsUpdate=true

season(0)
let view=[0,7,0,-.56,.63,1]
function resize(){
 r.setPixelRatio(min(devicePixelRatio,1.75));r.setSize(innerWidth,innerHeight,false)
}
function pose(){
 const [x,y,z,a,e,scale]=view
 const span=scale===1?max(3050,2140*innerWidth/innerHeight):scale
 const H=span*innerHeight/innerWidth
 Object.assign(camera,{left:-span/2,right:span/2,top:H/2,bottom:-H/2})
 camera.position.set(x+3500*sin(a)*cos(e),y+3500*sin(e),z+3500*cos(a)*cos(e))
 camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
let render=()=>{pose();r.render(scene,camera)}
resize();sun.shadow.camera.updateProjectionMatrix();r.shadowMap.needsUpdate=true

addEventListener('resize',()=>{resize();render()})
const body=document.body,map=$('#map'),panel=$('#panel'),dlg=$('dialog')
const marker=(x,z,a,e,width,y=3)=>[x,h(x,z)+y,z,a,e,width]
const home=()=>[0,7,0,-.56,.63,1],top=()=>[0,0,0,0,PI/2-.0001,max(2230,2600*innerWidth/innerHeight)]
const nadulmok=['망원나들목',-383,121,500,-.52]
const views=[
 ['전경',home],['망원역',()=>marker(584,-81,1.34,.86,51)],['망원시장',()=>marker(264,-12,.22,.7,55)],['망리단길',()=>marker(121,-70,-.39,1.23,innerWidth<620?320:487)],['한강공원',()=>marker(-275,399,-.6,.66,650)],['시내버스',()=>marker(590,-86,1,.93,103)],['서울 택시',()=>marker(543,-156,-1,.99,100)],['위에서',top]]
let id=0,travel,follow=false,before,clock=870,day=false,paused=false,speed=1,duration=120,quarter=0,dirty=true
let animate=()=>{},targets={}
const press=(b,v)=>b.setAttribute('aria-pressed',String(v))
function button(parent,t,fn,id){
 const el=document.createElement('button');el.textContent=t;el.id=id;el.onclick=fn;$(parent).append(el);return el
}
function group(){
 views.forEach((v,i)=>press($('#v'+i),i===id))
 $('#tip').hidden=![5,6].includes(id)||!map.hidden
 $('#tip span').textContent=views[id]?.[0]||''
 $('#follow').textContent=follow?'추적 종료':'따라가기'
 $('#hint').hidden=!$('#tip').hidden||!map.hidden
 $('#legend').hidden=map.hidden;$('#tour').hidden=!map.hidden;press($('#roads'),!map.hidden)
}
function span(){return view[5]===1?max(3050,2140*innerWidth/innerHeight):view[5]}
function fly(v){
 const from=view.slice();from[5]=span();v=v.slice();const end=v[5]
 if(v[5]===1)v[5]=max(3050,2140*innerWidth/innerHeight)
 v[3]=from[3]+Math.atan2(sin(v[3]-from[3]),cos(v[3]-from[3]))
 travel={from,v,end,start:performance.now()};dirty=true
}
const reliefScene=new T.Scene()
reliefScene.add(makeRelief(T,ground))
const land=await fetch('./land.json').then(response=>response.json())
for(const [name,c] of land.classes){
 const item=document.createElement('span');item.textContent=name
 const swatch=document.createElement('i');swatch.style.backgroundColor=c;item.prepend(swatch);$('#landList').append(item)
}
const landScene=new T.Scene()
const zoning=await new T.TextureLoader().loadAsync('./land.webp')
zoning.colorSpace=T.SRGBColorSpace;zoning.anisotropy=8
landScene.add(new T.Mesh(ground,new T.MeshBasicMaterial({map:zoning})))
let landMode=false,relief=false,reliefBefore
function elevationMode(on,isLand=false){
 landMode=on&&isLand;press($("#landMode"),landMode);$("#landKey").hidden=!landMode
 relief=on;$('#profilePoints').hidden=!on||landMode;press($('#heightMode'),on&&!landMode);body.classList.toggle('relief',on);$('#reliefKey').hidden=!on||landMode;dirty=true
}
$('#heightMode').onclick=()=>toggleLayer(false)
$('#landMode').onclick=()=>toggleLayer(true)
function toggleLayer(isLand){
 if(relief&&isLand!==landMode){elevationMode(true,isLand);return}
 if(!map.hidden){map.hidden=true;id=before.id;view=before.v.slice();group()}
 if(!relief){reliefBefore={v:view.slice(),id};follow=false;id=7;elevationMode(true,isLand);fly(top())}
 else{elevationMode(false);id=reliefBefore.id;fly(reliefBefore.v)}
 group()
}
function go(i,v){
 elevationMode(false)
 if(i>=0)neighborhoodUI.clear(i)
 id=i;map.hidden=true;follow=false;group()
 const t=targets[i];fly(v||(t?marker(t[0],t[1],1.3,.96,105):views[i][1]()))
}
views.forEach(([t],i)=>button('#views',t,()=>go(i),'v'+i))
$('#roads').onclick=()=>{
 if(relief){view=reliefBefore.v.slice();id=reliefBefore.id}
 elevationMode(false)
 if(map.hidden){before={v:view.slice(),id,follow};map.hidden=false;id=7;follow=false;fly(top())}
 else{map.hidden=true;id=before.id;follow=before.follow;fly(before.v)}
 group()
}
$('#follow').onclick=()=>{follow=!follow;travel=null;if(follow)view[5]=min(span(),72);group();dirty=true}
function point(x,z){
 const p=new T.Vector3(x,h(x,z)+.1,z).project(camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
}
function roadLayer(){
 if(landMode||map.hidden&&!relief)return
 map.width=cv.width;map.height=cv.height
 const canvas=relief?$('#profilePoints'):map
 canvas.width=cv.width;canvas.height=cv.height
 const c=canvas.getContext('2d'),d=cv.width/innerWidth;c.scale(d,d)
 if(relief){
  c.font='bold 13px sans-serif';c.textAlign='center'
  for(const [n,x,z] of [['한강',-655,640],['성미산',746,-725],['망원역',585,-86],['망원유수지',-557,-275],['망원시장',244,-122]]){
   if(n==='망원시장'&&span()/innerWidth>3.1)continue
   const [u,v]=point(x,z),t=n+' · '+round(h(x,z))+' m',w=c.measureText(t).width+14
   c.fillStyle='#163932dc';c.beginPath();c.roundRect(u-w/2,v-13,w,26,8);c.fill()
   c.fillStyle='#fff';c.fillText(t,u,v+4)
  }
  return
 }
 c.fillStyle='#1a302a45';c.fillRect(0,0,innerWidth,innerHeight)
 function line(p,col,w){
  c.beginPath();for(const u of p)c.lineTo(...point(...u))
  c.strokeStyle='#183028bf';c.lineWidth=w+2;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(const [p,w,n,,k] of D.roads){
  if(w>=7||n==='월드컵로13길')line(p,'#93d6d4',w>=10?2.6:1.6)
  if(k==='cycleway'||k==='path'&&span()<1550)line(p,'#b7db76',1.5)
  if(span()<1300&&w>=4&&w<7)line(p,'#afd5cf',1.1)
 }
 c.setLineDash([8,5]);line(D.rail,'#ffaf49',3);c.setLineDash([])
 const used=[]
 if(span()<1400){
  for(const [t,x,z] of [['1번 출구',597,-89],['2번 출구',583,-82]]){
   const [u,v]=point(x,z),sgn=t[0]==='1'?1:-1
   c.beginPath();c.moveTo(u,v);c.lineTo(u+sgn*33,v-23);c.strokeStyle='#fff';c.lineWidth=2;c.stroke()
   c.fillStyle='#a74c1d';c.fillRect(u+sgn*47-31,v-35,62,24)
   c.fillStyle='white';c.textAlign='center';c.font='bold 13px sans-serif';c.fillText(t,u+sgn*47,v-19)
   used.push([u+sgn*47,v-23,62])
  }
 }
 for(const [t,x,z] of [['망원역 ⑥',586,-87],['망원시장',226,-151],['포은로',95,69],['강변북로',-210,398],['망원한강공원',-535,207],['망원로',-208,-151],['성미산',748,-714],['월드컵로',330,-452],['홍제천',-418,-738],['합정역',880,651],['한강',-578,737],['성산대교',-934,42],['월드컵로13길',421,-29],['망원유수지',-544,-286]]){
  const [u,v]=point(x,z);c.font='bold 13px sans-serif';let w=c.measureText(t).width+16
  if(used.some(([a,b,l])=>Math.abs(u-a)<(l+w)/2+3&&Math.abs(v-b)<26))continue
  used.push([u,v,w]);c.fillStyle='#193532ee';c.beginPath();c.roundRect(u-w/2,v-12,w,24,6);c.fill()
  c.textAlign='center';c.fillStyle=t.includes('역')?'#ffca7f':'white';c.fillText(t,u,v+4)
 }
}
function sync(){
 const alt=$('#elevation')
 alt.hidden=id===0&&span()>2000||!map.hidden
 alt.textContent='중심 표고 약 '+round(h(view[0],view[2]))+' m'
 const s=span();body.classList.toggle('detail',s<2040)
 $('#north svg').style.transform='rotate('+(view[3])+'rad)'
 const m=s/innerWidth,b=[.5,1,2,5,10,20,50,100,200,500,1000].filter(n=>n/m<(innerWidth<650?73:119)).pop()||.5
 $('#scale span').textContent=b+' m';$('#bar').style.width=b/m+'px'
 roadLayer();neighborhoodUI.update()
}
const ico=v=>'<svg viewBox="0 0 20 20"><path d="'+(v?'M4 3H8V17H4ZM12 3H16V17H12Z':'M5 3L17 10L5 17Z')+'"/></svg>'
function playback(){
 $('#play').innerHTML=ico(!paused);$('#dayPlay').innerHTML=ico(day)
 $('#play').ariaLabel=paused?'이동 재생':'이동 일시정지';$('#dayPlay').ariaLabel=day?'타임랩스 정지':'타임랩스 재생'
 $('#rate').textContent=speed+'×'
}
$('#play').onclick=()=>{paused=!paused;playback()}
$('#dayPlay').onclick=()=>{day=!day;playback()}
$('#rate').onclick=()=>{speed=speed===4?.5:speed*2;playback()}
$('#speed').onclick=()=>{
 const ds=[120,60,30,300,600];duration=ds[(ds.indexOf(duration)+1)%5]
 $('#speed').innerHTML='<span>하루</span>'+(duration<60?'30초':duration/60+'분')
}
function lighting(){
 const total=setDemand(traffic,flow.stations,clock)
 $('#volume').textContent='차량 '+total+'대'
 $('#volume').title=flow.period+' 기준 모형 내 차량 수 · 출처 보기'
 const time=clock|0,lat=.6555,dec=[9,23,-10,-23][quarter]*PI/180,a=(time-752)*PI/720
 const arc=Math.acos(-Math.tan(lat)*Math.tan(dec))*720/PI
 const dawn=(752-arc)/14.4,dusk=(752+arc)/14.4
 $('#time').style.background='linear-gradient(90deg,#23395e,#58698f '+(dawn-4)+'%,#ffb66c '+dawn+'%,#b1d8df '+(dawn+9)+'%,#83c2db 53%,#f9d895 '+(dusk-6)+'%,#ec855b '+dusk+'%,#415277 '+(dusk+5)+'%,#243657)'
 const elev=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(a),light=clamp((elev+.11)*4,0,1),warm=clamp(1-Math.abs(elev)*2.8,0,1)
 night.value=1-light;terrain.material.emissiveIntensity=quarter===3 ? .68*light:0;body.classList.toggle('night',light<.43)
 const blend=(d,s,n)=>new T.Color(d).lerp(new T.Color(s),warm).lerp(new T.Color(n),1-light)
 sun.position.set(-sin(a)*cos(dec),max(.11,elev),sin(lat)*cos(dec)*cos(a)-cos(lat)*sin(dec)).normalize().multiplyScalar(3000).add(sun.target.position)
 sun.color.copy(blend(0xffefd4,0xff954b,0x87aaff));sun.intensity=.35+light*2.24
 sky.intensity=.42+light*1.3;sky.color.copy(blend(0xf2f9ff,0xffd9b9,0x7398e7));sky.groundColor.copy(blend(0xd4c3b7,0xb08682,0x49658e))
 const bg=(...c)=>'#'+blend(...c).getHexString()
 body.style.background='radial-gradient(ellipse at 42% 72%,'+bg(0xfff9ed,0xffd9a4,0x283955)+','+bg(0xc3d3d5,0xd39b94,0x0b1425)+')'
 $('#time').setAttribute('aria-valuetext',(time/60|0)+'시 '+(time%60)+'분')
 $('#time').value=time;$('output').value=[time/60|0,time%60].map(a=>String(a).padStart(2,'0')).join(':')
 r.shadowMap.needsUpdate=true;dirty=true
}
$('#time').oninput=e=>{day=false;clock=+e.target.value;lighting();playback()}
;['봄','여름','가을','겨울'].forEach((n,k)=>{
 const b=button('#seasons',n,()=>{
  quarter=k;season(k);lighting();body.style.setProperty('--active',['#693d4d','#195340','#873e23','#345679'][k])
  for(let j=0;j<4;j++)press($('#s'+j),j===k)
 },'s'+k)
 b.insertAdjacentHTML('afterbegin','<i style="--s:'+['#ef9fb6','#6abb79','#ef883d','#99cbe4'][k]+'"></i>');press(b,k===0)
})
function stop(pan=false){
 travel=null;if(pan)follow=false;view[5]=span();dirty=true;group()
}
function shift(x,y){
 const scale=span()/innerWidth,a=view[3],k=y/sin(view[4])
 view[0]=clamp(view[0]+(x*cos(a)+k*sin(a))*scale,-1000,1000)
 view[2]=clamp(view[2]+(-x*sin(a)+k*cos(a))*scale,-1000,1000)
 view[1]=h(view[0],view[2])+2
}
function zoom(f,x=innerWidth/2,y=innerHeight/2){
 stop();let next=clamp(span()*f,12,5600)
 if(!follow)shift((x-innerWidth/2)*(1-next/span()),(y-innerHeight/2)*(1-next/span()))
 view[5]=next
}
$('#plus').onclick=()=>zoom(.74);$('#minus').onclick=()=>zoom(1.35)
$('#north').onclick=()=>fly(view.map((v,i)=>i===3?0:v))
cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-200,200)*.002),e.clientX,e.clientY)}
cv.oncontextmenu=e=>e.preventDefault()
const pointers=new Map()
const pinch=()=>{let [a,b]=[...pointers.values()];return [(a.x+b.x)/2,(a.y+b.y)/2,hypot(a.x-b.x,a.y-b.y)]}
let lastTap=null
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);cv.focus();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey,moved:false})}
cv.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return
 if(!p.moved&&e.pointerType==="touch"&&hypot(p.x-e.clientX,p.y-e.clientY)<5)return
 const old=pointers.size===2?pinch():null,dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x+=dx;p.y+=dy;p.moved=true
 if(old){const [x,y,l]=pinch();stop(true);zoom(old[2]/max(l,1),x,y);shift(old[0]-x,old[1]-y)}
 else if(p.pan||!map.hidden){stop(true);shift(-dx,-dy)}
 else {stop();view[3]-=dx*.006;view[4]=clamp(view[4]+dy*.005,.16,PI/2-.0001)}
}
const ray=new T.Raycaster()
let lots,selection=0
async function readLot(e){
 const request=++selection,out=$('#lotInfo')
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=ray.intersectObject(terrain,false)[0]
 if(!hit){out.textContent='모형 안의 위치를 눌러 보세요';return}
 out.textContent='필지를 확인하고 있습니다'
 try{
  lots??=fetch('./parcels.json').then(r=>r.json())
  const {x,z}=hit.point,result=landAt([x,z],land,await lots)
  if(request===selection)out.textContent=result.name+' · '+result.source+'\n지목 '+result.lot+' · 표고 약 '+round(h(x,z))+' m'
 }catch{lots=null;out.textContent='필지를 다시 눌러 주세요'}
}
function describe(e){
 if(landMode)return readLot(e)
 if(relief||!map.hidden||span()>880)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=ray.intersectObject(city,false)[0]
 if(!hit||hit.faceIndex<firstFace)return
 const i=ends.findIndex(end=>hit.faceIndex<end),b=D.buildings[i],card=$('#localInfo')
 const names=shops.filter(s=>s.index===i).map(s=>s.name)
 neighborhoodUI.clear();neighborhoodUI.update()
 card.replaceChildren()
 const putText=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;card.append(el);return el}
 const dismiss=putText('button','×');dismiss.id='dismiss';dismiss.ariaLabel='닫기';dismiss.onclick=()=>{card.hidden=true;neighborhoodUI.update()}
 putText('b',names.join(' · ')||b[5]||b[4]||'건물 정보')
 putText('span',heightText(b));putText('small',b[2]||'구조 미상')
 putText('small',provenance(b))
 const a=putText('a',b[3]?'서울시 건축물대장':'서울도시공간포털 · 외곽선')
 a.href=b[3]?'https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do':'https://urban.seoul.go.kr/view/map/main.html'
 a.target='_blank';card.hidden=false
 const [lat,lon]=coordinates(hit.point.x,hit.point.z).map(n=>n.toFixed(6))
 const pin=putText('a','선택 위치 · '+lat+', '+lon)
 pin.target='_blank';pin.rel='noopener';pin.href='https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=19/'+lat+'/'+lon
 neighborhoodUI.update()
}
cv.onpointerup=e=>{
 const p=pointers.get(e.pointerId);pointers.delete(e.pointerId)
 if(p&&!p.moved&&!p.pan&&!pointers.size)describe(e)
 if(p&&!p.moved&&e.pointerType==='touch'){const now=performance.now()
 if(lastTap&&now-lastTap.t<330&&hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<26){inspect(e);lastTap=null}
 else lastTap={x:e.clientX,y:e.clientY,t:now}}
}
cv.onpointercancel=e=>pointers.delete(e.pointerId)
function inspect(e){
 stop(true);shift(e.clientX-innerWidth/2,e.clientY-innerHeight/2);fly([...view.slice(0,5),max(12,span()*.37)])
}
cv.ondblclick=e=>{if(!e.sourceCapabilities?.firesTouchEvents)inspect(e)}
onkeydown=e=>{
 if(dlg.open||!mapKey(e))return
 if(e.code==='KeyT')$('#dayPlay').click()
 if(e.code==='Space'&&!e.target.matches('button:focus-visible')){e.preventDefault();$('#play').click()}
 if(e.key==='Home'||e.key==='0')go(0)
 if(e.key==='Escape'){if(relief)toggleLayer(landMode);else if(!map.hidden)$('#roads').click();else if(!$('#localInfo').hidden)$('#dismiss')?.click();else stop(true)}
 if('+=-'.includes(e.key))zoom(e.key==='-'?1.28:.78)
 if(e.key.startsWith('Arrow')){stop(true);shift(({ArrowLeft:-30,ArrowRight:30})[e.key]||0,({ArrowUp:-30,ArrowDown:30})[e.key]||0)}
}
$('#save').onclick=()=>{
 const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const ctx=c.getContext('2d')
 const g=ctx.createLinearGradient(0,0,0,c.height);g.addColorStop(0,body.classList.contains('night')?'#101929':'#c6d6d9');g.addColorStop(1,body.classList.contains('night')?'#263551':'#f2eee5');ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height)
 render();ctx.drawImage(cv,0,0);if(!map.hidden)ctx.drawImage(map,0,0);if(relief&&!landMode)ctx.drawImage($("#profilePoints"),0,0)
 if(!relief&&map.hidden){
  ctx.save();ctx.scale(cv.width/innerWidth,cv.height/innerHeight)
  for(const node of document.querySelectorAll('#labels>*:not([hidden])')){
   const b=node.getBoundingClientRect(),style=getComputedStyle(node)
   const len=parseFloat(style.getPropertyValue('--line'))||0,angle=parseFloat(style.getPropertyValue('--angle'))||0
   const cx=b.left+b.width/2
   ctx.beginPath();ctx.moveTo(cx,b.bottom);ctx.lineTo(cx-Math.sin(angle)*len,b.bottom+Math.cos(angle)*len)
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
   ctx.fillStyle=getComputedStyle(node).backgroundColor;ctx.beginPath();ctx.roundRect(b.left,b.top,b.width,b.height,8);ctx.fill()
   ctx.fillStyle='white';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(node.textContent,b.left+b.width/2,b.top+b.height/2+4)
  }
  ctx.restore()
 }
 c.toBlob(blob=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='망원역-'+['봄','여름','가을','겨울'][quarter]+'-'+(landMode?'용지':relief?'지형':!map.hidden?'도로':views[id]?.[0]||'산책')+'-'+$('output').value.replace(':','-')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
}
$('#tour').onclick=()=>{
 panel.innerHTML='<h2>건축 산책</h2><p>역에서 시장 골목을 지나 한강까지</p><div id="district"><button>역과 시장</button><button>강변과 공원</button><button>동네 전경</button></div><div id="places"></div>'
 const more=[...exitStops(guide),['시장 아케이드',244,-82,100,.23],['포은로',106,-140,180,-.45],['망원유수지',-555,-298,410,-.55],['망원초록길',-106,448,280,.1],['성미산',745,-735,530,-.65],['합정역 일대',846,635,540,-.7]]
 more.push(['한강 수변',-465,304,370,-.67],['강변북로',-228,365,335,-.75],['망원로',-120,-176,300,-.38],['월드컵로',418,-317,295,1.3],nadulmok)
 const tabs=[...document.querySelectorAll('#district button')]
 tabs.forEach((btn,k)=>btn.onclick=()=>{
  tabs.forEach((b,j)=>press(b,k===j));$('#places').replaceChildren()
  for(const j of [[0,1,2,3],[4,5,8,9,12],[6,7,10,11]][k]){
   const [n,x,z,w,a]=more[j]
   const b=button('#places',n,()=>{dlg.close();neighborhoodUI.clear();go(-1,marker(x,z,a,j<2?.9:1.04,tourSpan(w,innerWidth,innerHeight)))},'spot'+j)
   b.insertAdjacentHTML('beforeend','<small>표고 약 '+round(h(x,z))+' m</small>')
  }
 })
 tabs[0].click();dlg.showModal()
}
$('#about').onclick=()=>{
 panel.innerHTML=`<h2>망원역 · 골목과 한강</h2><p>마포구 망원동 일대의 동서 2 km, 남북 2 km를 담았습니다. 월드컵로의 6호선 망원역에서 서쪽으로 이어지는 시장과 포은로, 한강변을 둘러보세요.</p>
 <h3>조작법</h3><p>드래그로 회전하고 휠이나 두 손가락으로 확대합니다. 우클릭 드래그와 두 손가락 이동으로 중심을 옮기고, 두 번 누르면 그 지점을 확대합니다. 0 키는 전경으로 돌아갑니다.</p>
 <p>상단의 서울 시각과 타임랩스(T)는 햇빛을 바꿉니다. 왼쪽 아래 재생(스페이스)은 차량과 보행자를 제어합니다. 버스와 택시를 선택한 후 따라가기를 누르세요. Esc로 추적을 끝냅니다.</p>
 <h3>제작 기준</h3><p><a href="https://urban.seoul.go.kr/view/map/main.html" target="_blank">서울시 건물 외곽선</a> 5,811개를 <a href="https://www.data.go.kr/data/15162460/fileData.do" target="_blank">마포구 지적도</a>와 비교했습니다. 3,180개는 <a href="https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do" target="_blank">건축물대장</a> 높이입니다. 나머지는 층당 3.18 m에 0.5 m를 더했고 층수 미상 209개는 2층을 가정했습니다. 확대 후 건물을 누르면 확인할 수 있습니다. 표고는 약 15.6 m 간격의 보간값입니다. 출구와 아케이드의 형태, 공원 수목, 교통과 일조는 모형을 위한 재구성입니다. 가게 표시는 출처에 기재된 주소를 기준으로 하며 건물 외관·높이와 출입구는 실제와 다를 수 있습니다.</p>
 <h3>가로수와 동네 가게</h3><p><a href="https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do" target="_blank">2026 서울시 가로수 위치정보</a>에서 공분 17개를 제외한 2,405개 지점의 수종과 좌표를 반영했습니다. 나무의 크기와 형태는 추정했습니다. 건물에 겹치는 7개 지점은 수관을 생략했습니다. 가게 목록의 개별 출처에서 주소를 확인할 수 있습니다. 동네 정보에서 가게나 가로수를 선택하고 공원에서 위치와 안내를 확인하세요. 용지 색은 지도에 기록된 토지 이용을 나타내며 법정 용도지역과 다를 수 있습니다.</p>
 <p><a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap 기여자</a> · <a href="https://overturemaps.org/attribution/" target="_blank">Overture Maps</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank">AWS Terrain Tiles</a> · <a href="map.json" download>가공 지도 데이터(ODbL)</a></p>`
 dlg.showModal()
}
$('#close').onclick=()=>dlg.close()
dlg.onclick=e=>{const b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dlg.close()}
let prev=0,lastLight=0
function frame(t){
 if(t-prev<30&&!travel&&!dirty)return requestAnimationFrame(frame)
 const dt=min(.15,(t-prev)/1000);prev=t
 if(day&&!relief){clock=(clock+dt*1440/duration)%1440;if(t-lastLight>95){lighting();lastLight=t}}
 if(!paused&&!relief){animate(dt*speed);dirty=true}else if(dirty||travel)animate(0)
 if(travel){
  let {from,v,end,start}=travel,q=clamp((t-start)/740,0,1);q=q*q*(3-2*q)
  view=v.map((x,i)=>mix(from[i],x,q))
  if(q===1){view[5]=end;travel=null}
  dirty=true
 }else if(follow&&targets[id]){
  const [x,z]=targets[id];view[0]=x;view[2]=z;view[1]=h(x,z)+2;dirty=true
 }
 if(dirty){render();dirty=false}
 requestAnimationFrame(frame)
}
addEventListener('resize',()=>{if(!map.hidden||id===7)view=top();dirty=true})
// Moving vehicles share a road curve and a distance along it. Positions are in metres.
const movers=inst(unit,mat(),30000,false),lights=inst(unit,new T.MeshBasicMaterial(),3400,false)
const wheels=inst(new T.CylinderGeometry(.5,.5,1,12).rotateX(PI/2),mat(),3000,false)
 const actors=new T.Scene()
 const glowMat=new T.MeshBasicMaterial({color:0xffc476,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const lightCanvas=document.createElement('canvas');lightCanvas.width=lightCanvas.height=64
 const pen=lightCanvas.getContext('2d'),grad=pen.createRadialGradient(32,32,0,32,32,31)
 grad.addColorStop(0,'#ffefcd');grad.addColorStop(1,'#ffcd8200');pen.fillStyle=grad;pen.fillRect(0,0,64,64)
 glowMat.map=new T.CanvasTexture(lightCanvas)
 const warmPools=inst(new T.PlaneGeometry(1,1).rotateX(-PI/2),glowMat,1800,false)
 for(let [p,w] of D.roads){
   if(w<7)continue
   const route=path(p)
   for(let t=10;t<route.length;t+=31){
    const [x,z]=route.at(t,w*.26)
    put(warmPools,x,h(x,z)+.41,z,16,1,16,0xffffff)
   }
 }
 actors.add(warmPools)
actors.add(movers,lights,wheels)
const fill=new T.HemisphereLight(),beam=new T.DirectionalLight()
actors.add(fill,beam)
seed=11317 // Changing roofs or trees must not change the traffic sample.
const traffic=[],walkers=[]
const center=path([[386.8,-372.1],[426.1,-317.5],[592.54,-83.99],[603.12,-69.2],[727.6,103.6]])
const paints=[0xfaf7ed,0x39434c,0xdddfe3,0xf2f3f1,0x94a5ab,0x435d76,0xc74f38]
const coats=[0x246b6b,0xf49949,0x965961,0x313b48,0xe3d7ac,0xf5d5be,0x4893bb]
$('#volume').onclick=()=>{
 day=false;playback()
 const hour=Math.floor(clock/60)
 panel.innerHTML='<h2>'+hour+'시 교통량</h2><p>'+flow.period+' 서울시 TOPIS · 양방향 시간당 평균</p><h3>모형 차량 수 · 시각 선택</h3><div id="hours"></div><h3>지점별 관측값</h3>'+
 Object.entries(flow.stations).map(([k,d])=>'<p><b>'+d.name+'</b>　'+d.rate[hour].toLocaleString()+'대/시간 · '+d.samples[hour]+'일</p>').join('')+
 '<p>강변북로는 난지 지점, 서부간선로·선유로는 성산대교, 농수산시장로는 월드컵대교, 월드컵로 등은 성산로의 시간별 패턴을 빌렸습니다. 시각을 바꾸면 각 지점의 최대 교통량 대비 비율로 차량 수가 달라집니다. 추적용 버스와 택시는 유지합니다.</p><p>화면의 대수는 전체 모형에 배치된 수입니다. 실시간 차량 수나 골목별 관측값과 다릅니다.</p><a target="_blank" href="'+flow.source+'">서울시 교통량 조사자료</a>'
 demandByHour(traffic,flow.stations).forEach((total,i)=>{
  const btn=button('#hours',i+'시',()=>{clock=i*60;lighting();dlg.close()},'hour'+i)
  btn.insertAdjacentHTML('beforeend','<small>'+total+'대</small>');press(btn,i===hour)
 })
 dlg.showModal()
}
function vehicle(line,t,v,lane,key=0,name='월드컵로'){
 traffic.push({line,t,v,lane,key,station:sensor(name),rank:(traffic.length*.61803398875+.31)%1,c:key===5?0x2374cc:key===6?0xf89024:pick(paints)})
}
const stationD=hypot(426.1-386.8,317.5-372.1)+hypot(592.54-426.1,83.99-317.5)
for(let k=0;k<4;k++){
 const dir=k<2?1:-1
 for(let j=0;j<14;j++)vehicle(center,(stationD+[0,-17,6,21][k]+j*center.length/14)%center.length,dir*(7+k%2*2),dir*(k%2?1.6:4.72),!j&&k===0?5:!j&&k===2?6:0)
}
const stationCars=traffic.slice()
for(const [p,w,n,one] of D.roads){
 if(w<7||isStationSegment(p,n))continue
 const road=path(p);if(road.length<46)continue
 for(let j=15;j<road.length-9;j+=34+rand()*38){
  let dir=one||rand()>.5?1:-1
  vehicle(road,j,(w>=11?13:6)*dir,one?(rand()-.5)*w*.6:dir*w*.25,0,n)
 }
}
function person(line,t,lane){walkers.push({line,t,v:rand()>.5?1.12:-1.27,lane,c:pick(coats)})}
for(const [kind,points] of walking){
 const line=path(points),direct=kind==='station'||kind==='market'
 const spacing=kind==='station'?9:kind==='market'?4:kind==='edge'?105:37
 for(let t=rand()*spacing;t<line.length;t+=spacing*(.75+rand()*.5)){
  person(line,t,(rand()-.5)*(kind==='market'?2.8:direct?.45:.25))
 }
}
setDemand(traffic,flow.stations,clock)
let seconds=0
function part(o,x,z,a){
 const rise=(h(x+cos(a)*1.8,z+sin(a)*1.8)-h(x-cos(a)*1.8,z-sin(a)*1.8))/3.6
 const ground=h(x,z)+.24
 return (u,v,y,w,b,d,c,angle=0)=>put(o,x+u*cos(a)-v*sin(a),ground+y+rise*u,z+u*sin(a)+v*cos(a),w,b,d,c,a+angle)
}
animate=dt=>{
 seconds+=dt
 const amber=seconds%28>15&&seconds%28<=18,red=seconds%28>18,range=span()*.85
 movers.count=lights.count=wheels.count=0
 for(const car of traffic){
  if(!car.active)continue
  const {line,v,lane,key,c}=car,dir=Math.sign(v),bus=key===5
  const stop=stationD+8-dir*(bus?9:6)
  const step=line===center?stationStep(car,stationCars,stop,red,dt):v*dt
  if(follow&&id===key&&(car.t+step>=line.length-4||car.t+step<=4)){
   follow=false;group()
   $('#tip span').textContent='구간 끝 · '+views[id][0]
  }
  car.t=(car.t+step+line.length)%line.length
  let [x,z,a]=line.at(car.t,lane);if(key)targets[key]=[x,z]
  if(dir<0)a+=PI
  if(hypot(x-view[0],z-view[2])>range+60&&range>250&&innerWidth>=innerHeight)continue
  if(span()<300&&hypot(x-view[0],z-view[2])>max(200,span()*2))continue
  const add=part(movers,x,z,a),lamp=part(lights,x,z,a),l=bus?10.8:4.28,w=bus?2.45:1.87
  add(0,0,.66,l,.84,w,c)
  add(-.15,0,bus?1.92:1.32,bus?l-.36:2.57,bus?1.62:.68,w-.12,0x223746)
  add(-.15,0,bus?2.78:1.66,bus?l-.35:2.44,.16,w-.1,bus?0xdbe5e9:c)
  if(key===6)add(-.12,0,1.86,.52,.23,.6,0xffec92)
  if(bus){
   add(-.6,0,3,3.5,.38,1.6,0xe3e2da)
   add(0,0,1.22,l,.39,w,c)
   for(let i=-4.8;i<5;i+=1.6)add(i,0,1.98,.13,1.56,w-.06,steel)
  }
  for(let side of [-1,1]){
   if(range<520||key){
    for(let pos of [-1,1]){
     const wheel=part(wheels,x,z,a)
     wheel(pos*l*.315,side*w*.48,.31,bus?.91:.69,bus?.91:.69,.17,0x1f2226)
     wheel(pos*l*.315,side*w*.51,.31,.36,.36,.18,0xb1b3ae)
    }
    lamp(l/2,side*w*.35,.74,.09,.16,.38,0xfff2c7)
    lamp(-l/2,side*w*.35,.74,.09,.16,.38,0xff4c29)
   }
   if(night.value>.4)lamp(l*.52,side*w*.35,.75,.35,.35,.48,0xffebac)
  }
 }
 for(const ped of walkers){
  advanceWalker(ped,dt)
  const [x,z,a]=ped.line.at(ped.t,ped.lane)
  if(range<390&&hypot(x-view[0],z-view[2])>max(150,span()*2))continue
  const add=part(movers,x,z,a+(ped.v<0?PI:0)),swing=sin(seconds*6+ped.t)*.17
  add(0,0,1.11,.42,.74,.54,ped.c);add(0,0,1.62,.36,.39,.36,0xf3c29b);add(-.02,0,1.81,.41,.19,.39,0x42342c)
  for(let j of [-1,1]){add(swing*j,j*.13,.44,.18,.75,.2,0x373d49);add(-swing*j,j*.33,1.06,.18,.57,.13,ped.c)}
 }
 for(const [x,z] of signal)for(let k=-1;k<=1;k++)part(lights,x,z,axis)(k*.57,0,5.58,.34,.34,.46,k===(red?-1:amber?0:1)?(red?0xff452a:amber?0xffc43c:0x4af78c):0x192426)
 for(const o of [movers,lights,wheels])o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
}
animate(0)
// Reuse the depth and colour of the neighbourhood between camera or lighting changes.
const cache=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2})
const backdrop=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,2)
const copy=new T.ShaderMaterial({
 uniforms:{base:{value:cache.texture},depth:{value:cache.depthTexture}},
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D base,depth; varying vec2 p;
 void main(){
 gl_FragDepth=texture2D(depth,p).r;
 gl_FragColor=texture2D(base,p);
 #include <colorspace_fragment>
 }`
})
backdrop.add(new T.Mesh(new T.PlaneGeometry(2,2),copy))
let stamp='',shadowZone=null
render=()=>{
 pose()
 const W=cv.width,H=cv.height,stamp2=[landMode,relief,...view,W,H,quarter,clock|0].join('/')
 const size=span()<280?210:span()<940?750:1500
 if(!shadowZone||shadowZone.size!==size||size<1500&&hypot(shadowZone.x-view[0],shadowZone.z-view[2])>size*.38){
  shadowZone={x:view[0],z:view[2],size}
  Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=size<300?-.000012:-.000085
  sun.position.sub(sun.target.position)
  sun.target.position.set(size===1500?0:view[0],15,size===1500?0:view[2])
  sun.position.add(sun.target.position);r.shadowMap.needsUpdate=true
 }
 if(stamp!==stamp2||r.shadowMap.needsUpdate){
  nearbyRoads.visible=span()<930;cache.setSize(W,H);r.setRenderTarget(cache);r.render(landMode?landScene:relief?reliefScene:scene,camera);r.setRenderTarget(null)
  copy.uniforms.depth.value=cache.depthTexture
  stamp=stamp2;sync()
 }
 warmPools.visible=night.value>.03;glowMat.opacity=night.value*.59;fill.color.copy(sky.color);fill.intensity=sky.intensity;beam.color.copy(sun.color);beam.position.copy(sun.position);beam.intensity=sun.intensity
 r.render(backdrop,screen);if(relief)return;r.autoClear=false;r.render(actors,camera);r.autoClear=true
}

if(matchMedia('(pointer:coarse)').matches)$('#hint').textContent='한 손가락으로 회전 · 두 손가락으로 확대 및 이동'
const neighborhoodUI=neighborhood({$,shops,guide,street,canopy,D,go,marker,dlg,panel,h,camera,T:{Vector3:T.Vector3},span})
function openScene(){
 if(location.hash==='#mangwon-deck'){
  const [,x,z,w,a]=nadulmok
  go(-1,marker(x,z,a,1.04,tourSpan(w,innerWidth,innerHeight)))
 }
 if(location.hash==='#timelapse')day=true
}
addEventListener('hashchange',openScene);openScene()
group();lighting();playback();render();$('#poster').hidden=true;$('#loading').hidden=true;requestAnimationFrame(frame)
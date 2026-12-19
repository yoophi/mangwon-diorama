import {drawStorePanel,drawCornerPanel,storePanel,storeAtlas} from './store-signs.js'
import {apartmentModel} from './apartment-models.js'
import {campusModel} from './campus-models.js'
import {hanokKey,hanokModel} from './namsangol.js'
import {finishCode,roofColor,wallColor} from './finishes.js'
import * as T from 'three'
import {meters} from './heights.js'
import {frontage,facadeStyle} from './facades.js'
import {fits} from './geography.js'
const {round,hypot,sin,cos,min}=Math
export function cityModel({D,h,mat,mesh,rand,pick,boxFor,skirt=true,custom=null,rim,shopLights}){
const facing=frontage(D.roads)
const color=new T.Color()
let surface=0,styles=[];let pos=[],tint=[],uv=[],idx=[]
function vert(x,y,z,c,u=-1,v=-1,s=1){styles.push(surface);pos.push(x,y,z);color.set(c);tint.push(color.r*s,color.g*s,color.b*s);uv.push(u,v)}
// Negative U distinguishes untextured walls (-1), parapets and roofs (< -1.5).
function wall(a,b,bottom,top,c,n=0,plainU=-1){
 const bay=[0,3.1,3.65,3.2,3.8,4.1,2.45,3.35,4.2,4.8][Math.floor(surface)]
 const i=pos.length/3,w=round(hypot(b[0]-a[0],b[1]-a[1])/bay)
 const slope=typeof top==='function'
 const left=slope?top(a):top,right=slope?top(b):top
 vert(a[0],bottom,a[1],c,n?0:plainU,0,.64)
 vert(a[0],left,a[1],c,n?0:plainU,n)
 vert(b[0],right,b[1],c,n?w:plainU,n)
 vert(b[0],bottom,b[1],c,n?w:plainU,0,.64)
 idx.push(i,i+1,i+2,i,i+2,i+3)
}
function cap(p,y,c,a,campus=false){
 const i=pos.length/3
 for(const q of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))idx.push(i+q[2],i+q[1],i+q[0])
 for(let [x,z] of p)vert(x,typeof y==='function'?y([x,z]):y,z,c,cos(a)-(campus?6:3),sin(a))
}
if(skirt)for(let j=0;j<4;j++)for(let i=-1000;i<1000;i+=7.8125){
 const p=t=>[[t,-1000],[1000,t],[-t,1000],[-1000,-t]][j],a=p(i),b=p(i+7.8125)
 const k=pos.length/3
 for(const [p,y] of [[a,-1],[a,h(...a)],[b,h(...b)],[b,-1]])vert(p[0],y,p[1],0xb39876)
 idx.push(k,k+1,k+2,k,k+2,k+3)
}
const night={value:0,clock:{value:new T.Vector3()}},snow={value:0}
const ends=[],firstFace=idx.length/3
for(const [id,house] of D.buildings.entries()){
 if(house===custom||custom?.has?.(house)||house[5]==='서울월드컵경기장'){ends.push(idx.length/3);continue}
 const box=boxFor(house)
 const join=D.joins?.[D.buildingRows?.[id]??id]
 const p=join?.outline??house[0]
 const [,floors,k,height]=house,f=floors||house[6]?.assumed||2
 let x=0,z=0,l=0,a=0,y=0
 for(let j=0;j<p.length;j++){
  const [u,v]=p[j],[X,Z]=p[(j+1)%p.length];x+=u;z+=v;y+=h(u,v)
  if(hypot(X-u,Z-v)>l){l=hypot(X-u,Z-v);a=Math.atan2(Z-v,X-u)}
 }
 x/=p.length;z/=p.length;y/=p.length
 const foundation=min(...p.map(q=>h(...q)))-.6
 const hanok=D.namsan&&hanokKey(house)
 if(hanok){
  surface=0
  hanokModel(hanok,y,foundation,(A,B,C,tint)=>{
   const i=pos.length/3
   for(const p of [A,B,C])vert(...p,tint)
   idx.push(i,i+1,i+2)
  },true)
  ends.push(idx.length/3)
  continue
 }
 if(join){y=join.y;a=join.angle}
 const finish=join?.finish??finishCode(house)
 const campus=house[6]
 const family=campus?(campus.facade??3):facadeStyle(house[4],k)
 const style=((finish*83+(join?0:Math.round(x*39+z*71)))&255)*.00375
 surface=family+style
 const gym=house[5]==='망원나들목체육관'
 const tall=f>7,b=y+meters(house)-.32,c=wallColor(finish),roof=roofColor(finish)
 if(house[7]){
  apartmentModel(p,house[7],wall,(ring,y,c)=>cap(ring,y,c,a),true)
  ends.push(idx.length/3)
  continue
 }
 if(campus){
  campusModel({...campus,p,f,c,roof,a,wall,cap:(ring,h,t)=>cap(ring,h,t,a,!!campus.lid||campus.school!=null),box})
  ends.push(idx.length/3)
  continue
 }
 const panels=D.storeSigns?.[id]?.map((r,_,all)=>storePanel(p,r,y-.35,b,f,all.length===1))
 cap(p,b,gym?0xb3bdc1:roof,a)
 if(gym){
  // Two blue photovoltaic strips are visible on the gym in Seoul S-MAP.
  const angle=Math.atan2(28.87,31.72)
  for(let u=-15;u<=15;u+=1.5)for(const v of [2.2,4.4]){
   box(x+cos(angle)*u-sin(angle)*v,b+.21,z+sin(angle)*u+cos(angle)*v,1.42,.18,2.05,0x284963,angle)
  }
 }
 for(let j=0;j<p.length;j++){
  const u=p[j],v=p[(j+1)%p.length]
  if(join?.edges.includes(j)){
   // Standalone district views still need an opaque section at the cut.
   if(!D.buildingRows)wall(u,v,foundation,b,c)
   continue
  }
  const signs=panels?.filter(s=>s.floor===1&&(s.edge===j||s.edges?.includes(j)))
  const shop=family===4&&(signs?.length||facing(u,v))
  surface=(family===4&&!shop?7:family)+style
  wall(u,v,y-.35,b,c,gym?0:f);wall(u,v,b,b+.32,0xe4dace,0,-1.25)
  const len=hypot(v[0]-u[0],v[1]-u[1])
  if(shop&&shopLights&&len>3){
   const offset=2.5/len
   shopLights.push((u[0]+v[0])/2-(v[1]-u[1])*offset,(u[1]+v[1])/2+(v[0]-u[0])*offset)
  }
  if(shop&&!signs?.some(s=>s.path)&&len>3.5&&style>.16){
   const dx=(v[0]-u[0])/len,dz=(v[1]-u[1])/len
   const shade=[0x8e543f,0x386560,0x495868,0xb78753,0x687963][Math.floor(style*5)]
   const level=y-.35+(b-y+.35)*.84/f
   // Retain neighbouring awnings, leaving just the signed bay clear.
   const spans=[]
   let cursor=.225
   if(signs)for(const panel of signs.sort((a,b)=>a.start-b.start)){
    spans.push([cursor,panel.start-.09])
    cursor=panel.end+.09
   }
   spans.push([cursor,len-.225])
   for(const [start,end] of spans){
    if(end-start<=.35)continue
    const mid=(start+end)/2
    for(const [offset,depth,drop,tint] of [[.34,.72,.1,shade],[.69,.08,.24,shade]]){
     box(u[0]+dx*mid-dz*offset,level-drop/2,u[1]+dz*mid+dx*offset,end-start,drop,depth,tint,Math.atan2(dz,dx))
    }
   }
  }
  if(len>2.8)box((u[0]+v[0])/2,b+.16,(u[1]+v[1])/2,len+.1,.32,.23,0xd7d3c9,Math.atan2(v[1]-u[1],v[0]-u[0]))
  if(foundation<y-.35)wall(u,v,foundation,y-.34,0xafa69b)
 }
 if(panels)for(const panel of panels){
  if(panel.path){
   drawCornerPanel(panel,(lit,points)=>{
    surface=lit?-1:0
    const i=pos.length/3
    for(const args of points)vert(...args)
    idx.push(i,i+1,i+2)
    if(points.length===4)idx.push(i,i+2,i+3)
   })
   continue
  }
  surface=-1
  const i=pos.length/3
  drawStorePanel(panel,box,vert)
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 ends.push(idx.length/3)
 if(join&&!join.primary)continue
 // Group small services on large flat roofs. Keep them inside the footprint
 // and below the parapet, away from the central stair enclosure.
 if(!gym&&l>18&&style>.18){
  const nx=cos(a),nz=sin(a)
  const X=x-l*.28*nx,Z=z-l*.28*nz
  if(fits(p,X,Z,5,2.6,a)){
   box(X,b+.035,Z,4.9,.07,2.5,0x515457,a)
   for(const t of [-1.12,1.12]){
    const u=X+t*nx,v=Z+t*nz
    box(u,b+.15,v,2.02,.21,1.98,0xe3e2d9,a)
    box(u,b+.27,v,1.45,.04,1.38,0x69777a,a)
   }
  }
 }
 // The vent, grille and flashing fit below the measured parapet.
 if(height&&!gym&&l>8&&style>.27){
  const offset=l*(style-.65)*.7,X=x+offset*cos(a),Z=z+offset*sin(a)
  if(fits(p,X,Z,2.55,1.55,a)){
   box(X,b+.035,Z,2.55,.07,1.55,0x585c58,a)
   box(X,b+.155,Z,2.28,.21,1.3,0xd9d6c8,a)
   if(style<.56){
    for(const t of [-.52,.52])box(X+t*cos(a),b+.275,Z+t*sin(a),.8,.04,.88,0x596564,a)
   }else{
    for(const t of [-.32,0,.32])box(X-t*sin(a),b+.275,Z+t*cos(a),1.96,.04,.18,0x77817e,a)
   }
  }
 }
 if(!height&&l>8&&rand()<.7&&fits(p,x,z,min(5,l*.35),tall?4:2.5,a))box(x,b+(tall?1.6:.9),z,min(5,l*.35),tall?3.2:1.8,tall?4:2.5,pick([0xe3ddd0,0xc6cbc6,0x91aa99]),a)
 if(!height&&l>10&&rand()<.4&&fits(p,x+cos(a)*2.6,z+sin(a)*2.6,1.5,1,a))box(x+cos(a)*2.6,b+.45,z+sin(a)*2.6,1.5,.9,1,0xe8e3d5,a)
}
const cityMat=cityMaterial(mat,night,snow,rim)
const geo=new T.BufferGeometry()
for(const [k,v,n] of [['finish',styles,1],['position',pos,3],['color',tint,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n))
geo.setIndex(idx);geo.computeVertexNormals();const city=mesh(geo,cityMat)
styles=pos=tint=uv=idx=null
return {city,ends,firstFace,night,snow}
}

export function cityMaterial(mat,night,snow,rim,parapetLight={value:0}){
const cityMat=mat({vertexColors:true,side:T.DoubleSide})
cityMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{night,snow,parapetLight,lightClock:night.clock})
 s.uniforms.storeAtlas={value:storeAtlas()}
 s.uniforms.roofRim={value:rim}
 s.uniforms.roofFrame={value:new T.Vector3(...(rim?.userData?.frame||[-1000,-1000,2000]))}
 s.fragmentShader='uniform sampler2D storeAtlas,roofRim;uniform vec3 roofFrame;\n'+s.fragmentShader
 s.vertexShader='attribute float finish; attribute vec3 lightPlan; uniform vec3 lightClock; flat varying vec4 vPlan; varying vec2 tile; varying vec3 wp; varying float wallID;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 tile=uv;wp=position;wallID=finish;
 // All vertices of a building share its schedule. Interpolate neither
 // identifiers nor the store's on/off level across a face.
 vPlan=vec4(lightPlan.xy/255.,lightPlan.z,0.);
 if(finish<-.5 || (finish>=4. && finish<5.)){
  float start=vPlan.x*46.-21.-vPlan.y*10.;
  float closing=1270.+vPlan.x*122.+vPlan.y*100.;
  vPlan.w=smoothstep(start-18.,start-4.,lightClock.y)*smoothstep(-30.,5.,lightClock.z);
  if(lightPlan.z!=1.)vPlan.w*=1.-smoothstep(closing-12.,closing+12.,lightClock.x);
 }`)
 s.fragmentShader='varying vec2 tile; varying vec3 wp; varying float wallID; flat varying vec4 vPlan; uniform vec3 lightClock; uniform float night,snow,parapetLight;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 f=fract(tile);
 float windowPane=0.,lightOn=0.,spill=0.;
 vec3 lamp=vec3(1.,.56,.24);
 float seed=vPlan.x,busy=vPlan.y,storeOn=vPlan.w;
 if(wallID<-.5){
   // The outer columns contain only the brand stripes. Never repeat the lettering.
   diffuseColor.rgb=texture2D(storeAtlas,vec2(clamp(tile.x,.125,.875),tile.y)).rgb;
 }else if(tile.x>=0.){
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
   bool apartment=wallID>=5.&&wallID<6.;
   bool office=wallID>=6.&&wallID<7.;
   vec2 edge=(shop?vec2(.43,.38):apartment?vec2(.38,.29):vec2(.23+.15*style,.225+.08*style))-d;
   if(apartment&&mod(floor(tile.x),3.)<1.)edge.x-=.15;
   if(office)edge=vec2(.465,.345)-d;
   if(wallID>=8.&&wallID<9.){
    // Stone bays, paired lights, horizontal string courses.
    edge=vec2(.31,.336)-d;
    edge.x=min(edge.x,d.x-.021);
    diffuseColor.rgb*=1.-.15*(1.-smoothstep(.018,.06+aa,f.y));
   }
   if(wallID>=9.)edge=vec2(.39,.16)-abs(f-vec2(.5,.72));
   if(wallID<3.&&mod(floor(tile.x)+floor(style*3.),3.)<1.)edge.x-=.095;
   if(shop){
    bool door=floor(tile.x)==0.;
    edge=vec2(door?.34:.445,door?.392:.327)-abs(f-vec2(.5,door?.475:.53));
    diffuseColor.rgb*=.63+.37*smoothstep(.03,.13,min(f.x,1.-f.x));
    if(f.y>.86)diffuseColor.rgb*=mix(vec3(.45,.58,.59),vec3(.61,.37,.24),style);
   }
   float rim=min(edge.x,edge.y);
   float frame=smoothstep(-.038-aa,-.038+aa,rim);
   windowPane=smoothstep(-aa,aa,rim);
   // Keep the light switch constant across both triangles of a window.
   float variation=fract(sin(dot(floor(tile)+style,vec2(44.1,38.3)))*253.2);
   // Whole offices, homes and individual storefronts keep stable occupants
   // as the camera moves. Stagger closing times to avoid a citywide switch.
   if(shop){
    lightOn=storeOn*(.52+.38*busy)*(.78+.22*variation);
    lamp=mix(vec3(1.,.53,.21),vec3(.75,.91,1.),vPlan.z==1.?.89:seed*.56);
    spill=lightOn*(1.-smoothstep(.0,.75,tile.y));
   }else if(lightClock.y>-65. && lightClock.z>-60.){
    float bays=office?3.+floor(style*3.):apartment?3.:2.;
    float groupID=fract(sin(dot(vec2(floor((tile.x+style)/bays),floor(tile.y))+style,vec2(37.,52.)))*225.9);
    bool school=vPlan.z==2.,hotel=vPlan.z==3.;
    float evening=lightClock.x,switchTime=seed*46.-21.-busy*10.;
    float unit=fract(groupID+seed*.73);
    float start=switchTime+(unit-.5)*24.+(office||school?-14.:5.);
    float on=smoothstep(start-6.,start+7.,lightClock.y)*smoothstep(-38.,8.,lightClock.z);
    float cutoff=school?1110.+unit*108.:office?1130.+unit*198.:1320.+unit*205.;
    float wake=school?1860.:office?1830.+seed*95.:1740.+seed*105.;
    float occupied=max(1.-smoothstep(cutoff-10.,cutoff+12.,evening),smoothstep(wake,wake+25.,evening));
    float rare=step(hotel?.75:(office||school)?.965:.92,fract(variation+unit*.73));
    float lit=step(office?.32:school?.62:.43,groupID)*step(.14,variation);
    lightOn=on*max(.68*rare,occupied*lit)*(.36+.44*variation)*(.78+.35*busy);
    float cool=office||school?.73+.26*unit:.07+.33*unit+.43*step(.85,variation);
    lamp=mix(vec3(1.,.45,.14),vec3(.55,.78,1.),cool);
   }
   vec3 glass=mix(vec3(.026,.067,.09),vec3(.26,.42,.51),.25*style+.45*f.y+.24*variation);
   // Darken the glazing in daylight without tinting sills, blinds or lamps.
   vec3 filterRGB=office?vec3(.39,.53,.67):shop?vec3(.48,.59,.70):
     apartment?vec3(.58,.68,.79):vec3(.48,.59,.73);
   glass*=mix(filterRGB,vec3(1.),night);
   glass*=1.-.52*nearFade*smoothstep(.65,.8,f.y);
   if(variation>.69 && f.y>.49+.25*style)glass=mix(glass,vec3(.57,.56,.46),.58*nearFade);
   float mullion=1.-smoothstep(.009,.012+aa,min(d.x,abs(f.y-.68)));
   glass=mix(glass,vec3(.61,.65,.65),mullion*nearFade);
   lightOn*=1.-.82*mullion*nearFade;
   if(apartment&&f.y<.39)glass=mix(glass,vec3(.78,.76,.72),.46);
   if(shop){
    glass*=vec3(.71,.85,.83)*(.66+.34*(1.-smoothstep(.32,.72,f.y)));
    if(floor(tile.x)==0.&&abs(d.x-.065)<.012&&abs(f.y-.42)<.09)glass=vec3(.76,.61,.36);
   }
   if(office){
    float reflection=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normalize(vNormal)))),2.);
    glass=mix(glass,vec3(.061,.131,.183),.32)+vec3(.095,.125,.15)*reflection;
    diffuseColor.rgb*=1.-.22*nearFade*step(.89,f.y);
   }
   if(shop){
    float canopy=smoothstep(.48,.86,f.y)*(1.-step(.86,f.y));
    glass*=1.-.34*canopy*nearFade;
    diffuseColor.rgb*=1.-.3*canopy*nearFade;
   }
   if(wallID<3.){
    float sill=(1.-smoothstep(.012,.04+aa,abs(edge.y+.048)))*step(0.,edge.x+.04)*step(f.y,.5);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.69,.6),.64*sill*nearFade);
   }
   if(apartment){
    float rail=1.-smoothstep(.012,.017+aa,abs(f.y-.36));
    float bars=(1.-smoothstep(.02,.06+aa*4.,abs(fract(f.x*10.)-.5)))*step(f.y,.36);
    glass=mix(glass,vec3(.105,.122,.14),max(rail,bars)*nearFade);
   }
   if(shop||office||apartment)glass*=1.-.45*mullion*nearFade;
   float recess=(1.-smoothstep(0.,.085,max(rim,0.)))*nearFade;
   glass*=1.-.42*recess;
   vec3 trim=mix(vec3(.075,.08,.08),vec3(.74,.71,.65),step(.5,style));
   diffuseColor.rgb=mix(diffuseColor.rgb,trim,nearFade*frame);
   diffuseColor.rgb=mix(diffuseColor.rgb,glass,windowPane*mix(.974,.94,night));
   diffuseColor.rgb*=.84+.16*smoothstep(.0,.095,f.y);
   if(edge.x>-.05&&edge.y<0.&&f.y<.5)diffuseColor.rgb*=1.+.33*nearFade*(1.-smoothstep(.02,.07,-edge.y));
 }else if(tile.x < -1.5){
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.98,1.),snow);
   bool campus=tile.x < -4.5;
   vec2 axis=tile+vec2(campus?6.:3.,0.);
   vec2 sheet=vec2(dot(wp.xz,axis),dot(wp.xz,vec2(-axis.y,axis.x)))/vec2(4.,1.25);
   vec2 seam=abs(fract(sheet)-.5);
   vec2 aa=fwidth(sheet);
   vec2 line=smoothstep(vec2(.488)-aa*.5,vec2(.5)+aa*.5,seam);
   float ao=texture2D(roofRim,vec2(0.,1.)+(wp.xz-roofFrame.xy)*vec2(1.,-1.)/roofFrame.z).r;
   float fade=1.-smoothstep(.08,.32,max(aa.x,aa.y));
   diffuseColor.rgb*=(campus?mix(.82,1.,ao):mix(.19,1.,ao*ao))*(1.-fade*.17*max(line.x,line.y)*(1.-snow));
 }`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   // The sun is the only direct light. Its Lambert term already includes shadow visibility.
   if(tile.x < -1.125 && tile.x > -1.5){
     vec2 edge=abs(vDirectionalShadowCoord[0].xy-.5);
     float coverage=1.-smoothstep(.45,.5,max(edge.x,edge.y));
     reflectedLight.directDiffuse*=1.+vec3(.25,.16,.07)*parapetLight*coverage;
   }
 #endif
 `).replace('#include <opaque_fragment>',`outgoingLight+=lamp*(windowPane*lightOn+.13*spill*(1.-windowPane));
 if(wallID<-.5)outgoingLight=mix(outgoingLight,diffuseColor.rgb,mix(.55*(1.-night),.86+.14*busy,storeOn));
 #include <opaque_fragment>`)
}
 return cityMat
}

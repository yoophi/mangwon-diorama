import * as T from 'three'
import {cols,rows,west,north,step} from './han-grid.js'

// One shared field per viewer. The source ground texture still owns the exact
// coastline, road markings and bridge deck pixels at every resolution.
const field={value:null},clock={value:0},light={value:new T.Vector4()},enabled={value:true}
const uniforms={hanField:field,hanSeconds:clock,hanSun:light,hanEnabled:enabled}
const bounds=[],frustum=new T.Frustum(),clip=new T.Matrix4()
export async function loadRiver(){
 try{
  const r=await fetch('han.bin?v=1')
  if(!r.ok)throw Error(r.status)
  const bytes=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  if(bytes.length!==cols*rows*2)throw Error('한강 데이터 크기')
  const tex=new T.DataTexture(bytes,cols,rows,T.RGFormat)
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  field.value=tex
  // A small set of wet bounds avoids scheduling water-only draws inland.
  for(let x=0;x<cols;x+=32)for(let z=0;z<rows;z+=32){
   let x0=cols,x1=0,z0=rows,z1=0
   for(let j=z;j<Math.min(z+32,rows);j++)for(let i=x;i<Math.min(x+32,cols);i++){
    if(!bytes[(i+j*cols)*2])continue
    x0=Math.min(x0,i);x1=Math.max(x1,i+1);z0=Math.min(z0,j);z1=Math.max(z1,j+1)
   }
   if(x0<x1)bounds.push(new T.Box3(new T.Vector3(west+x0*step,0,north+z0*step),new T.Vector3(west+x1*step,25,north+z1*step)))
  }
 }catch(error){console.warn('한강 기본 수면 사용',error)}
}
export function riverVisible(camera){
 if(!field.value||!enabled.value)return false
 frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 return bounds.some(b=>frustum.intersectsBox(b))
}
export const waves={enabled:true,available:()=>!!field.value}
export function riverFrame(minutes,quarter,elapsed,ground){
 enabled.value=!!field.value&&waves.enabled&&ground
 clock.value=elapsed
 const lat=.6555,dec=[9,23,-10,-23][quarter]*Math.PI/180,a=(minutes-752)*Math.PI/720
 const y=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(a)
 light.value.set(-Math.sin(a)*Math.cos(dec),y,Math.sin(lat)*Math.cos(dec)*Math.cos(a)-Math.cos(lat)*Math.sin(dec),innerWidth<=760?.62:1)
}
const shader=`
uniform sampler2D hanField;
uniform float hanSeconds;
uniform vec4 hanSun;
uniform bool hanEnabled;
float hanHash(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
// Jittered triangular facets and short, tapering strokes in world metres.
float facet(vec2 p){
 vec2 cell=floor(p),f=fract(p);
 float signX=step(.5,hanHash(cell));
 f.x=mix(f.x,1.-f.x,signX);
 return hanHash(cell+step(f.x,f.y)*.37)-.5;
}
float crest(vec2 p,vec2 flow,float t,float pixel){
 vec2 id=floor(p/16.);
 float r=hanHash(id),s=hanHash(id+1.3);
 float life=fract(t*.113+hanHash(id+3.7));
 vec2 d=p-(id+.5)*16.-vec2(r-.5,s-.5)*8.-flow*(life-.5)*5.;
 vec2 local=vec2(dot(d,flow),dot(d,vec2(-flow.y,flow.x)));
 local.y+=local.x*(s-.5)*.35;
 float edge=abs(local.x)/(.9+2.85*hanHash(id+.3))+abs(local.y)/(.19+.45*r);
 return (1.-smoothstep(.65,1.24+pixel,edge))*sin(3.14159*life);
}
vec3 hanColor(vec2 p,vec3 source,vec3 eye,vec2 origin,float pixel){
 vec2 uv=(p-vec2(${west}.,${north}.))/vec2(${cols*step}.,${rows*step}.);
 vec2 data=texture2D(hanField,uv).rg;
 if(data.r<.001||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return source;
 float bank=data.r*510.;
 float a=(data.g*255.-128.)/80.;
 vec2 flow=-vec2(cos(a),sin(a));
 float nearView=1.-smoothstep(.72,3.4,pixel);
 float day=smoothstep(-.11,.14,hanSun.y);
 float dusk=day*(1.-smoothstep(.02,.37,hanSun.y));
 float t=hanSeconds;
 float current=.5+.5*sin(p.x*.023+p.y*.037+sin(p.y*.058)+sin(t*.23)*nearView);
 float shoal=1.-smoothstep(0.,112.,bank+current*8.);
 float deep=smoothstep(42.,325.,bank);
 vec3 water=mix(vec3(.053,.239,.257),vec3(.026,.148,.196),deep);
 water=mix(water,vec3(.198,.465,.394),shoal*.88);
 float glitter=0.,f=0.;
 if(pixel<8.){
  vec2 w=p+vec2(sin(p.y*.086),sin(p.x*.063))*2.;
  f=facet(w/vec2(31.,19.))*.17+facet((w+12.)/vec2(13.,7.))*.17;
  f+=.043*sin(dot(p,vec2(.091,-.117))+sin(t*.41)*nearView+current*3.);
  f*=1.-smoothstep(2.,8.,pixel);
  if(nearView>0.){
   f+=facet(w/vec2(5.,2.6))*.105*nearView;
   glitter=crest(p,flow,t,pixel)+.68*crest(p+vec2(8.7,5.4),flow,t*.83,pixel);
   if(pixel<1.25&&hanSun.w>.8)glitter+=.55*crest(p*1.79+7.,flow,t*1.39,pixel)*(1.-smoothstep(.45,1.25,pixel));
   float band=sin(dot(p,vec2(.043,.035))+current*2.)+sin(dot(p,vec2(.02,-.057))+.11*t);
   glitter*=nearView*hanSun.w*(.14+1.28*smoothstep(-.4,1.8,band));
  }
 }
 vec2 heading=normalize(eye.xz+vec2(.0001));
 float shine=pow(max(0.,dot(-heading,normalize(hanSun.xz+vec2(.0001)))),4.)*(1.-smoothstep(.68,.99,eye.y));
 // Project a broken sun path instead of tinting the entire river orange.
 vec2 across=vec2(-heading.y,heading.x);
 float offset=dot(p-origin,across);
 float reflection=shine*(1.-smoothstep(5.,160.,abs(offset+f*190.+(current-.5)*40.)));
 float stripe=sin(dot(p,heading)*1.68+sin(dot(p,across)*.13)+t*.83);
 water*=1.+f;
 water=mix(water,vec3(.15,.14,.24),dusk*.52);
 water+=vec3(.93,.32,.08)*dusk*(.06+reflection*(.38+f+.06*stripe*nearView));
 water=mix(vec3(.009,.032,.064)*(1.+f+shoal*.28),water,day);
 // Broken bands of warm light near the bank. This is a stylised reflection.
 if(day<1.&&bank<120.&&nearView>0.){
  float lateral=dot(p,across)+3.*stripe+f*9.;
  float lamp=hanHash(vec2(floor(lateral/9.),17.));
  float line=1.-smoothstep(.02,.38,abs(fract(lateral/9.)-.5));
  float falloff=1.-smoothstep(8.,115.,bank);
  water+=vec3(.87,.51,.20)*(1.-day)*falloff*nearView*smoothstep(.78,1.,lamp)*line*(.1+.46*max(0.,stripe));
 }
 vec3 glint=mix(vec3(.62,.94,.92),vec3(1.,.71,.29),dusk);
 water+=glint*glitter*(.044+day*(.19+shine*.24+reflection*.8))*smoothstep(1.,17.,bank);
 return mix(source,water,.86*smoothstep(0.,6.,bank));
}
`
const isWater='sampledDiffuseColor.g>sampledDiffuseColor.r*1.45 && sampledDiffuseColor.b>sampledDiffuseColor.r*1.55'
// Check both the raw map and tinted result to leave overlaid roads intact.
export function riverMaterial(m,cache=false){
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+(cache?'-han-cache':'-han')
 m.onBeforeCompile=function(s,r){
  prior.call(this,s,r)
  if(cache){
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
    if(${isWater} && diffuseColor.g>diffuseColor.r*1.2)gl_FragColor.a=.7;`)
   return
  }
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec3 hanPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   hanPosition=(modelMatrix*vec4(position,1.)).xyz;`)
  s.fragmentShader=shader+'varying vec3 hanPosition;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float pixel=max(length(dFdx(hanPosition.xz)),length(dFdy(hanPosition.xz)));
   if(hanEnabled && ${isWater} && diffuseColor.g>diffuseColor.r*1.2){
    vec3 eye=isOrthographic?vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z):normalize(cameraPosition-hanPosition);
    outgoingLight=hanColor(hanPosition.xz,outgoingLight,eye,cameraPosition.xz,pixel);
   }
   #include <opaque_fragment>`)
 }
}

// The Mangwon viewer caches the city's colour and depth. Tag water in the
// opaque ground's unused alpha and animate only the cheap screen copy.
export function riverCopy(material){
 const world=new T.Matrix4(),eye=new T.Vector3()
 Object.assign(material.uniforms,uniforms,{hanWorld:{value:world},hanEye:{value:eye}})
 material.fragmentShader=shader+'uniform mat4 hanWorld; uniform vec3 hanEye;\n'+material.fragmentShader.replace('#include <colorspace_fragment>',`
  vec2 xz=(hanWorld*vec4(p*2.-1.,gl_FragDepth*2.-1.,1.)).xz;
  float pixel=max(length(dFdx(xz)),length(dFdy(xz)));
  if(abs(gl_FragColor.a-.7)<.003){
   if(hanEnabled)gl_FragColor.rgb=hanColor(xz,gl_FragColor.rgb,hanEye,hanWorld[3].xz,pixel);
   gl_FragColor.a=1.;
  }
  #include <colorspace_fragment>`)
 return camera=>{
  world.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  eye.setFromMatrixColumn(camera.matrixWorld,2)
 }
}

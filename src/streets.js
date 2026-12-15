import {zebraPaths} from './road-furniture.js'
// Heights in metres above the terrain. Paving sits below the carriageway so
// overlapping corners never cover the asphalt or the hand-built station deck.
const finish={
 zebra:[.48,.125,0xfff9ec],
 paving:[2,.035,0xd7cdbb],curb:[.28,.105,0xc4bdae],
 edge:[.12,.116,0xffedbd],center:[.145,.117,0xffc24e],dash:[.15,.118,0xf4f2df]
}
export function roads(T,D,h,markings,flat=false){
 const v=[],colors=[],uv=[],indices=[],color=new T.Color()
 const clamp=x=>Math.max(-1000,Math.min(x,1000))
 function strip(path,width,lift,c,paved=false){
  color.set(c)
  let distance=0
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[X,Z]=path[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz)
   if(len<.1)continue
   const steps=flat?1:Math.ceil(len/4.5)
   for(let j=0;j<=steps;j++){
    const t=j/steps,k=v.length/3
    for(const side of [-.5,.5]){
     const a=clamp(x+t*dx-side*width*dz/len),b=clamp(z+t*dz+side*width*dx/len)
     v.push(a,flat?0:h(a,b)+lift,b)
     colors.push(color.r,color.g,color.b)
     uv.push(distance+t*len,paved?side+1.5:0)
    }
    if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
   }
   distance+=len
  }
 }
 // On a single plane, draw pavement, asphalt and paint in that order.
 if(flat)for(const [,kind,path] of markings.paths){
  if(kind==='paving')strip(path,...finish[kind])
 }
 for(const [p,width] of D.roads){
  if(width>=3.5)strip(p,width,width>7?.089:.057,width>=6?0x566069:0x838483)
 }
 for(const [,kind,path] of markings.paths){
  if(!flat||kind!=='paving')strip(path,...finish[kind],kind==='paving')
 }
 for(const [,kind,path] of zebraPaths(D.crossings))strip(path,...finish[kind])
 const g=new T.BufferGeometry()
 for(const [name,data,n] of [['position',v,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 g.setIndex(indices)
 if(flat){
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthTest:false,depthWrite:false}))
  mesh.renderOrder=1
  return mesh
 }
 g.computeVertexNormals()
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 material.onBeforeCompile=s=>{
  s.vertexShader='varying vec4 surfaceCoord;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n surfaceCoord=vec4(position.xz,uv);')
  s.fragmentShader='varying vec4 surfaceCoord;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=surfaceCoord.xy;
   float nearView=1.-smoothstep(.10,.38,length(fwidth(p)));
   float grain=fract(dot(fract(floor(p*16.)*vec2(.1731,.1337)),vec2(45.23,17.17)));
   diffuseColor.rgb*=1.+nearView*(grain-.5)*.14;
   vec2 tile=surfaceCoord.zw*vec2(1.25,4.);
   vec2 joint=abs(fract(tile)-.5);
   vec2 line=smoothstep(vec2(.48)-fwidth(tile)*.5,vec2(.5)+fwidth(tile)*.5,joint);
   if(surfaceCoord.w>.5)diffuseColor.rgb*=1.-nearView*.23*max(line.x,line.y);`)
 }
 const mesh=new T.Mesh(g,material)
 mesh.receiveShadow=true
 return mesh
}

import * as T from 'three'

// One 32 KiB field for a 500 m cell. Red is the simulated street lighting,
// green is light escaping from shops. Only uniforms change with time.
const size=128
export function lightField({x,z,shopLights},roads){
 const field=new Uint8Array(size*size*2)
 function glow(px,pz,r,channel){
  const u=(px-x)*size/500-.5,v=(pz-z)*size/500-.5
  const span=r*size/500
  for(let j=Math.max(0,Math.ceil(v-span));j<=Math.min(size-1,v+span);j++)
   for(let i=Math.max(0,Math.ceil(u-span));i<=Math.min(size-1,u+span);i++){
    const t=1-((i-u)**2+(j-v)**2)/(span*span)
    const k=(i+j*size)*2+channel
    if(t>0)field[k]=Math.max(field[k],Math.round(255*t*t))
   }
 }
 for(const [path,width,,,kind] of roads){
  if(width<5||kind==='motorway'||kind==='cycleway'||kind==='footway')continue
  let offset=12
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b,len=Math.hypot(dx,dz)
   for(;offset<len;offset+=32){
    const side=Math.min(width*.43,14)
    glow(a+(dx*offset-dz*side)/len,b+(dz*offset+dx*side)/len,11,0)
    if(width>=13)glow(a+(dx*offset+dz*side)/len,b+(dz*offset-dx*side)/len,11,0)
   }
   offset-=len
  }
 }
 for(let i=0;i<shopLights.length;i+=2)glow(shopLights[i],shopLights[i+1],8,1)
 return field
}

export function groundLights(material,d){
 const strength={value:new T.Vector2()},map={value:null}
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'-night-ground'
 material.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer)
  Object.assign(shader.uniforms,{streetStrength:strength,streetField:map})
  shader.fragmentShader='uniform sampler2D streetField; uniform vec2 streetStrength;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`
   #include <aomap_fragment>
   #ifdef USE_MAP
   if(streetStrength.x+streetStrength.y>0. && sampledDiffuseColor.g<sampledDiffuseColor.r*1.45){
    vec2 glow=texture2D(streetField,vec2(vMapUv.x,1.-vMapUv.y)).rg*streetStrength;
    totalEmissiveRadiance+=glow.x*vec3(.13,.095,.055)+glow.y*vec3(.20,.10,.038);
   }
   #endif`)
 }
 let last
 function apply(l,roads,env){
  const [time,since,until]=env.nightClock
  const dark=l.ground&&!l.theme?T.MathUtils.smoothstep(since,-20,15)*T.MathUtils.smoothstep(until,-15,20):0
  strength.value.set(roads?dark:0,l.business?dark*(1-.91*T.MathUtils.smoothstep(time,1290,1440)):0)
  if(!dark||last===roads&&map.value)return
  last=roads
  const field=lightField(d,roads||[])
  if(!map.value){
   map.value=new T.DataTexture(field,size,size,T.RGFormat)
   map.value.minFilter=map.value.magFilter=T.LinearFilter
  }else map.value.image.data=field
  map.value.needsUpdate=true
 }
 return {apply,bytes:size*size*2+d.shopLights.byteLength,dispose:()=>map.value?.dispose()}
}

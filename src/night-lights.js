// Simulated occupancy, not measured hours or lamp locations. Time is continuous
// across midnight, with noon as the seam (all artificial light is off then).
export function nightClock({minutes,solar}){
 const t=minutes<720?minutes+1440:minutes
 return [t,t-solar.dusk,solar.dawn+1440-t]
}
export function lightSeed(x,z){
 // Stable for the same footprint in both the borough and city stream.
 let n=Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))&255)/255
}
function fade(a,b,x){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
// Retail centres anchored at the local TAIMS stations in subway-data.js.
// Radii and falloff are illustrative. Ordinary streets also use local land use.
const centres=[[11002,6414,850],[1962,-232,750],[7318,-643,650],[14721,1623,550],[1828,3713,650]]
export function activity(x,z,shops=0){
 let level=0
 for(const [a,b,r] of centres){
  const d=(x-a)**2+(z-b)**2
  if(d<r*r)level=Math.max(level,1-fade(0,r*r,d))
 }
 return Math.min(1,.78*level+.65*fade(0,18,shops))
}
export function landmarkLight([time,since,until],seed,busy){
 const offset=-22+seed*44-10*busy
 const dusk=fade(offset-8,offset+8,since)
 const dawn=fade(-20,18,until)
 const late=fade(1330+seed*130,1430+seed*130,time)
 return dusk*dawn*(.72+.28*busy)*(1-late*(.8-.32*busy))
}

// Three compact bytes per vertex. Neighbourhood counts are prepared once,
// before the worker releases its building rows. No per-frame building loop.
export function lightProfiles(d,origin,index,ends,count){
 const bins=new Uint16Array(25)
 const bin=n=>Math.max(0,Math.min(4,Math.floor(n/100)))
 const rows=d.buildings.map(([outline,,,,use,,campus],i)=>{
  const p=d.joins?.[d.buildingRows?.[i]]?.outline??outline
  let x=0,z=0
  for(const [u,v] of p){x+=u;z+=v}
  x/=p.length;z/=p.length
  const a=bin(x-d.x),b=bin(z-d.z)
  const convenience=d.storeSigns?.[i]?.some(r=>['CU','GS25','7-ELEVEN','emart24'].includes(r[2]))
  if(use?.includes('근린생활')||use==='판매시설'||use==='업무시설'||convenience)bins[a+5*b]++
  const kind=convenience?1:campus||use==='교육연구시설'?2:use==='숙박시설'?3:0
  return {x:x+origin.x,z:z+origin.z,a,b,kind}
 })
 const out=new Uint8Array(count*3)
 let start=0
 rows.forEach(({x,z,a,b,kind},i)=>{
  let shops=0
  for(let u=Math.max(0,a-1);u<=Math.min(4,a+1);u++)
   for(let v=Math.max(0,b-1);v<=Math.min(4,b+1);v++)
    shops+=bins[u+v*5]/(1+Math.abs(u-a)+Math.abs(v-b))
  const seed=Math.round(lightSeed(x,z)*255),busy=Math.round(activity(x,z,shops)*255)
  for(;start<ends[i]*3;start++){
   const k=3*index[start]
   out[k]=seed;out[k+1]=busy;out[k+2]=kind
  }
 })
 return out
}

// Large glazed towers use a single emissive material, separate from city.js.
// Work in facade metres so the bright strips line up with the existing floors.
export function towerWindows(material,[base,pitch,split=1000],seed,hotel){
 const time={value:1200}
 material.onBeforeCompile=shader=>{
  shader.uniforms.towerGrid={value:[base,pitch,split,seed]}
  shader.uniforms.towerTime=time
  shader.uniforms.towerHotel={value:hotel}
  shader.vertexShader='varying vec2 frontage;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   frontage=vec2(dot(position.xz,vec2(normal.z,-normal.x)),position.y);`)
  shader.fragmentShader='varying vec2 frontage; uniform vec4 towerGrid; uniform float towerTime; uniform bool towerHotel;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(emissive.r>0. && frontage.y>towerGrid.x){
    float start=frontage.y<towerGrid.z?towerGrid.x:towerGrid.z;
    float row=floor((frontage.y-start)/towerGrid.y);
    float bay=floor(frontage.x/(towerHotel?4.:10.));
    float unit=fract(sin(dot(vec2(bay,row)+towerGrid.w,vec2(13.7,27.9)))*377.3);
    float cutoff=towerHotel?1320.+unit*205.:1140.+unit*243.;
    float late=1.-smoothstep(cutoff-14.,cutoff+14.,towerTime);
    float share=max(late,smoothstep(1800.,1880.,towerTime));
    float lit=max(share*step(.17,unit),.64*step(towerHotel?.76:.94,unit));
    vec3 tone=towerHotel?vec3(1.,.95,.86):mix(vec3(.89,1.1,1.3),vec3(.46,1.07,2.17),unit);
    totalEmissiveRadiance*=tone*(.035+lit);
   }`)
 }
 return time
}

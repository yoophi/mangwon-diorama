import {drawBikes} from './bike-roads.js'
import * as T from 'three'
import {left,right,north,south,clamp} from './metro-grid.js'

// Base terrain and streamed road tiles share the same world-space ink.
// Only the floor receives it, so ordinary depth testing hides it behind buildings.
const railEnabled={value:false},railMap={value:null},railBox={value:new T.Vector4()}
export function railMaterial(material){
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'-rail'
 material.onBeforeCompile=function(s,r){
  prior.call(this,s,r)
  Object.assign(s.uniforms,{railEnabled,railMap,railBox})
  s.vertexShader='varying vec2 railPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   railPosition=(modelMatrix*vec4(position,1.)).xz;`)
  s.fragmentShader=`varying vec2 railPosition;
   uniform sampler2D railMap;
   uniform vec4 railBox;
   uniform bool railEnabled;
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(railEnabled){
    vec2 uvRail=(railPosition-railBox.xy)*railBox.zw;
    vec4 ink=texture2D(railMap,uvRail);
    if(all(greaterThanEqual(uvRail,vec2(0.)))&&all(lessThanEqual(uvRail,vec2(1.))))
     outgoingLight=mix(outgoingLight,ink.rgb,ink.a);
   }
   #include <opaque_fragment>`)
 }
}

// Bound the orthographic frustum at both ends of Seoul's height range.
export function railBounds({x,y,z,a,e,span},w,h){
 const c=Math.cos(a),s=Math.sin(a),slope=Math.max(0,1/Math.tan(e))
 const length=span*h/w/Math.sin(e)+840*slope
 const dx=(Math.abs(c)*span+Math.abs(s)*length)/2
 const dz=(Math.abs(s)*span+Math.abs(c)*length)/2
 x+=(400-y)*slope*s;z+=(400-y)*slope*c
 return {x0:clamp(x-dx,left,right),x1:clamp(x+dx,left,right),
  z0:clamp(z-dz,north,south),z1:clamp(z+dz,north,south)}
}

function draw(ctx,graph,metres,single,box,bikes,walks,overview){
 const {x0,x1,z0,z1}=box
 const size=ctx.canvas.width
 ctx.resetTransform()
 ctx.clearRect(0,0,size,size)
 ctx.setTransform(size/(x1-x0),0,0,size/(z1-z0),0,0)
 overview?.(ctx,box)
 if(bikes)drawBikes(ctx,bikes,metres,box)
 if(walks){
  ctx.save()
  ctx.lineJoin=ctx.lineCap='round'
  ctx.beginPath()
  for(const {points} of walks){
   ctx.moveTo(points[0][0]-x0,points[0][1]-z0)
   for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0]-x0,points[i][1]-z0)
  }
  const unit=Math.max(.44,metres)
  ctx.strokeStyle='#fff9ed';ctx.lineWidth=5*unit;ctx.stroke()
  ctx.setLineDash([5*unit,3*unit])
  ctx.strokeStyle='#c52a71';ctx.lineWidth=3.4*unit;ctx.stroke()
  ctx.restore()
 }
 if(!graph)return
 const weight=((single?1:0)+clamp(1000/metres/32,3.2,5))*metres
 ctx.lineCap=ctx.lineJoin='round'
 for(const {points,colors} of graph.links){
  const pad=weight*colors.length
  if(points.every(p=>p.x<x0-pad)||points.every(p=>p.x>x1+pad)||
     points.every(p=>p.z<z0-pad)||points.every(p=>p.z>z1+pad))continue
  function stroke(color,width,offset){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
   for(const [i,p] of points.entries()){
    let {x,z}=p
    if(offset){
     const a=points[i-1]||p,b=points[i+1]||p
     const scale=offset/(Math.hypot(b.x-a.x,b.z-a.z)||1)
     x+=(a.z-b.z)*scale;z+=(b.x-a.x)*scale
    }
    if(i)ctx.lineTo(x-x0,z-z0)
    else ctx.moveTo(x-x0,z-z0)
   }
   ctx.stroke()
  }
  stroke('#ffffffee',weight*colors.length+2*metres,0)
  colors.forEach((c,i)=>stroke(c,weight,(i-(colors.length-1)/2)*weight))
 }
 for(const q of graph.stops){
  const transfer=q.lines.length>1
  if(metres>62.5&&!single&&!transfer)continue
  ctx.beginPath()
  ctx.arc(q.x-x0,q.z-z0,weight*(transfer?1.24:.87),0,Math.PI*2)
  ctx.fillStyle='white';ctx.fill()
  ctx.strokeStyle=transfer?'#1c363d':q.lines[0].color
  ctx.lineWidth=weight*.45+.55*metres;ctx.stroke()
 }
}

// Reuse the texture while travelling inside its padded bounds. Camera motion
// and newly streamed tiles normally need no new drawing or GPU upload.
let cache
export function railSurface(graph,pose,single=false,bikes=null,{walks,overview}={}){
 railEnabled.value=!!(graph||bikes||walks||overview)
 if(!railEnabled.value)return
 const metres=pose.span/innerWidth
 const {x0,x1,z0,z1}=railBounds(pose,innerWidth,innerHeight)
 const band=!bikes?0:metres>12?1:metres<.65?3:2
 if(cache&&cache.graph===graph&&cache.bikes===bikes&&cache.walks===walks&&cache.overview===overview&&cache.band===band&&
    cache.single===single&&Math.abs(cache.metres/metres-1)<.2&&
    cache.x0<=x0&&cache.x1>=x1&&cache.z0<=z0&&cache.z1>=z1)return
 if(!railMap.value){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const map=railMap.value=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=4
 }
 const dx=Math.max(20,(x1-x0)*.22),dz=Math.max(20,(z1-z0)*.22)
 cache={graph,bikes,walks,overview,band,single,metres,x0:x0-dx,x1:x1+dx,z0:z0-dz,z1:z1+dz}
 railBox.value.set(cache.x0,cache.z0,1/(cache.x1-cache.x0),1/(cache.z1-cache.z0))
 draw(railMap.value.image.getContext('2d'),graph,metres,single,cache,bikes,walks,overview)
 railMap.value.needsUpdate=true
}

import {apartmentModel} from './apartment-models.js'
import {campusModel} from './campus-models.js'
import {hanokModel} from './namsangol.js'
import {wallColor,roofColor} from './finishes.js'
import * as T from 'three'
import {chunkHeight} from './metro-grid.js'

// Worker-only, flat-shaded walls and roofs. No facade or transport buffers.
export function middleGeometry(d){
 const vertices=[],colors=[],ends=[],types=[]
 const tint=new T.Color(),walls=[0xc79880,0xadb6b8,0xd3c8b9]
 const roofs=[0x89a19a,0xbb8d78,0xb9b8b2,0x9a948c]
 const tri=(a,b,c,k)=>{
  vertices.push(...a,...b,...c)
  tint.set(k)
  for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b)
 }
 function face(u,v,base,top,tint){
  const high=p=>[p[0],typeof top==='function'?top(p):top,p[1]]
  const low=p=>[p[0],base,p[1]]
  tri(low(u),high(u),high(v),tint);tri(low(u),high(v),low(v),tint)
 }
 function cap(ring,h,tint){
  const point=([x,z],i)=>[x,typeof h==='function'?h(ring[i]):h,z]
  const top=ring.map(point)
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]))tri(top[k],top[j],top[i],tint)
 }
 for(const [id,x,z,h,type,w,depth,deg,outline,campus,apt] of d.houses){
  const finish=d.finishes?.[ends.length]
  const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  if(apt){
   apartmentModel(outline,apt,face,cap,false)
   ends.push(vertices.length/9);types.push('homes')
   continue
  }
  if(campus){
   campusModel({...campus,p:outline,a,c:wallColor(finish),roof:roofColor(finish),wall:face,cap,detail:false})
   ends.push(vertices.length/9);types.push('other')
   continue
  }
  const p=outline||[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(u*w*c-v*depth*s)/2,z+(u*w*s+v*depth*c)/2])
  const join=d.joins?.[id]
  const y=(join?.y??chunkHeight(d,x,z))+h,base=Math.min(...p.map(([u,v])=>chunkHeight(d,u,v)))-2
  if(d.hanoks?.[id]){
   hanokModel(d.hanoks[id],y-h,base,tri,false)
   ends.push(vertices.length/9)
   types.push(['homes','business','other'][type])
   continue
  }
  const top=p.map(([u,v])=>[u,y,v])
  const triangles=outline?T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]):[[0,1,2],[2,3,0]]
  for(const [i,j,k] of triangles)tri(top[k],top[j],top[i],finish==null?roofs[id%4]:roofColor(finish))
  const wall=finish==null?walls[type]:wallColor(finish)
  const low=p.map(([u,v])=>[u,base,v])
  for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length
   if(join?.edges.includes(i))continue
   tri(low[i],top[i],top[j],wall);tri(low[i],top[j],low[j],wall)
  }
  ends.push(vertices.length/9)
  types.push(['homes','business','other'][type])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const attributes=Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,[v.array,3]]))
 const index=new Uint32Array(vertices.length/3)
 for(let i=0;i<index.length;i++)index[i]=i
 d.city={attributes,ends,types,index}
 return [index.buffer,...Object.values(attributes).map(([a])=>a.buffer)]
}

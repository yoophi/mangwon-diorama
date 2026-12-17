import {regions} from './regions.js'
import {left,north,width,depth} from './metro-grid.js'

// Four world-coordinate groups per 2 km tile. The first two are polygons
// with interior rings. The last two are lines left after subtracting water.
export function vectorPaths(groups){
 if(groups.length!==4)throw Error('하천 자료 형식')
 return groups.map((features,i)=>{
  const parts=[]
  function add(points,closed){
   if(points.length<(closed?3:2))throw Error('하천 정점 누락')
   parts.push('M'+points.join('L')+(closed?'Z':''))
  }
  for(const feature of features){
   if(i<2)for(const ring of feature)add(ring,true)
   else add(feature,false)
  }
  return parts.join('')
 })
}

export async function loadHydro(){
 const result=await fetch('hydro/vectors.bin')
 if(!result.ok)throw Error('하천 벡터 파일 누락')
 const {version,tiles}=await new Response(result.body.pipeThrough(new DecompressionStream('gzip'))).json()
 if(version!==1||regions.some(q=>!Array.isArray(tiles[q.id])))throw Error('하천 구역 누락')
 return hydroLayer(tiles)
}

// Both views use the same original paths. The map paints in ground metres,
// before roads. The isolated view keeps the paths as independently scalable SVG.
function hydroLayer(tiles){
 const data=new Map()
 for(const q of regions){
  const d=vectorPaths(tiles[q.id])
  data.set(q.id,{d,paths:d.map(s=>new Path2D(s))})
  delete tiles[q.id]
 }
 const svg=document.querySelector('#hydroView')
 const group=svg.querySelector('g')
 const elements=new Map()
 function paint(ctx,q,show,lakes,scale,view){
  if(!show&&!lakes)return
  const local=q?[q]:regions
  const limit=view?Math.hypot(view.span,scale*innerHeight/Math.sin(view.e))/2+1500:Infinity
  ctx.save()
  if(q)ctx.translate(-q.x,-q.z)
  ctx.lineJoin='round';ctx.lineCap='butt'
  // Use a minimum visual stroke only at atlas scale. No measured widths
  // are implied by the fallback lines.
  for(const tile of local){
   if(view&&Math.hypot(tile.x-view.x,tile.z-view.z)>limit)continue
   const [wet,pond,main,fine]=data.get(tile.id).paths
   if(lakes){ctx.fillStyle='#378c95';ctx.fill(pond,'evenodd')}
   if(!show)continue
   ctx.fillStyle='#347f9b';ctx.fill(wet,'evenodd')
   if(scale>3){
    ctx.lineWidth=scale*.85;ctx.strokeStyle='#347f9b';ctx.stroke(wet)
   }
   ctx.lineWidth=Math.max(2.2,scale*.9);ctx.strokeStyle='#4593aa';ctx.stroke(main)
   ctx.lineWidth=Math.max(1.1,scale*.43);ctx.strokeStyle='#69a9b8';ctx.stroke(fine)
  }
  ctx.restore()
 }
 function flat(view,show,grid){
  svg.toggleAttribute('hidden',!show)
  if(!show)return
  const {x,z,a,e,span}=view,m=span/innerWidth,s=Math.sin(e)
  const c=Math.cos(a),r=Math.sin(a)
  const dx=(Math.abs(c)*span+Math.abs(r)*m*innerHeight/s)/2
  const dz=(Math.abs(r)*span+Math.abs(c)*m*innerHeight/s)/2
  group.setAttribute('transform',`translate(${innerWidth/2} ${innerHeight/2}) scale(${1/m} ${s/m}) rotate(${a*180/Math.PI}) translate(${-x} ${-z})`)
  group.style.setProperty('--stream',Math.max(1.1,m*.68)+'px')
  group.style.setProperty('--channel',Math.max(2.2,m*1.25)+'px')
  group.style.setProperty('--shore',Math.max(0,m-2)*.84+'px')
  group.querySelector('#hydroGrid').toggleAttribute('hidden',!grid)
  for(const q of regions){
   let item=elements.get(q.id)
   const visible=Math.abs(x-q.x)<dx+1000&&Math.abs(z-q.z)<dz+1000
   if(!visible){if(item&&!item.hasAttribute('hidden'))item.setAttribute('hidden','');continue}
   if(!item){
    item=document.createElementNS(svg.namespaceURI,'g')
    const {d}=data.get(q.id)
    for(const i of [3,2,0]){
     if(!d[i])continue
     const path=document.createElementNS(svg.namespaceURI,'path')
     path.setAttribute('class',['wide','','channel','stream'][i])
     path.setAttribute('d',d[i])
     item.append(path)
    }
    group.insertBefore(item,group.querySelector('#hydroGrid'))
    elements.set(q.id,item)
   }
   item.removeAttribute('hidden')
  }
 }
 const backdrop=group.querySelector('rect')
 for(const [k,v] of Object.entries({x:left,y:north,width,height:depth}))backdrop.setAttribute(k,v)
 const lines=[]
 for(let x=left;x<=left+width;x+=2000)lines.push('M'+x+','+north+'v'+depth)
 for(let z=north;z<=north+depth;z+=2000)lines.push('M'+left+','+z+'h'+width)
 group.querySelector('#hydroGrid').setAttribute('d',lines.join(''))
 return {paint,flat}
}

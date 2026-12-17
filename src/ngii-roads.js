import {tileMarkings} from './tile-surfaces.js'
import {zebraPaths} from './road-furniture.js'
import {regions} from './regions.js'
import {left,north,width,depth,at,modelWidth} from './metro-grid.js'
import {matchRoad} from './gps-direction.js'

// [path, RVWD, RDNM || NAME, ITH001, RDDV, RDLN, PVQT, DVYN, UFID].
// The last value is an identifier, never an OSM elevation or a direction.
export function partition(rows,details){
 const cells=Array.from({length:16},(_,i)=>({x:i%4*500-1000,z:Math.floor(i/4)*500-1000,roads:[]}))
 for(const row of rows){
  const [path,w]=row
  // The shared GPS matcher reads slot 8 as a vertical level, not a UFID.
  const road=[...row.slice(0,8),0,row[8],details?.links?.[row[8]]]
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const [x,z] of path){
   x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)
  }
  const r=w/2+2
  for(const cell of cells){
   const {x,z}=cell
   if(x0<=x+500+r&&x1>=x-r&&z0<=z+500+r&&z1>=z-r)cell.roads.push(road)
  }
 }
 for(const cell of cells){
  cell.roads.sort((a,b)=>a[1]-b[1])
  if(!details)continue
  const {x,z}=cell
  cell.crossings=details.crossings.filter(([a,b,,,w,,span])=>
   Math.max(Math.abs(a-x-250),Math.abs(b-z-250))<=250+(w+span)/2)
  cell.poles=details.poles.filter(([a,b])=>a>=x&&a<x+500&&b>=z&&b<z+500)
 }
 return cells
}

function path(ctx,points){
 ctx.moveTo(...points[0])
 for(let i=1;i<points.length;i++)ctx.lineTo(...points[i])
}

export function paintNgii(ctx,cell){
 if(!cell)return
 ctx.save()
 ctx.lineCap=ctx.lineJoin='round'
 // One stroke per width and colour. No borrowed lanes, links, or underpasses.
 let last=''
 for(const [points,w,,,,,paving] of cell.roads){
  const color=paving==='RDQ005'?'#b09b7c':w>=22?'#324963':w>=12?'#4e667b':w>=6?'#73838b':'#9c9d97'
  const key=w+color
  if(key!==last){
   if(last)ctx.stroke()
   ctx.beginPath();ctx.lineWidth=w;ctx.strokeStyle=color;last=key
  }
  path(ctx,points)
 }
 if(last)ctx.stroke()
 ctx.restore()
}

// Render the plane in metres. A single pass per UFID/management ID avoids
// repeat stripes at both the 500 m subdivision and the 2 km tile boundary.
export function flatDetails(ctx,rows,crossings,poles,m){
 const lane=m<=.7?tileMarkings(rows,true).paths:[]
 const bars=zebraPaths(crossings)
 ctx.save()
 ctx.lineCap='butt'
 for(const [kind,color,w] of [['median','#b4b6a4',.76],['center','#ffd177',.23],['dash','#f1f2e8',.21],['zebra','#fffdf3',.5]]){
  ctx.beginPath()
  for(const [,k,points] of kind==='zebra'?bars:lane)if(k===kind)path(ctx,points)
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
 }
 for(const [x,z,,,kinds] of poles){
  const r=Math.max(.52,1.9*m)
  ctx.fillStyle='#16323a';ctx.beginPath();ctx.arc(x,z,r*1.4,0,Math.PI*2);ctx.fill()
  ctx.fillStyle=kinds.every(k=>k===7)?'#8ae1cf':'#ffbf60'
  ctx.beginPath();ctx.arc(x,z,r*.85,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}

export async function readNgii(id,signal){
 const response=await fetch('./ngii-roads/'+id+'.bin',{signal})
 if(!response.ok)throw Error(id)
 return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
}

export function ngiiRoads(update,repaint){
 const cache=new Map(),failed=new Set(),pending=new Set()
 const note=document.querySelector('#ngiiNotice')
 let overview,enabled=false,facilities=true,revision=0,drawn
 function status(){
  note.hidden=!enabled
  note.textContent='국토지리정보원 · 도로중심선'+(failed.size?' · 자료 누락, 다시 시도':pending.size?' · 불러오는 중':'')
  note.disabled=!failed.size
  document.body.dataset.ngii=enabled?(failed.size?'error':pending.size?'loading':'ready'):'off'
 }
 note.onclick=()=>{failed.clear();drawn=null;activate(enabled);update()}
 function request(id,done){
  if(pending.has(id)||failed.has(id))return
  pending.add(id)
  readNgii(id).then(done).catch(()=>{if(facilities||!id.startsWith('details/'))failed.add(id)}).finally(()=>{pending.delete(id);revision++;status();update()})
  status()
 }
 function activate(on,details=facilities){
  if(facilities!==details){
   facilities=details;revision++
   if(!details)for(const id of failed)if(id.startsWith('details/'))failed.delete(id)
  }
  enabled=on
  if(on&&!overview)request('overview',groups=>{
   const c=document.createElement('canvas')
   c.width=width/8;c.height=depth/8
   const ctx=c.getContext('2d')
   ctx.scale(1/8,1/8);ctx.translate(-left,-north)
   ctx.lineJoin=ctx.lineCap='round'
   for(const [w,paths] of groups){
    ctx.strokeStyle=w<10?'#879699aa':w<22?'#687e89':'#374f67'
    ctx.lineWidth=w
    for(let i=0;i<paths.length;i+=2000){
     ctx.beginPath()
     for(const p of paths.slice(i,i+2000))path(ctx,p)
     ctx.stroke()
    }
   }
   overview=c
   if(enabled)repaint()
  })
  status()
 }
 function get(q){
  let entry=cache.get(q.id)
  if(!entry){
   request(q.id,rows=>cache.set(q.id,{cells:partition(rows),rows,used:performance.now()}))
   return
  }
  entry.used=performance.now()
  if(facilities&&!entry.detailed)request('details/'+q.id,data=>{
   entry.detailed=partition(entry.rows,data)
  })
  return facilities&&entry.detailed||entry.cells
 }
 function cell(q,d){
  return get(q)?.[(d.x+1000)/500+(d.z+1000)/125]
 }
 function direction(p){
  const q=at(p.x,p.z)
  const cells=get(q)||[]
  return matchRoad(cells.map(c=>({region:q,roadCell:c})),p)
 }
 // The flat layer needs neither the city geometry worker nor its street data.
 const canvas=document.querySelector('#ngiiPlane')
 function flat(view,show,grid,hydro){
  const m=view.span/innerWidth
  canvas.hidden=!show
  if(!show){drawn=null;return}
  const ratio=Math.min(devicePixelRatio,1.6)
  const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
  const key=[revision,view.x,view.z,view.span,view.a,view.e,w,h,grid,!!hydro].join()
  if(key===drawn)return
  drawn=key
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d'),sin=Math.sin(view.e)
  ctx.resetTransform();ctx.clearRect(0,0,w,h)
  ctx.translate(w/2,h/2);ctx.scale(ratio/m,ratio*sin/m);ctx.rotate(view.a);ctx.translate(-view.x,-view.z)
  ctx.save();ctx.beginPath();ctx.rect(left,north,width,depth);ctx.clip()
  ctx.fillStyle='#f4f0e7';ctx.fillRect(left,north,width,depth)
  if(hydro)hydro.paint(ctx,null,true,false,m,view)
  if(view.span/modelWidth(innerWidth)>3){
   ctx.imageSmoothingQuality='high'
   if(overview)ctx.drawImage(overview,left,north,width,depth)
  }else{
   const c=Math.cos(view.a),s=Math.sin(view.a),half=view.span/2,v=m*innerHeight/(2*sin)
   const dx=Math.abs(c)*half+Math.abs(s)*v,dz=Math.abs(s)*half+Math.abs(c)*v
   const visible=new Map(),crossings=new Map(),poles=new Map()
   const detail=facilities&&m<=1
   function collect(rows,dest,q){
    for(const [x,z,...rest] of rows||[])dest.set(rest[3],[x+q.x,z+q.z,...rest])
   }
   for(const q of regions){
    if(Math.abs(q.x-view.x)>dx+1000||Math.abs(q.z-view.z)>dz+1000)continue
    const cells=get(q)
    if(!cells)continue
    for(const d of cells){
     if(Math.abs(q.x+d.x+250-view.x)>dx+250||Math.abs(q.z+d.z+250-view.z)>dz+250)continue
     if(detail){
      collect(d.crossings,crossings,q)
      collect(d.poles,poles,q)
     }
     for(const row of d.roads){
      const uid=row[9]
      if(!visible.has(uid))visible.set(uid,[row[0].map(([x,z])=>[x+q.x,z+q.z]),...row.slice(1)])
     }
    }
   }
   const roads=[...visible.values()].sort((a,b)=>a[1]-b[1])
   paintNgii(ctx,{roads})
   if(detail)flatDetails(ctx,roads,[...crossings.values()],poles.values(),m)
  }
  if(grid){
   ctx.strokeStyle='#24484299';ctx.lineWidth=m;ctx.beginPath()
   for(let x=left;x<left+width;x+=2000){ctx.moveTo(x,north);ctx.lineTo(x,north+depth)}
   for(let z=north;z<north+depth;z+=2000){ctx.moveTo(left,z);ctx.lineTo(left+width,z)}
   ctx.stroke()
  }
  ctx.restore()
 }
 function trim(){
  if(cache.size<=48)return
  const oldest=[...cache].sort((a,b)=>a[1].used-b[1].used)
  for(const [id,entry] of oldest.slice(0,-48))if(performance.now()-entry.used>1500)cache.delete(id)
 }
 return {activate,flat,cell,direction,trim,get overview(){return overview}}
}

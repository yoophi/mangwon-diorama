import {hospitalSites} from './hospital-sites.js'
import {court} from './campus-courts.js'
import {campusLandscape} from './campus-landscape.js'
import {halls,hallFor,campusPlacement} from './campus-sites.js'
import roofs from './campus-roofs.json' with {type:'json'}
import data from './campuses.json' with {type:'json'}

// Retain the source survey and aerial roof records, but transfer ownership
// of the teaching hospital buildings to their dedicated meshes.
const wards=new Set(hospitalSites.flatMap(s=>Object.entries(s.rows).flatMap(([id,rows])=>rows.map(i=>id+':'+i))))

// One world-space boundary, even when a campus crosses several 2 km tiles.
// Outer rings and exclusions are drawn together with the even-odd rule.
export const campuses=data.map(c=>{
 const {polygons,center:[x,z]}=c
 const points=polygons.flat(2)
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
 const rows=Object.fromEntries(Object.entries(c.rows).map(([id,list])=>
  [id,list.filter(([i])=>!wards.has(id+':'+i))]))
 return {...c,rows,left,right,north,south,x,z,poi:true,campus:true,region:'대학교'}
})

const grounds={forest:'#548054',wood:'#548054',garden:'#92b566',grass:'#b7cc80',grassland:'#b1c580',meadow:'#a5be74',pitch:'#598e74',playground:'#c79c75',water:'#438595'}

// Repaint smaller features within the boundary so that a broad university
// land-use polygon cannot cover lawns, courts or lakes.
function landscape(ctx,surfaces){
 for(const [ring,kind] of surfaces){
  ctx.beginPath()
  for(const [x,z] of ring)ctx.lineTo(x,z)
  ctx.closePath()
  ctx.fillStyle=grounds[kind]+(kind==='water'?'ff':'c0');ctx.fill()
  if(kind==='pitch'){
   ctx.strokeStyle='#fff9d9';ctx.lineWidth=.9;ctx.stroke()
  }
 }
}

export function campusGround(ctx,q,areas,size=2000,dx=-1000,dz=-1000,selected=null,cover=[]){
 const x=q.x+dx,z=q.z+dz
 let surfaces
 for(const c of campuses){
  if(c.right<x-5||c.south<z-5||c.left>x+size+5||c.north>z+size+5)continue
  for(const polygon of c.polygons){
   ctx.save()
   ctx.translate(-q.x,-q.z)
   ctx.lineJoin='round'
   ctx.beginPath()
   for(const ring of polygon){
    ctx.moveTo(...ring[0])
    for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i])
    ctx.closePath()
   }
   ctx.fillStyle='#b3c9a350';ctx.fill('evenodd')
   const active=c===selected
   ctx.strokeStyle=active?'#fff4d6':'#fff1cd95';ctx.lineWidth=active?7:3;ctx.stroke()
   ctx.strokeStyle=active?'#12624f':'#497c687d';ctx.lineWidth=active?4:1.3;ctx.stroke()
   if(areas){
    ctx.clip('evenodd')
    ctx.translate(q.x,q.z)
    surfaces??=areas.filter(([,k])=>grounds[k]).sort((a,b)=>(a[1]==='water')-(b[1]==='water'))
    for(const [outer,kind,...holes] of cover){
     ctx.beginPath()
     for(const ring of [outer,...holes]){
      ctx.moveTo(...ring[0])
      for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i])
      ctx.closePath()
     }
     ctx.fillStyle=kind?'#a4bf75':'#679157'
     ctx.fill('evenodd')
    }
    landscape(ctx,cover.length?surfaces.filter(([,k])=>['water','pitch','playground'].includes(k)):surfaces)
    ctx.translate(-q.x,-q.z)
    court(ctx,c)
   }
   ctx.restore()
  }
 }
}

// The same indices feed atlas picking, shadows and both streamed meshes.
// Additional geometry is attached to its source row, never a second owner.
const names=new Set(campuses.map(c=>c.name))
export function prepareCampuses(q,d){
 const active=prepareCampusBuildings(q,d)
 if(active.length)campusLandscape(q,d,active)
 return active.length>0
}

// Reused on a fresh tile by the inspector. No planting or road mutations.
export function prepareCampusBuildings(q,d){
 d.guide??=[]
 // An old POI can be in another tile (Hansung). Preserve facilities such
 // as bicycle stations which happen to have the same name.
 d.guide=d.guide.filter(([kind,name])=>kind!=='주요 명소'||!names.has(name))
 const active=[]
 for(const c of campuses){
  if(c.right<q.x-1005||c.south<q.z-1005||c.left>q.x+1005||c.north>q.z+1005)continue
  active.push(c)
  const owns=([x,z])=>x>=q.x-1000&&x<q.x+1000&&z>=q.z-1000&&z<q.z+1000
  for(const pt of c.trees)if(owns(pt))(d.campusTrees??=[]).push([pt[0]-q.x,pt[1]-q.z])
  for(const [i,top] of c.rows[q.id]||[]){
   const row=d.buildings[i]
   const hall=hallFor(c.osm,q.id,row[0])
   row[5]=hall?.name||row[5]||c.name.split(' ')[0]
   const lid=!hall&&roofs[q.id]?.[i]
   row[6]=lid?{lid}:{top}
   if(hall){
    row[1]=hall.floors
    row[4]='교육연구시설'
    Object.assign(row[6],{kind:hall.kind,id:hall.id,note:hall.note,height:hall.height})
    d.guide.unshift(['주요 명소',hall.name,...hall.anchor,c.name,hall.note,hall.url])
   }
   if(hall)row[6].facade={gate:6,underwood:8,korea:8,portico:8,hall:1}[hall.kind]
   else if(['운동시설','문화및집회시설'].includes(row[4]))row[6].facade=9
   campusPlacement(row,d.terrain)
  }
  if(owns(c.center)){
   const ref=c.osm.split(',')[0]
   const url='https://www.openstreetmap.org/'+(ref[0]==='r'?'relation/':'way/')+ref.slice(1)
   d.guide.unshift(['주요 명소',c.name,c.x-q.x,c.z-q.z,'','캠퍼스 경계와 건물 모형 · 외관은 추정',url])
  }
 }
 if(q.id==='x2z0'){
  // Ewha Campus Complex, OSM way 349149573. The centre is open to the
  // promenade. The municipal source tile contains no above-ground row.
  const p=[[3716,-576],[3719,-569],[3851,-757],[3872,-744],[3737,-558],[3780,-559],
   [3898,-739],[3838,-776],[3755,-660],[3757,-646],[3716,-604]]
  const ecc=halls.find(h=>h.kind==='ecc')
  // Preserve the OSM axis and entrance. The inner faces are 20 m apart.
  const [x,z]=[3728,-564],u=132/Math.hypot(132,188),v=-188/Math.hypot(132,188)
  const face=(t,w)=>[x+t*u-w*v,z+t*v+w*u]
  p.splice(1,4,face(0,-10),face(230,-10),face(230,10),face(0,10))
  d.guide.unshift(['주요 명소',ecc.name,-196,-665,'이화여자대학교',ecc.note,ecc.url])
  const row=[p.map(([x,z])=>[x-q.x,z-q.z]),2,'철근콘크리트구조',null,'교육연구시설',ecc.name,{kind:ecc.kind,id:ecc.id,note:ecc.note,facade:6}]
  campusPlacement(row,d.terrain)
  d.buildings.push(row)
 }
 return active
}

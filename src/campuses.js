import {halls,hallFor,campusPlacement} from './campus-sites.js'
import {prepareIlgam} from './ilgam.js'
import data from './campuses.json' with {type:'json'}

// One world-space boundary, even when a campus crosses several 2 km tiles.
// Outer rings and exclusions are drawn together with the even-odd rule.
export const campuses=data.map(c=>{
 const {polygons,center:[x,z]}=c
 const points=polygons.flat(2)
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
 return {...c,left,right,north,south,x,z,poi:true,campus:true,region:'대학교'}
})

const grounds={forest:'#4f824b',wood:'#4f824b',garden:'#91b954',grass:'#b5ca71',pitch:'#528c74',water:'#438595'}

// Repaint smaller features within the boundary so that a broad university
// land-use polygon cannot cover lawns, courts or lakes.
function landscape(ctx,areas){
 for(const [ring,kind] of areas){
  if(!grounds[kind])continue
  ctx.beginPath()
  for(const [x,z] of ring)ctx.lineTo(x,z)
  ctx.closePath()
  ctx.fillStyle=grounds[kind]+'b0';ctx.fill()
  if(kind==='pitch'){
   ctx.strokeStyle='#fff9d9';ctx.lineWidth=.9;ctx.stroke()
  }
 }
}

export function campusGround(ctx,q,areas,size=2000,dx=-1000,dz=-1000){
 const x=q.x+dx,z=q.z+dz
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
   ctx.fillStyle='#9bc9ab80';ctx.fill('evenodd')
   ctx.strokeStyle='#fff2cd';ctx.lineWidth=5;ctx.stroke()
   ctx.strokeStyle='#367569';ctx.lineWidth=2.4;ctx.stroke()
   if(areas){
    ctx.clip('evenodd')
    ctx.translate(q.x,q.z)
    landscape(ctx,areas)
   }
   ctx.restore()
  }
 }
}

// The same indices feed atlas picking, shadows and both streamed meshes.
// Additional geometry is attached to its source row, never a second owner.
const names=new Set(campuses.map(c=>c.name))
export function prepareCampuses(q,d){
 if(q.id==='x8z1')prepareIlgam(d)
 // An old POI can be in another tile (Hansung). Preserve facilities such
 // as bicycle stations which happen to have the same name.
 d.guide=d.guide.filter(([kind,name])=>kind!=='주요 명소'||!names.has(name))
 let active=false
 for(const c of campuses){
  if(c.right<q.x-1005||c.south<q.z-1005||c.left>q.x+1005||c.north>q.z+1005)continue
  active=true
  const owns=([x,z])=>x>=q.x-1000&&x<q.x+1000&&z>=q.z-1000&&z<q.z+1000
  for(const pt of c.trees)if(owns(pt))(d.campusTrees??=[]).push([pt[0]-q.x,pt[1]-q.z])
  for(const [i,top] of c.rows[q.id]||[]){
   const row=d.buildings[i]
   const hall=hallFor(c.osm,q.id,row[0])
   row[5]=hall?.name||row[5]||c.name.split(' ')[0]
   row[6]={top}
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

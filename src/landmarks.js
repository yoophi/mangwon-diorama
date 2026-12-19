import {tourGrid} from './tour-towers.js'
import {activity,landmarkLight,lightSeed,towerWindows} from './night-lights.js'
import {tintSite} from './metro-tint.js'
import {civicModel} from './civic-models.js'
import {fireModel} from './fire-models.js'
import {danginModel} from './dangin-models.js'
import {parishModel} from "./parish-models.js"
import {roseGarden} from './rose-garden.js'
import {hospitalModel,hospitalGrid} from './hospital-models.js'
import {largeModel} from './large-models.js'
import {daelimPaint} from './daelim.js'
import {localModel} from './local-models.js'
import {commercialGrid,commercialModel} from './commercial-models.js'
import {seochoGallery} from './seocho-gallery.js'
import {kccAnnex} from './kcc-annex.js'
import {samseong167} from './samseong-167.js'
import {baekwoo} from './baekwoo.js'
import {samjungHotel} from './samjung-hotel.js'
import {meridienSeoul} from './meridien-seoul.js'
import {lionFactory} from './lion-factory.js'
import {leadersOne} from './leaders-one.js'
import {rainbow} from './rainbow.js'
import {sporex} from './sporex.js'
import {seounMain} from './seoun.js'
import {gardenSuite} from './garden-suite.js'
import {scienceCentre,youthLibrary} from './yeoksam.js'
import {kukkiwonModel} from './kukkiwon.js'
import {boroughModel} from './borough-models.js'
import {yeouidoModel} from './yeouido-models.js'
import {waterfrontModel} from './waterfront-models.js'
import {tourModel} from './tour-models.js'
import {crossing} from './bridge-models.js'
import {cityModel,officeGrid} from './city-models.js'
import {parkModel} from './park-models.js'
import {districtModel} from './district-models.js'
import {palaceModel} from './palace-models.js'
import {lotte,namsan,gate,ddp,peace,arena,parc,museum,raim,station,islands,tanks,garden} from './landmark-models.js'
import * as T from 'three'
import {sites} from './landmark-sites.js'
import {modelKit} from './landmark-kit.js'

function assembly({box,oval,dome,near,fine,beam,level}){
 const stone=0xe4dfcd,glass=0x49626c,copper=0x609b8a
 box(0,-15,0,196,38,110,0x938d80)
 box(0,5,0,204,3,118,0xd4cbbc)
 box(0,21,0,179,30,92,glass,true)
 box(0,39,0,198,6,112,stone)
 oval(0,44,0,68,6,68,0x9fafa4)
 dome(0,47,0,67,18,67,copper)
 if(level===1)return
 box(0,36,0,197,1.6,110,0x958e83)
 box(0,42.5,0,193,1,106,0xc5c6ba)
 for(const z of [-52,52])for(let i=0;i<8;i++)box(i*26-91,21,z,5,31,5,stone)
 for(const x of [-92,92])for(let i=0;i<4;i++)box(x,21,i*21-31.5,5,31,5,stone)
 if(!near)return
 for(let i=0;i<6;i++)box(0,9+i*4.7,0,181,.7,94,0xa6b3b1)
 for(let i=0;i<20;i++)box(0,-7-i*.95,55+i*1.35,51,27,1.6,stone)
 for(const z of [-46.3,46.3])for(let i=-22;i<=22;i++)box(i*4,21,z,.52,28,.8,0xb8b9af)
 for(let i=0;i<(fine?32:20);i++){
  const a=i*2*Math.PI/(fine?32:20)
  function point(j){
   const t=j*Math.PI/16,r=33.6*Math.cos(t)
   return [r*Math.cos(a),47+17.93*Math.sin(t),r*Math.sin(a)]
  }
  for(let j=0;j<8;j++)beam(point(j),point(j+1),.33,0x46786c)
 }
}
const builders={baekwoo,'samjung-hotel':samjungHotel,'meridien-seoul':meridienSeoul,'samseong-167':samseong167,'kcc-annex':kccAnnex,'seocho-gallery':seochoGallery,'lion-factory':lionFactory,'leaders-one':leadersOne,'rainbow-seocho':rainbow,'sporex-seocho':sporex,'seoun-main':seounMain,'garden-suite':gardenSuite,'science-centre':scienceCentre,'youth-library':youthLibrary,kukkiwon:kukkiwonModel,assembly,lotte,namsan,sung:gate,ddp,peace,kspo:arena,palace:gate,parc,parc2:parc,museum,dome:arena,raim,east:gate,station,islands,tanks,garden}
export function makeLandmark(s,level){
 const kit=modelKit(s,level)
 if(s.park==='roses'){
  const group=roseGarden(kit,s)
  group.position.set(s.x,s.ground,s.z);group.name=s.id
  return group
 }
 if(s.hospital)hospitalModel(kit,s)
 else if(s.large||s.jamsil==='annex')largeModel(kit,s)
 else if(s.civic)civicModel(kit,s)
 else if(s.fire)fireModel(kit,s)
 else if(s.dangin)danginModel(kit,s)
 else if(s.parish)parishModel(kit,s)
 else if(s.localSite)localModel(kit,s)
 else if(s.commercial)commercialModel(kit,s)
 else if(s.hall)boroughModel(kit,s)
 else if(s.yeouido)yeouidoModel(kit,s)
 else if(s.waterfront)waterfrontModel(kit,s)
 else if(s.tour)tourModel(kit,s)
 else if(s.structure)crossing(kit,s)
 else if(s.kind&&s.w)cityModel(kit,s)
 else if(s.park)parkModel(kit,s)
 else if(s.district)districtModel(kit,s)
 else if(s.royal)palaceModel(kit,s)
 else builders[s.id](kit,s)
 const group=kit.finish()
 group.position.set(s.x,s.ground,s.z)
 group.name=s.id
 if(group.userData.lamp&&s.floors>2){
  const grid=s.hospital?hospitalGrid(s):s.commercial?commercialGrid(s):['office','samsung','hotel'].includes(s.kind)?officeGrid(s):tourGrid(s)
  const hotel=!!s.hospital||s.profile==='hotel'||s.kind==='hotel'||s.tour==='hotel'
  if(grid)group.userData.windowTime=towerWindows(group.userData.lamp,grid,lightSeed(s.x,s.z),hotel)
 }
 // Keep both playing surfaces legible under the night sky without a
 // per-pitch light, additional draw call or wider scene exposure change.
 if(s.id==='tour-jamsilmain'||s.id==='large-34161470')group.userData.floodlit=group.children[0].material
 if(s.profile==='daelim103'){
  // The other three buildings use the city shader's winter roof tint.
  const colors=group.children[0].geometry.attributes.color
  const roof=new T.Color(daelimPaint.roof),snow=roof.clone().lerp(new T.Color(.95,.98,1),.84)
  const vertices=[],sample=new T.Color()
  for(let i=0;i<colors.count;i++)if(sample.fromBufferAttribute(colors,i).getHex()===daelimPaint.roof)vertices.push(i)
  let tint=roof
  group.userData.season=quarter=>{
   const next=quarter===3?snow:roof
   if(next===tint)return
   for(const i of vertices)colors.setXYZ(i,next.r,next.g,next.b)
   tint=next;colors.needsUpdate=true
  }
 }
 return group
}
export function lightLandmark(group,dark,quarter=0){
 group.userData.season?.(quarter)
 group.userData.floodlit?.color.setScalar(1+dark*3.5)
 const m=group.userData.lamp
 if(m){m.emissive.set(0xffcf92);m.emissiveIntensity=dark*.42}
}
export const sitePlace=s=>({name:s.name,alias:s.alias,x:s.x,z:s.z,y:s.ground+(s.hotelHeight||s.height),poi:true,site:s,region:'랜드마크'})
export const siteNames=new Set(sites.map(s=>s.name))

// One owner per site, even while neighbouring chunks or LODs overlap.
export function landmarkScene(scene,models=sites){
 const live=new Map(),matrix=new T.Matrix4(),frustum=new T.Frustum()
 const bounds=models.map(s=>new T.Box3(
  new T.Vector3(s.x-s.width/2,s.ground-40,s.z-s.width/2),
  new T.Vector3(s.x+s.width/2,s.ground+(s.hotelHeight||s.height),s.z+s.width/2)))
 function sync(camera,view,layers,level,dark,quarter,clock){
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  models.forEach((s,i)=>{
   const old=live.get(s)
   const visible=level&&layers.ground&&layers[s.layer]&&(frustum.intersectsBox(bounds[i])||view.sight?.intersectsBox(bounds[i]))
   const lod=visible?(Math.hypot(s.x-view.x,s.z-view.z)>900?Math.min(level,2):level):0
   if(old&&old.level!==lod){
    old.group.removeFromParent()
    for(const m of old.group.children){m.geometry.dispose();m.material.dispose()}
    live.delete(s)
   }
   if(!lod)return
   if(!live.has(s)){
    const group=makeLandmark(s,lod)
    scene.add(group);live.set(s,{level:lod,group,seed:lightSeed(s.x,s.z),busy:activity(s.x,s.z)})
   }
   const item=live.get(s)
   const windowTime=item.group.userData.windowTime
   if(windowTime&&clock)windowTime.value=clock[0]
   lightLandmark(item.group,clock?landmarkLight(clock,item.seed,item.busy):dark,quarter)
   if(item.theme!==layers.theme&&!s.structure&&Object.keys(s.rows).length){
    item.theme=layers.theme
    tintSite(item.group,layers.theme?.site(s))
   }
  })
  document.body.dataset.landmarks=[...live.keys()].map(s=>s.id).join(',')
 }
 return {sync,labels:()=>[...live.keys()].filter(s=>!s.unlisted).map(sitePlace),walls:()=>[...live.values()].flatMap(v=>v.group.children)}
}

// Atlas tiles are independently loaded. Clip a crossing to each tile it
// traverses, keeping a single searchable/pickable name at its owner.
export function tileCrossing(s,q){
 if(q.id==='gangnam')return
 const x=q.x,z=q.z
 const bounds=new T.Box3(new T.Vector3(x-1000,-100,z-1000),new T.Vector3(x+1000,500,z+1000))
 const pad=s.deckWidth/2+20
 if(!s.points.some(([u,v],i)=>{
  if(!i)return false
  const [a,b]=s.points[i-1]
  return bounds.intersectsBox(new T.Box3(new T.Vector3(Math.min(a,u)-pad,0,Math.min(b,v)-pad),new T.Vector3(Math.max(a,u)+pad,1,Math.max(b,v)+pad)))
 }))return
 return clipToTile(makeLandmark(s,3),q)
}

export function clipToTile(model,{x,z}){
 const planes=[
  new T.Plane(new T.Vector3(1,0,0),1000-x),new T.Plane(new T.Vector3(-1,0,0),1000+x),
  new T.Plane(new T.Vector3(0,0,1),1000-z),new T.Plane(new T.Vector3(0,0,-1),1000+z)]
 for(const m of model.children){
  m.material.clippingPlanes=planes
  m.material.clipShadows=true
 }
 return model
}

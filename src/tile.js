import {travelRoads,vehiclePose} from './road-travel.js'
import {trafficSpeed} from './traffic.js'
import {attachLanes,laneOffset} from './road-lanes.js'
import {siteGround} from './site-ground.js'
import {schoolGround} from './school-ground.js'
import {neighbourhoodGround} from './neighbourhood-ground.js'
import {prepareApartments} from './apartment-models.js'
import {railMaterial} from './rail-surface.js'
import {dining} from './river-dining.js'
import {hallHeight} from './borough-sites.js'
import {clearWaterfront} from './waterfront-sites.js'
import {prepareTourSites} from './tour-sites.js'
import {exitModel} from './station-exits.js'
import {clearVenueTrees} from './city-sites.js'
import {riverMaterial} from './han-water.js'
import {prepareCampuses,campusGround} from './campuses.js'
import {prepareDistricts} from './district-sites.js'
import {preparePalaces,palaceGround} from './palace-grounds.js'
import {makeLandmark,tileCrossing,clipToTile} from './landmarks.js'
import {grounded,sites,replacements,outsidePlaza,outsideTowerBase,gangnamLandmarks} from './landmark-sites.js'
import {actorModel} from './actors.js'
import {inside,mangwonAreas} from './geography.js'
import {site63,sixtyThree} from './tower.js'
import * as T from 'three'
import {diorama} from './diorama.js'
import {tileMarkings,roofTexture,tilePaint} from './tile-surfaces.js'
import {elevation} from './geography.js'
import {stadium} from './stadium.js'
import {path} from './path.js'
import {density,sensor,advanceWalker,demandByHour} from './mobility.js'
import {parks} from './parks.js'
const {PI}=Math
async function read(name){
 const version='roads5'
 const r=await fetch('./'+name+'.json?v='+version)
 if(!r.ok)throw Error(name+' '+r.status)
 return r.json()
}
async function core(){
 const [D,street,canopy,guide,walks,flow,shops]=await Promise.all(['map','trees','canopy','guide','walks','flow','places'].map(read))
 const main=[['주요 명소','망원역',585,-86],['주요 명소','망원시장',229,-128],['주요 명소','망리단길',147,48]]
 return {...D,areas:mangwonAreas(D),street,canopy,walks,flow,guide:[...main,...parks.map(p=>['공원',p.name,p.x,p.z,'',p.desc,p.source]),...shops.map(p=>[p.kind,p.name,p.x,p.z,p.addr,p.tip,p.source]),...guide]}
}
export async function tile(region){
 const {id}=region
 const [D,tex,lines]=await Promise.all([id==='c'?core():read('tiles/'+id),
  new T.TextureLoader().loadAsync('./tiles/'+id+'.webp'),id==='c'?read('markings'):null])
 attachLanes(D)
 D.namsan=id==='x4z0'
 preparePalaces(region,D)
 prepareDistricts(region,D)
 clearWaterfront(region,D)
 prepareTourSites(region,D)
 const campus=prepareCampuses(region,D)
 prepareApartments(D)
 if(D.campusTrees)D.trees.push(...D.campusTrees)
 if(D.campusPlanting)D.trees.push(...D.campusPlanting)
 clearVenueTrees(region,D)
 if(id==='c'||D.siteCover?.length||D.schoolFields?.length||campus||sites.some(s=>s.royal&&s.tile===id)){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=tex.image.width
  const ctx=canvas.getContext('2d')
  ctx.drawImage(tex.image,0,0)
  ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(canvas.width/2000,canvas.height/2000)
  neighbourhoodGround(ctx,region)
  if(campus)campusGround(ctx,region,D.areas,2000,-1000,-1000,null,D.campusCover)
  siteGround(ctx,D.siteCover)
  schoolGround(ctx,D.schoolFields)
  palaceGround(ctx,region)
  tex.image=canvas;tex.needsUpdate=true
 }
 let seed=id.charCodeAt(0)*111
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)]
 const group=new T.Group(),detail=new T.Group(),h=(x,z)=>elevation(D.terrain,x,z)
 group.position.set(region.x,0,region.z);group.add(detail)
 const plane=new T.PlaneGeometry(2000,2000,128,128).rotateX(-PI/2),p=plane.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,h(p.getX(i),p.getZ(i)))
 plane.computeVertexNormals();tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const floor=new T.Mesh(plane,new T.MeshLambertMaterial({map:tex}));floor.receiveShadow=true;detail.add(floor)
 const golden=id==='x2z2'&&D.buildings.find(b=>b[1]===60&&inside(site63.slice(2),b[0]))
 if(golden)D.guide.unshift(site63)
 if(id==='x4z0')D.trees=D.trees.filter(outsideTowerBase)
 if(id==='x9z2')D.trees=D.trees.filter(outsidePlaza)
 const skip=replacements(id,D.buildings)
 if(golden)skip.add(golden)
 const markings=lines||tileMarkings(D.roads)
 const model=diorama({region,root:detail,terrain:floor,D,h,rand,pick,custom:skip,skirt:false,markings,
  rim:roofTexture(D),paint:()=>tilePaint(D,markings,region)})
 if(id!=='gangnam'&&D.areas.some(([,k])=>k==='water')){
  for(const m of model.surfaces.materials)riverMaterial(m)
 }
 if(id!=='gangnam'){
  const {materials,flat}=model.surfaces
  for(const mat of [...materials,flat.children[0].material])railMaterial(mat)
 }
 model.finish()
 group.add(model.surfaces.flat)
 const {groups}=model
 const exits=exitModel(region,h)
 if(exits)groups.roads.add(exits)
 const monuments=new Map()
 for(const s of id==='gangnam'?gangnamLandmarks:sites){
  if(!s.structure&&s.tile!==id&&!s.rows[id])continue
  let placed=grounded(s,D.anchors)
  if(s.id==='baekwoo'||s.id==='tour-jamsilmain')placed={...placed,districtBase:-30-placed.ground}
  const obj=s.structure?tileCrossing(s,region):makeLandmark(s.aprons?.[id]?{...placed,apron:s.aprons[id]}:placed,3)
  if(!obj)continue
  obj.position.x-=region.x;obj.position.z-=region.z
  groups[s.layer].add(obj)
  if(s.structure&&s.tile!==id)continue
  const old=D.guide.find(p=>p[1]===s.name)
  const pin=['주요 명소',s.name,obj.position.x,obj.position.z,old?.[4]||'','전용 모형 · 외관과 세부 치수는 추정',old?.[6]||'https://github.com/yoophi/seoul-tour/blob/main/docs/'+(s.waterfront?'HANGANG.md':s.structure||s.w&&s.kind?'CITY-MODELS.md':s.district?'DISTRICTS.md':s.royal?'PALACES.md':'LANDMARKS.md#'+s.id)]
  if(s.unlisted)continue
  if(s.civic||s.fire||s.parish||s.dangin){
   pin[4]=s.address
   const basis={osm:'OSM',map:'지도 대장',register:'건축물대장',estimate:'추정',reference:'공개 건축자료 참고'}
   pin[5]=basis[s.source]+' 높이 '+s.height+' m · 입면 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/'+(s.civic?'CIVIC.md':s.fire?'FIRE-STATIONS.md':s.dangin?'DANGIN.md':'PARISHES.md')
  }else if(s.localSite){
   pin[4]=s.address
   pin[5]=s.profile==='hanseo'?'대장 3층 · 본당 용마루 약 12.6 m · 탑 십자가 포함 '+s.height+' m 추정':
    s.profile==='brickRow'?'지상 2층 · 지하 1층 · 옥상 포함 높이 '+s.height+' m 추정 · 외관 재구성':
    s.profile==='gardenEdge'?'구 주택 자리 · 인접 시설과 녹지 재구성 · 용도 미확인 · 3.3 m 추정':
    s.profile==='sammun'?'망원정 터 동남쪽 삼문으로 추정 · 5.2 m 추정':
    s.profile==='pavilion'?'2층 누각 · 높이 6.9 m 추정 · 등고선과 계단에 맞춘 언덕':
    s.profile==='greenBank'?'옹벽과 수목 재구성 · 수관까지 약 '+s.height+' m · 건물 현황 미확인':
    !s.floors?'층수 미상 · 모형 높이 '+s.height+' m 추정 · 외관 재구성':
    s.towers?'101동 10층 32.6 m · 102동 13층 42.8 m · 대장 높이 · 외관 추정':
    '대장 '+s.floors+'층 · '+(s.source==='estimate'?'추정 높이 ':'')+s.height+' m · 외관 추정'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/LOCAL-BUILDINGS.md'
  }
  if(s.yeoksam){
   pin[4]=s.address
   pin[5]=s.feature+' · 건축물대장 · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/YEOKSAM.md'
  }
  if(s.id==='seocho-gallery'){
   pin[4]=s.address
   pin[5]='서초동 1322-4 · 앞마당과 전시관 재구성 · 높이 약 '+s.height+' m 추정'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/SEOCHO-GALLERY.md'
  }
  if(s.id==='kcc-annex'){
   pin[4]=s.address
   pin[5]='2020년 별관 · 일반철골구조 · 대장 지상 2층 · 높이 '+s.height+' m · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/KCC-ANNEX.md'
  }
  if(s.id==='samseong-167'){
   pin[4]=s.address
   pin[5]='삼성동 167 · 공사장 일부 재구성 · 가설동 높이 약 '+s.height+' m 추정 · 층수 미상'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/SAMSEONG-167.md'
  }
  if(s.id==='baekwoo'){
   if(id==='x6z2'){pin[2]=997;pin[3]=797}
   pin[4]=s.address
   pin[5]='지상 5층 · 높이 약 '+s.height+' m 추정 · 두 구역의 원본 윤곽 통합'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/BAEKWOO.md'
  }
  if(s.id==='samjung-hotel'){
   pin[4]=s.address
   pin[5]='건축물대장 지상 11층 · 높이 '+s.height+' m · 객실동과 곡면 차양 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/SAMJUNG-HOTEL.md'
  }
  if(s.id==='meridien-seoul'){
   if(id!=='gangnam')clipToTile(obj,region)
   // The eastern fragment is in a separately opened atlas cell.
   if(id==='x6z3'){pin[2]=-988;pin[3]=-420}
   pin[4]=s.address
   pin[5]='호텔 철거 부지 · 가림막 약 4.5 m 추정 · 항공사진 기반 현장 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/MERIDIEN-SEOUL.md'
  }
  if(s.id==='lion-factory'){
   pin[4]=s.address
   pin[5]='1972년 공장 · 대장 지상 2층 · 지하 1층 · 높이 약 '+s.height+' m 추정 · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/LION-FACTORY.md'
  }
  if(s.id==='leaders-one'){
   pin[4]=s.address
   pin[5]='상가동 · 대장 지상 5층 · 지하 3층 · 높이 '+s.height+' m · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/LEADERS-ONE.md'
  }
  if(s.id==='rainbow-seocho'){
   pin[4]=s.address
   pin[5]='무지개쇼핑센터 · 대장 지상 6층 · 지하 2층 · 옥탑 포함 약 '+s.height+' m 추정'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/RAINBOW.md'
  }
  if(s.id==='sporex-seocho'){
   pin[4]=s.address
   pin[5]='신관 지상 5층 · 지하 1층 · 아치 지붕 포함 약 '+s.height+' m 추정'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/SPOREX.md'
  }
  if(s.id==='seoun-main'){
   pin[4]=s.address
   pin[5]='본관 4층 14.85 m · 건축물대장 · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/SEOUN.md'
  }
  if(s.id==='garden-suite'){
   pin[4]=s.address
   pin[5]='주거동 23층 84.6 m 두 동 · 중앙동 4층 20.4 m · 건축물대장 · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/GARDEN-SUITE.md'
  }
  if(s.id==='kukkiwon'){
   pin[4]=s.address
   pin[5]='지상 3층 · 지하 1층 태권도장 · 높이 '+s.height+' m 추정 · 서울미래유산 2013-025'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/KUKKIWON.md'
  }
  const visits=dining.filter(v=>v.id===s.id)
  if(visits.length){
   pin[4]=visits[0].address
   pin[5]=visits.map(v=>v.area+' · '+v.name+' · '+v.feature).join(' / ')
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/RIVER-DINING.md'
  }
  if(s.hall){
   pin[4]=s.address
   pin[5]=s.feature+' · '+hallHeight(s)+' · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/BOROUGH-HALLS.md'
  }
  if(s.park){
   pin[4]=s.area
   pin[5]=s.feature+' · 세부 외관은 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/'+(s.park==='roses'?'OLYMPIC-FLORA.md':'PARK-FACILITIES.md')
  }
  if(s.large||s.yeouido||s.commercial){
   const source={register:'건축물대장',osm:'OpenStreetMap',estimate:'추정'}
   pin[4]=s.address
   pin[5]=s.floors+'층 · '+s.height+' m · 높이 '+source[s.source]+' · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/'+(s.large?'LARGE-BUILDINGS.md':s.commercial?'COMMERCIAL.md':'YEOUIDO.md')
  }
  if(s.tour){
   pin[4]=s.address
   pin[5]=(s.tour==='cathedral'?'국가유산청 · 본당 23 m, 종탑 45 m':'건축물대장 '+s.floors+'층 · '+s.height+' m')+' · '+s.feature+' · 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/TOUR100.md#'+s.id
  }
  if(s.jamsil){
   if(s.id==='tour-jamsilmain'&&id==='x8z2')pin[2]=-970
   pin[4]=s.address
   pin[5]=(s.source==='register'||s.id==='tour-jamsilmain'?'대장 높이 ':'추정 높이 ')+s.height+' m · 기존 경기장 외관 재구성'
   pin[6]='https://github.com/yoophi/seoul-tour/blob/main/docs/JAMSIL.md'
  }
  if(old)D.guide.splice(D.guide.indexOf(old),1)
  if(s.large||s.commercial)D.guide.push(pin)
  else D.guide.unshift(pin)
  monuments.set(pin,{s,obj})
 }
 const landmark=golden?site63:null
 const towerLayer='business'
 const tower=golden?sixtyThree(groups.business,h):null
 const landmarkHeight=golden?249.58:0
 const arena=D.buildings.find(b=>b[5]==='서울월드컵경기장')
 if(arena)stadium(T,groups.other,h,arena)
 function select(layers){
  detail.visible=layers.ground
  model.surfaces.flat.visible=!layers.ground&&layers.roads
  model.select(layers)
 }
 const cars=[],walkers=[]
 for(const [points,w,n,one,,,,info,level,portals] of travelRoads(D)){
  if(w<6)continue
  const line=path(points),station=D.flow.roadSensors?.[n]??D.flow.fallback??sensor(n)
  for(let t=10+rand()*45;t<line.length-7;t+=38+rand()*48){
   const dir=one||rand()>.5?1:-1
   cars.push({line,t,dir,level,portals,fraction:(t*.61803398875)%1,link:info?.[dir>0?2:3],v:(w>=11?12:6)*dir,lane:laneOffset(info,w,dir,one?0:w*.24*dir,(t*.61803398875)%1),c:pick([0xf8f8ed,0x38454c,0xef9436,0xb6402b,0x8393a7]),station,rank:rand()})
  }
 }
 for(const [,coords] of D.walks){
  const line=path(coords)
  for(let t=rand()*46;t<line.length;t+=42+rand()*54)walkers.push({line,t,v:rand()>.5?1.15:-1.26,c:pick([0x274477,0xc05426,0xd7d5bc,0x536976])})
 }
 const motion=actorModel(groups.traffic,model,h,cars,walkers,region)
 let seconds=0
 function move(dt,minute,span){
  seconds+=dt
  motion.begin()
  let count=0
  const rates=Object.fromEntries(Object.entries(D.flow.stations).map(([k,v])=>[k,density(v,minute)]))
  for(const car of cars){
   if(car.rank>=rates[car.station])continue
   const {line,v,c,lane}=car;car.t=(line.length+car.t+trafficSpeed(car.link,v)*dt)%line.length
   const pose=vehiclePose(car,car.t)
   if(!pose)continue
   const [x,z,a]=pose
   motion.vehicle(x,z,v<0?a+PI:a,c,null,span*.85,car.level)
   count++
  }
  for(const ped of walkers){
   advanceWalker(ped,dt)
   const [x,z,a]=ped.line.at(ped.t)
   motion.pedestrian(x,z,a,ped,seconds)
  }
  motion.finish()
  return count
 }
 return {...region,monuments,D,group,detail,h,model,plane,tex,hourly:()=>demandByHour(cars,D.flow.stations),landmark,landmarkHeight,golden,tower,towerLayer,select,move}
}

import {inside} from './geography.js'
import {seoulTower,lotteTower,towerHeight,site63,sixtyThree} from './tower.js'
import * as T from 'three'
import {cityModel} from './city.js'
import {elevation} from './geography.js'
import {stadium} from './stadium.js'
import {species} from './botany.js'
import {extraSpecies} from './species.js'
import {path} from './path.js'
import {density,sensor,advanceWalker} from './mobility.js'
import {parks} from './parks.js'
const {sin,cos,PI,min,max}=Math
async function read(name){
 const r=await fetch('./'+name+'.json')
 if(!r.ok)throw Error(name+' '+r.status)
 return r.json()
}
async function core(){
 const [D,street,canopy,guide,walks,flow,shops]=await Promise.all(['map','trees','canopy','guide','walks','flow','places'].map(read))
 const main=[['주요 명소','망원역',585,-86],['주요 명소','망원시장',229,-128],['주요 명소','망리단길',147,48]]
 return {...D,street,canopy,walks,flow,guide:[...main,...parks.map(p=>['공원',p.name,p.x,p.z,'',p.desc,p.source]),...shops.map(p=>[p.kind,p.name,p.x,p.z,p.addr,p.tip,p.source]),...guide]}
}
export async function tile(region){
 const {id}=region
 const [D,tex]=await Promise.all([id==='c'?core():read('tiles/'+id),new T.TextureLoader().loadAsync('./tiles/'+id+'.webp')])
 let seed=id.charCodeAt(0)*111
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)]
 const group=new T.Group(),detail=new T.Group(),h=(x,z)=>elevation(D.terrain,x,z)
 group.position.set(region.x,0,region.z);group.add(detail)
 const mesh=(g,m)=>{const obj=new T.Mesh(g,m);obj.castShadow=obj.receiveShadow=true;detail.add(obj);return obj}
 const mat=(p={})=>new T.MeshLambertMaterial(p)
 const plane=new T.PlaneGeometry(2000,2000,128,128).rotateX(-PI/2),p=plane.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,h(p.getX(i),p.getZ(i)))
 plane.computeVertexNormals();tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const floor=new T.Mesh(plane,mat({map:tex}));floor.receiveShadow=true;group.add(floor)
 const dummy=new T.Object3D(),color=new T.Color(),unit=new T.BoxGeometry()
 function batch(geo,n,cast=false){
  const b=new T.InstancedMesh(geo,mat({flatShading:true}),n);b.count=0;b.castShadow=cast;b.receiveShadow=true;detail.add(b);return b
 }
 function put(b,x,y,z,w,t,d,c,a=0){
  dummy.position.set(x,y,z);dummy.rotation.y=-a;dummy.scale.set(w,t,d);dummy.updateMatrix()
  b.setMatrixAt(b.count,dummy.matrix);b.setColorAt(b.count++,color.set(c))
 }
 const roof=batch(unit,D.buildings.length*2+100,true)
 const box=(...a)=>put(roof,...a)
 const namsan=id==='x4z0'?D.guide.find(p=>p[6]==='https://www.openstreetmap.org/relation/16474080'):null
 const jamsil=id==='x9z2'?D.guide.find(p=>p[1]==='롯데월드타워'):null
 const golden=id==='x2z2'&&D.buildings.find(b=>b[1]===60&&inside(site63.slice(2),b[0]))
 if(golden)D.guide.unshift(site63)
 const custom=golden||jamsil&&D.buildings.find(b=>b[1]===123&&b[3]===555&&inside(jamsil.slice(2),b[0]))
 const model=cityModel({D,h,box,mat,mesh,rand,pick,compact:true,custom})
 const landmark=golden?site63:custom?jamsil:namsan
 const tower=golden?sixtyThree(detail,h):custom?lotteTower(detail,h,custom):namsan?seoulTower(detail,h,namsan):null
 const landmarkHeight=golden?249.58:custom?custom[3]:towerHeight
 const arena=D.buildings.find(b=>b[5]==='서울월드컵경기장')
 if(arena)stadium(T,detail,h,arena)
 const profiles={...species,...extraSpecies},colors=[]
 const trees=batch(new T.IcosahedronGeometry(1,0),D.street.length*3+D.trees.length)
 const trunks=batch(unit,D.street.length+D.trees.length)
 function plant(x,z,name,cap=6){
  if(cap<.6)return
  const y=h(x,z),r=profiles[name]||species['기타'],s=min(cap/4.1,.85+rand()*.38)
  put(trunks,x,y+2*s,z,.35,4*s,.35,0x805f52)
  for(let j=0;j<(name?3:1);j++){
   const a=j*PI+rand(),f=s*(j?.72:name?1:1.38)
   colors.push([r,.85+rand()*.25])
   put(trees,x+(j?cos(a)*s*r[3]:0),y+s*(r[4]+(j?-.45:1)),z+(j?sin(a)*s*r[3]:0),f*r[1],f*r[2],f*r[1],r[5],a)
  }
 }
 D.street.forEach(([x,z,n],i)=>plant(x,z,n,D.canopy[i]))
 D.trees.forEach(([x,z])=>plant(x,z))
 function season(q){
  colors.forEach(([r,v],i)=>trees.setColorAt(i,color.set(r[5+q]).multiplyScalar(v)))
  if(trees.instanceColor)trees.instanceColor.needsUpdate=true
  model.snow.value=q===3?.68:0
 }
 const cars=[],walkers=[]
 for(const [points,w,n,one] of D.roads){
  if(w<6)continue
  const line=path(points),station=D.flow.roadSensors?.[n]??D.flow.fallback??sensor(n)
  for(let t=10+rand()*45;t<line.length-7;t+=38+rand()*48){
   const dir=one||rand()>.5?1:-1
   cars.push({line,t,dir,v:(w>=11?12:6)*dir,lane:one?0:w*.24*dir,c:pick([0xf8f8ed,0x38454c,0xef9436,0xb6402b,0x8393a7]),station,rank:rand()})
  }
 }
 for(const [,coords] of D.walks){
  const line=path(coords)
  for(let t=rand()*46;t<line.length;t+=42+rand()*54)walkers.push({line,t,v:rand()>.5?1.15:-1.26,c:pick([0x274477,0xc05426,0xd7d5bc,0x536976])})
 }
 const motion=batch(unit,cars.length*2+walkers.length*3);motion.frustumCulled=false
 function move(dt,minute){
  motion.count=0
  const rates=Object.fromEntries(Object.entries(D.flow.stations).map(([k,v])=>[k,density(v,minute)]))
  for(const car of cars){
   if(car.rank>=rates[car.station])continue
   const {line,v,c,lane}=car;car.t=(line.length+car.t+v*dt)%line.length
   const [x,z,a]=line.at(car.t,lane),y=h(x,z)
   put(motion,x,y+.64,z,4.4,.86,1.93,c,a)
   put(motion,x,y+1.31,z,2.48,.63,1.74,0x35455a,a)
  }
  const count=motion.count/2
  for(const ped of walkers){
   advanceWalker(ped,dt)
   const [x,z,a]=ped.line.at(ped.t),y=h(x,z)
   put(motion,x,y+.41,z,.31,.81,.38,0x333749,a)
   put(motion,x,y+1.14,z,.45,.69,.56,ped.c,a)
   put(motion,x,y+1.68,z,.35,.39,.36,0xebc4a1,a)
  }
  motion.instanceMatrix.needsUpdate=true
  if(motion.instanceColor)motion.instanceColor.needsUpdate=true
  return count
 }
 return {...region,D,group,detail,h,model,landmark,landmarkHeight,golden,tower,season,move,motion}
}

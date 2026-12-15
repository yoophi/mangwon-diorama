import {tunnelOverlay} from './underground.js'
import {streetFurniture} from './road-furniture.js'
import {olympicTile} from './olympic-ground.js'
import * as T from 'three'
import {cityModel} from './city.js'
import {protectedStand} from './protected-trees.js'
import {woodland} from './trees.js'
import {roads} from './streets.js'
import {buildingLayer,filterBuildings,keys} from './model-layers.js'
import {elevatedModel,groundRoads} from './elevated.js'
import {tilePaint,tileMarkings,roadTexture} from './tile-surfaces.js'
import {mangwonAreas} from './geography.js'
import {layerSurfaces} from './layer-surfaces.js'

// All model geometry uses tile-local metres. Only the parent knows its atlas offset.
export function diorama({region={id:'c',x:0,z:0},root,terrain,D,h,rand,pick,markings,rim,custom,skirt,paint}){
 const groups=Object.fromEntries(keys.map(key=>[key,new T.Group()]))
 root.add(...Object.values(groups))
 const mat=(p={})=>new T.MeshLambertMaterial(p)
 const mesh=(geometry,material)=>{
  const o=new T.Mesh(geometry,material)
  o.castShadow=o.receiveShadow=true;root.add(o);return o
 }
 const dummy=new T.Object3D(),unit=new T.BoxGeometry(),color=new T.Color()
 function inst(g,m,n,cast=true){
  const o=new T.InstancedMesh(g,m,n)
  o.castShadow=cast;o.receiveShadow=true;o.count=0;o.frustumCulled=false;root.add(o);return o
 }
 function put(o,x,y,z,w,b,d,c,a=0,tilt=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,b,d);dummy.rotation.set(tilt,-a,0,'YXZ');dummy.updateMatrix()
  o.setMatrixAt(o.count,dummy.matrix);o.setColorAt(o.count++,color.set(c))
 }
 const pending=Object.fromEntries(keys.map(key=>[key,[]]))
 const boxes=Object.fromEntries(keys.map(key=>[key,(...args)=>pending[key].push(args)]))
 function finish(){
  for(const [key,rows] of Object.entries(pending)){
   if(!rows.length)continue
   const batch=inst(unit,mat(),rows.length)
   groups[key].add(batch)
   for(const row of rows)put(batch,...row)
   rows.length=0
  }
 }
 const model=cityModel({D,h,mat,mesh,rand,pick,custom,skirt,rim,boxFor:house=>boxes[buildingLayer(house)]})
 const buildingTypes=D.buildings.map(buildingLayer)
 const buildings=filterBuildings(model.city.geometry,model.firstFace,model.ends,buildingTypes)
 const heritage=protectedStand(groups.trees,region,h)
 const forest=woodland({put,h,mat,capacity:D.trees.length+D.street.length+64,inst:(...args)=>{
  const batch=inst(...args)
  groups.trees.add(batch)
  return batch
 }})
 for(const [x,z,kind] of D.trees)if(heritage.free(x,z))forest.tree(x,z,1.18,null,undefined,kind)
 const sizes={'양버즘나무':1.25,'은행나무':.99,'느티나무':1.1,'이팝나무':.9}
 D.street.forEach(([x,z,name],i)=>heritage.free(x,z)&&forest.tree(x,z,sizes[name]||.93,name,D.canopy[i]))
 const raised=elevatedModel(region)
 if(raised)groups.roads.add(raised)
 const fixtures=streetFurniture(D,h)
 if(fixtures)groups.roads.add(fixtures)
 // Keep the hand-authored station kerbs and replace only verified lane stripes.
 if(region.id==='c'&&D.roadInfo){
  const replace=([i,k])=>D.roadInfo[i]?.[0]&&(k==='center'||k==='dash')
  markings={...markings,paths:markings.paths.filter(r=>!replace(r)).concat(tileMarkings(D.roads).paths.filter(replace))}
 }
 const visible=D.passages?.length?[...D.roads,...D.passages]:D.roads
 const lower=groundRoads(region,visible),split=lower!==D.roads
 const lowerData=split?{...D,roads:lower,areas:region.id==='c'&&!paint?mangwonAreas(D):D.areas}:D
 const lowerLines=split?tileMarkings(lower):markings
 const surfaces=layerSurfaces(terrain,split?()=>{
  const [earth,network]=tilePaint(lowerData,lowerLines,region)
  const flat=roadTexture(visible,markings)
  return [earth,network,flat]
 }:paint,split,olympicTile(region.id),D.schoolFields,D.siteCover)
 const tunnels=tunnelOverlay(surfaces.flat,D)
 const streets={}
 function update(selection,x,z,span,quarter){
  if(fixtures)fixtures.visible=selection.ground&&span<750
  const plane=!selection.ground
  const key=plane?'flat':'terrain'
  if(selection.roads&&span<930&&!streets[key]){
   const street=roads(T,plane?D:lowerData,h,plane?markings:lowerLines,plane)
   const parent=plane?surfaces.flat:groups.roads
   parent.add(street);streets[key]=street
  }
  if(streets[key])streets[key].visible=selection.roads&&span<930
  return selection.trees&&forest.update(x,z,span,quarter)
 }
 function season(k,light=1){
  heritage.update(k)
  model.snow.value=k===3?.85:0
  terrain.material.color.set([0xffffff,0xd9f3cb,0xffdfba,0xeaf6ff][k])
  terrain.material.emissive.set(k===3?0x79828b:0);terrain.material.emissiveIntensity=k===3?.68*light:0
 }
 function select(selection){
  for(const key of keys)groups[key].visible=selection[key]
  buildings.apply(selection)
  surfaces.select(selection)
  tunnels?.(selection)
 }
 return {...model,groups,boxes,finish,unit,put,inst,tree:forest.tree,buildingTypes,buildings,
  surfaces,select,season,update,rim}
}

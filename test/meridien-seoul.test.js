import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3,Vector3} from 'three'
import {elevation,inside} from '../src/geography.js'
import {sites,gangnamLandmarks,replacements,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace,lightLandmark,clipToTile} from '../src/landmarks.js'
import {buildingLayer} from '../src/model-layers.js'
import {regions} from '../src/regions.js'

for(const [id,row,neighbors] of [
 ['x5z3',374,[2740,763,396]],['x6z3',2,[2038,3459]],['gangnam',1334,[1313,1335]]
]){
 test(id+' 옛 르메르디앙 서울의 경계 조각과 지형, 원본 레이어 및 인접 숙박시설 보존',()=>{
  const {buildings,anchors,terrain}=JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
  const original=JSON.parse(readFileSync('public/tiles/'+id+'.json')).buildings
  const skip=replacements(id,buildings)
  const solo=id==='gangnam',models=solo?gangnamLandmarks:sites
  for(const i of [row,...neighbors]){
   assert.deepEqual(buildings[i],original[i])
   const novotel=(id==='x6z3'&&i===2038)||(solo&&i===1335)
   assert.equal(skip.has(buildings[i]),i===row||novotel,'row '+i)
   if(novotel)assert.deepEqual(models.filter(s=>s.rows[id]?.includes(i)).map(s=>s.id),['biz-34027130'])
  }
  assert.deepEqual(buildings[row].slice(1,5),[0,'',null,''])
  const owners=models.filter(s=>s.rows[id]?.includes(row))
  assert.deepEqual(owners.map(s=>s.id),['meridien-seoul'])
  const s=grounded(owners[0],anchors)
  assert.deepEqual(s.rows,solo?{gangnam:[1334]}:{x5z3:[374],x6z3:[2]})
  assert.equal(buildingLayer(buildings[row]),s.layer)
  assert.deepEqual([s.layer,s.floors,s.height,s.source],['other',0,solo?11.695:11.195,'estimate'])
  assert.match(sitePlace(s).alias,/리츠칼튼 서울/)
  assert.match(s.name,/부지 공사장/)
  const yard=[...s.columns,[73,25],[-73,25]]
  assert(s.outline.every(p=>inside(p,yard)))
  const tile=solo?{x:0,z:0}:regions.find(t=>t.id===id)
  if(!solo){
   const walk=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'-walk.bin')))
   assert.deepEqual(walk[row],s.walk[id])
   assert.equal(walk.length,original.length)
   for(const i of neighbors)assert.deepEqual(walk[i],original[i][0])
   assert(original[row][0].every(([x,z])=>inside([x,z],walk[row])||Math.abs(x)===1000))
   const group=clipToTile(makeLandmark(s,3),tile)
   for(const mesh of group.children){
    const visible=x=>mesh.material.clippingPlanes.every(p=>p.distanceToPoint(new Vector3(x,60,5580))>=0)
    assert(mesh.material.clipShadows)
    assert.equal(visible(10999),id==='x5z3')
    assert.equal(visible(11001),id==='x6z3')
   }
  }
  const a=s.angle*Math.PI/180
  let samples=0
  for(let i=1;i<s.columns.length;i++){
   const [l,n]=s.columns[i-1],[r,t]=s.columns[i]
   for(let j=0;j<=40;j++)for(let k=0;k<=64;k++){
    const f=j/40,x=l+(r-l)*f,z=(n+(t-n)*f)*(1-k/64)+25*k/64
    const u=s.x-tile.x+x*Math.cos(a)-z*Math.sin(a),v=s.z-tile.z+x*Math.sin(a)+z*Math.cos(a)
    if(Math.abs(u)>1000||Math.abs(v)>1000)continue
    const y=elevation(terrain,u,v),floor=s.ground+s.grade[i-1]*(1-f)+s.grade[i]*f+z*.022
    assert(s.ground-s.depth<y&&y<floor)
    samples++
   }
  }
  assert(samples>1000)
  for(const level of [1,1.5,2,3]){
   const group=makeLandmark(s,level),bounds=new Box3().setFromObject(group)
   assert(Math.abs(bounds.max.y-s.ground-s.height)<.001)
   assert(Math.abs(bounds.min.y-s.ground+s.depth)<.001)
   assert(group.children.every(m=>m.castShadow&&m.receiveShadow))
   if(level>1){
    lightLandmark(group,1)
    assert(group.userData.lamp.emissiveIntensity>0)
    lightLandmark(group,0)
    assert.equal(group.userData.lamp.emissiveIntensity,0)
   }
  }
 })
}

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {BoxGeometry,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {buildingHit,promptText,rowTarget,tileTarget} from '../src/building-prompt.js'
import {prepareApartments} from '../src/apartment-models.js'
import {prepareCampusBuildings} from '../src/campuses.js'
import {filterBuildings} from '../src/model-layers.js'

const q={x:6000,z:-2000,id:'x3z-1'}
const rows=JSON.parse(readFileSync('public/tiles/x3z-1.json')).buildings
test('상세 묶음에서 원본 건물의 행 번호를 보존한다',()=>{
 const prepared=JSON.parse(readFileSync('dist/tiles/'+q.id+'.json'))
 prepareCampusBuildings(q,prepared)
 assert.deepEqual(prepared.buildings.filter((_,i)=>prepared.apartments[i]),rows.filter((_,i)=>prepared.apartments[i]))
 prepareApartments(prepared,true)
 let count=0,enhanced=0
 for(let i=0;i<16;i++){
  const d=JSON.parse(gunzipSync(readFileSync('dist/metro-data/x3z-1-'+i+'.bin')))
  for(const [n,b] of d.buildings.entries()){
   const index=d.buildingRows[n]
   assert.equal(JSON.stringify(b[0]),JSON.stringify(prepared.apartments[index]?.outline??rows[index][0]))
   assert.equal(JSON.stringify(b),JSON.stringify(prepared.buildings[index]))
   if(b[7])assert.equal(b[7].id,prepared.apartments[index].id)
   else if(b[6])enhanced++
   else assert.equal(JSON.stringify(b),JSON.stringify(rows[index]))
   count++
  }
 }
 assert(count>100&&enhanced>0)
})
test('개선 요청, 자유 지시와 빈 지시를 구분하며 정확한 구역과 시점을 넣는다',()=>{
 const target={...rowTarget(q,55,rows[55]),pose:'#v=6752,80,-1737,0.12,1.25,220',lod:3}
 const text=promptText(target,true,'상층부를 정리해 주세요.')
 for(const s of ['public/tiles/x3z-1.json','buildings[55]','86.8 m',target.pose,'커스텀 폴리곤','상층부'])assert(text.includes(s))
 assert.equal(promptText(target,false,'  '),'')
 assert(!promptText(target,false,'식재 확인').includes('폴리곤'))
 assert(promptText({...target,id:'park-king',refs:[]},true,'').includes('기존 전용 모형'))
 assert(promptText({...target,tile:'c',refs:[['c',[0]]]},true,'').includes('public/map.json'))
})
test('레이어를 끄면 뒤쪽 건물의 원래 번호를 찾고 언덕 뒤의 건물은 선택하지 않는다',()=>{
 const mesh=new Mesh(new BoxGeometry(),new MeshBasicMaterial())
 const filter=filterBuildings(mesh.geometry,0,[0,12],['homes','other'])
 filter.apply({homes:false,other:true})
 const unit={building:mesh,region:q,rowFor:h=>[9,55][filter.pick(h.faceIndex)]}
 const ray=new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1))
 assert.equal(buildingHit(ray,[unit],[]).i,55)
 const floor=mesh.clone()
 floor.position.z=2;floor.updateMatrixWorld()
 assert.equal(buildingHit(ray,[{...unit,floor}],[]),undefined)
})

test('대학교 전용 모형 지시문은 대표동 ID를 찾고 원본이 없는 ECC에는 가짜 행을 만들지 않는다',()=>{
 const tile=id=>JSON.parse(readFileSync('dist/tiles/'+id+'.json'))
 const ewha=tile('x2z0')
 const ecc=tileTarget({id:'x2z0',x:4000,z:0},ewha.buildings.length,ewha)
 assert.equal(ecc.id,'ewha-ecc')
 assert.deepEqual(ecc.refs,[])
 const hongik=tile('e')
 const prepared=structuredClone(hongik)
 const q={id:'e',x:2000,z:0}
 prepareCampusBuildings(q,prepared)
 const i=prepared.buildings.findIndex(b=>b[6]?.id==='hongik-hongmun')
 const gate=tileTarget(q,i,hongik)
 assert.equal(gate.id,'hongik-hongmun')
 assert.deepEqual(gate.refs,[['e',[i]]])
 assert.match(gate.info,/campus-sites/)
})

test('한서교회 원본 행을 선택해도 A동 전용 모형을 안내하고 옆 건물은 구분한다',()=>{
 const load=()=>JSON.parse(readFileSync('dist/map.json'))
 const tile={id:'c',x:0,z:0}
 const a=tileTarget(tile,4454,load())
 assert.equal(a.id,'local-33875703')
 assert.deepEqual(a.refs,[['c',[4454]]])
 const text=promptText({...a,pose:'#v=-89,15,141,-1.15,.64,598',lod:2},true,'')
 assert.match(text,/한서교회 A동/)
 assert.match(text,/22\.4 m 추정/)
 assert.match(text,/기존 전용 모형을 개선/)
 assert.doesNotMatch(text,/커스텀 폴리곤으로 교체/)
 assert.notEqual(tileTarget(tile,1398,load()).id,a.id)
})

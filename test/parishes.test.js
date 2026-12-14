import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {parishSites} from '../src/parish-sites.js'
import planting from '../scripts/parish-planting.json' with {type:'json'}
import {buildingLayer} from '../src/model-layers.js'
import {inside} from '../src/geography.js'

const chunk=key=>JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+key+'.bin')))
const data=id=>JSON.parse(readFileSync(id==='c'?'dist/map.json':'dist/tiles/'+id+'.json'))

test('성당과 양화진 기념관은 원본 행의 레이어를 따르고 높이 출처를 구분한다',()=>{
 assert.equal(new Set(parishSites.map(s=>s.id)).size,229)
 const ids=new Set(parishSites.flatMap(s=>Object.keys(s.rows)))
 for(const id of ids){
  const {buildings}=data(id)
  for(const site of parishSites)for(const i of site.rows[id]||[]){
   const row=buildings[i]
   assert.equal(buildingLayer(row),site.layer,site.name)
   assert(['map','register','estimate','reference'].includes(site.source))
   if(site.source==='map')assert.equal(site.height,row[3],site.name)
  }
 }
 for(const [id,index,profile,height,source] of [
  ['s',1443,'jeol',20,'reference'],['c',954,'seongsan',14.7,'register'],
  ['c',2111,'mission',10,'estimate'],['c',3906,'visitor',20.1,'register']
 ]){
  const a=parishSites.filter(s=>s.rows[id]?.includes(index))
  assert.deepEqual(a.map(s=>[s.profile,s.height,s.source]),[[profile,height,source]])
 }
})

test('양화진 경계 양쪽과 성산동의 중간·상세 지면이 일치하고 수목은 한 번만 배치된다',()=>{
 for(const id of ['c','s']){
  const {trees,cover,clear}=planting[id],d=data(id)
  assert.deepEqual(d.parishCover,cover)
  const middle=[0,1,2,3].flatMap(n=>chunk(id+'-m'+n))
  const streamed=[]
  for(const {i,parishCover} of middle){
   const cell=chunk(id+'-'+i)
   assert.deepEqual(cell.parishCover,parishCover)
   streamed.push(...cell.trees)
  }
  for(const p of trees){
   const same=q=>q[0]===p[0]&&q[1]===p[1]
   assert.equal(streamed.filter(same).length,1)
   assert.equal(d.trees.filter(same).length,1)
   assert(!clear.some(([ring,...holes])=>inside(p,ring)&&!holes.some(h=>inside(p,h))))
   assert(!d.buildings.some(([ring])=>inside(p,ring)))
  }
  for(const patch of cover){
   assert.match(patch[0],/^#[0-9a-f]{6}$/)
   assert(middle.some(cell=>cell.parishCover?.some(r=>JSON.stringify(r)===JSON.stringify(patch))))
  }
 }
})

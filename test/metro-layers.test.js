import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {rowCode,siteCode,themeColor,heights,estimates,unknown,uses} from '../src/building-themes.js'
import {groupPoints} from '../src/metro-layers.js'
import {sites} from '../src/landmark-sites.js'
import {regions} from '../src/regions.js'
import {filterBuildings} from '../src/model-layers.js'
import {tintRows} from '../src/metro-tint.js'
import * as T from 'three'

test('height bands separate ledger, estimates, external values and missing data',()=>{
 const color=row=>themeColor('height',rowCode(row))
 assert.equal(color([[],0]),unknown)
 assert.equal(color([[],5,null,null,null,null,{assumed:5}]),unknown)
 for(const [i,h] of [14.9,15,30,60,100].entries()){
  assert.equal(color([[],1,null,h]),heights[i])
  assert.equal(color([[],1,null,h,null,null,null,{source:'osm'}]),estimates[i])
 }
 assert.equal(color([[],4]),estimates[0])
})
test('theme index covers all tiles and keeps Samjung as one lodging model in other',()=>{
 const {rows:data,overview}=JSON.parse(gunzipSync(fs.readFileSync('dist/metro-data/themes.bin')))
 for(const k of ['homes','business','other']){
  assert.ok(Object.keys(overview[k]).length)
  for(const points of Object.values(overview[k])){
   assert.equal(points.length%2,0)
   assert.ok(points.every(Number.isFinite))
  }
 }
 assert.deepEqual(Object.keys(data).sort(),regions.map(q=>q.id).sort())
 for(const id in data)assert.match(data[id],/^[ -w]*$/)
 const hotel=sites.filter(s=>s.id==='samjung-hotel')
 assert.equal(hotel.length,1)
 const [site]=hotel
 assert.equal(site.layer,'other')
 assert.deepEqual(site.rows.x6z3,[2828])
 const code=siteCode(site,(id,i)=>data[id].charCodeAt(i)-32)
 assert.equal(themeColor('use',code),uses[3][1])
 assert.equal(themeColor('height',code),heights[2])
})
test('theme uses original rows after filtering without affecting geometry or picking',()=>{
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(18),3))
 g.setIndex([0,1,2,3,4,5])
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial())
 const filter=filterBuildings(g,0,[1,2],['homes','other'])
 filter.apply({other:true})
 const original=mesh.material
 tintRows(mesh,filter,[9,6],'q',{color:(_,id)=>id===9?'#ff0000':'#00ff00'})
 assert.equal(g.attributes.rowTint.getX(0),1)
 assert.equal(g.attributes.rowTint.getY(3),1)
 tintRows(mesh,filter,[9,6],'q',undefined)
 assert.equal(mesh.material,original)
 assert.equal(filter.pick(0),1)
 assert.equal(g.drawRange.count,3)
 filter.apply({homes:true,other:true})
 assert.deepEqual([...g.index.array],[0,1,2,3,4,5])
})
test('facility grouping counts visible records and separates them up close',()=>{
 const points=[[5,10],[18,22],[230,50],[301,10]]
 const group=wide=>groupPoints(points,p=>p,300,200,wide).map(g=>g.count)
 assert.deepEqual(group(true),[2,1])
 assert.deepEqual(group(false),[1,1,1])
})

import {assignment} from './borough-buildings.js'
import {sites} from '../src/landmark-sites.js'
import {rowCode,siteCode} from '../src/building-themes.js'
import roadIds from './road-ids.json' with {type:'json'}
import {prepareIlgamOverview} from '../src/ilgam.js'
import {overviewWater} from './metro-water.js'
import {riverField} from './han-field.js'
import {mangwonAreas} from '../src/geography.js'
import {gzipSync} from 'node:zlib'
import {bake} from './metro-chunks.js'
import fs from 'node:fs'
import {regions} from '../src/regions.js'
import {left,north,width,depth} from '../src/metro-grid.js'
fs.mkdirSync('dist/metro-data',{recursive:true})
const themes={},overview={homes:{},business:{},other:{}}
function sample(layer,code,x,z){
 const points=overview[layer][code]??=[]
 points.push(Math.round(x),Math.round(z))
}
const owners=assignment()
const residences=[]
const index=[],han=riverField(),water=overviewWater()
const stride=width/125+1
const heights=new Uint16Array(stride*(depth/125+1))
for(const q of regions){
 const d=JSON.parse(fs.readFileSync('dist/'+(q.id==='c'?'map':'tiles/'+q.id)+'.json'))
 // Debug only. Capture the rendered paths before campus and landmark preparation.
 const roads=d.roads.map((r,i)=>[...r,roadIds[q.id][i],d.roadInfo[i],d.roadLevels[i]])
 fs.writeFileSync('dist/metro-data/'+q.id+'-roads.bin',gzipSync(JSON.stringify({roads,tunnels:d.tunnels,passages:d.passages}),{level:3}))
 for(const a of Object.values(d.apartments||{}))if(!a.fragment)
  residences.push([a.label,q.x+a.x,q.z+a.z,a.y,a.h,a.f,a.id,q.name,a.source])
 const areas=q.id==='c'?mangwonAreas(d):d.areas
 han.add(q,areas)
 water.add(q,areas)
 // Reuse the actual LOD 1 representatives instead of estimating density.
 index.push({...bake(q,d,blocks=>{
  for(const [x,z,,layer,,id] of blocks)sample(layer,rowCode(d.buildings[id]),q.x+x,q.z+z)
 }),anchors:d.anchors})
 owners.collect(q,d)
 themes[q.id]=d.buildings.map(row=>String.fromCharCode(32+rowCode(row))).join('')
 if(q.id==='x8z1')prepareIlgamOverview(d)
 for(let j=0;j<=16;j++)for(let i=0;i<=16;i++){
  const col=(q.x-1000-left)/125+i,row=(q.z-1000-north)/125+j
  heights[row*stride+col]=Math.round(d.terrain[j*8][i*8]*10)
 }
}
for(const s of sites)if(!s.structure&&Object.keys(s.rows).length)
 sample(s.layer,siteCode(s,(tile,id)=>themes[tile]?.charCodeAt(id)-32||0),s.x,s.z)
fs.writeFileSync('dist/metro-data/boroughs.bin',gzipSync(JSON.stringify(owners.finish())))
fs.writeFileSync('dist/metro-data/themes.bin',gzipSync(JSON.stringify({rows:themes,overview})))
fs.writeFileSync('dist/metro-height.bin',heights)
fs.writeFileSync('dist/metro-data/residences.json',JSON.stringify(residences))
fs.writeFileSync('dist/metro-data/index.json',JSON.stringify(index))
fs.writeFileSync('dist/han.bin',gzipSync(han.finish()))
fs.writeFileSync('dist/metro-water.bin',gzipSync(water.finish()))

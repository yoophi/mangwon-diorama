// Run from the seoul-tour checkout, including when this skill is installed elsewhere.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const refs=process.argv.slice(2)
if(!refs.length)throw Error('Usage: node inspect-rows.mjs se:654 x1z2:1416')
const local=name=>import(pathToFileURL(resolve('src',name)))
const {regions,gangnam}=await local('regions.js')
const {sites,gangnamLandmarks}=await local('landmark-sites.js')
const {site63}=await local('tower.js')
const {inside}=await local('geography.js')
const {buildingLayer}=await local('model-layers.js')
const tiles=new Map()
for(const ref of refs){
 const [,tile,n]=/^([a-z0-9-]+):(\d+)$/.exec(ref)||[]
 const region=[...regions,gangnam].find(r=>r.id===tile)
 if(!region)throw Error('Unknown tile in '+ref)
 if(!tiles.has(tile)){
  const path=tile==='c'?'public/map.json':'public/tiles/'+tile+'.json'
  tiles.set(tile,JSON.parse(readFileSync(path)).buildings)
 }
 const b=tiles.get(tile)[Number(n)]
 if(!b)throw Error('Missing row '+ref)
 const owners=(tile==='gangnam'?gangnamLandmarks:sites)
  .filter(s=>s.rows[tile]?.includes(Number(n)))
  .map(s=>({id:s.id,name:s.name,layer:s.layer,rows:s.rows,height:s.height}))
 if(tile==='x2z2'&&b[1]===60&&inside(site63.slice(2,4),b[0]))owners.push({id:'63',name:site63[1]})
 if(b[5]==='서울월드컵경기장')owners.push({id:'stadium',name:b[5]})
 const xs=b[0].map(([x])=>region.x+x),zs=b[0].map(([,z])=>region.z+z)
 const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]
 console.log(JSON.stringify({ref,name:b[5],floors:b[1],height:b[3],use:b[4],layer:buildingLayer(b),bounds,owners}))
 if(owners.length>1)process.exitCode=1
}

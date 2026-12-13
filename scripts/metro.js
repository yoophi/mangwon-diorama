import {bake} from './metro-chunks.js'
import fs from 'node:fs'
import {regions} from '../src/regions.js'
import {left,north,width,depth} from '../src/metro-grid.js'
fs.mkdirSync('dist/metro-data',{recursive:true})
const index=[]
const stride=width/125+1
const heights=new Uint16Array(stride*(depth/125+1))
for(const q of regions){
 const d=JSON.parse(fs.readFileSync('public/'+(q.id==='c'?'map':'tiles/'+q.id)+'.json'))
 if(['c','e'].includes(q.id))index.push(bake(q,d))
 for(let j=0;j<=16;j++)for(let i=0;i<=16;i++){
  const col=(q.x-1000-left)/125+i,row=(q.z-1000-north)/125+j
  heights[row*stride+col]=Math.round(d.terrain[j*8][i*8]*10)
 }
}
fs.writeFileSync('dist/metro-height.bin',heights)
fs.writeFileSync('dist/metro-data/index.json',JSON.stringify(index))

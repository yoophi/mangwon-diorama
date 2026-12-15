import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {regions,gangnam} from '../src/regions.js'
const hashes={}
for(const {id} of [...regions,gangnam]){
 const {roads}=JSON.parse(readFileSync('public/'+(id==='c'?'map':'tiles/'+id)+'.json'))
 hashes[id]=createHash('sha256').update(JSON.stringify(roads)).digest('hex')
}
writeFileSync('scripts/road-hashes.json',JSON.stringify(hashes)+'\n')

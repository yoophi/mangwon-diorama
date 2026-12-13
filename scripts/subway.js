// node scripts/subway.js <path to TAIMS 지하철역_GEOM CSV> > src/subway-data.js
import {readFileSync} from 'node:fs'
import {lines} from '../src/subway-lines.js'
import {left,right,north,south} from '../src/metro-grid.js'
import {localPosition} from '../src/geography.js'
const ids=new Set(lines.flatMap(l=>l.paths.flat()))
const rows=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).slice(1)
const renamed={2730:'자양',1268:'한국항공대',432:'이수',9005:'서울역'}
const stations=new Map()
for(const row of rows){
 const fields=row.split(',')
 if(fields.length!==5)throw Error('Unexpected CSV format')
 const [id,raw,,lng,lat]=fields
 if(!ids.has(+id))continue
 const name=renamed[+id]||raw.split('(')[0]
 // The two 신촌 stations are separate, even though their names match.
 const key=+id===1252?'신촌(경의중앙선)':name
 const [x,z]=localPosition(+lat,+lng)
 if(!(x>=left&&x<=right&&z>=north&&z<=south))throw Error(name+' outside map')
 if(!stations.has(key))stations.set(key,[])
 const group=stations.get(key)
 if(group.some(p=>Math.hypot(x-p.x,z-p.z)>550))throw Error(name+' ambiguous transfer')
 group.push({id:+id,x,z,name})
 ids.delete(+id)
}
if(ids.size)throw Error('Missing IDs '+[...ids])
const data=[...stations.values()].map(group=>{
 const mean=k=>Math.round(group.reduce((sum,p)=>sum+p[k],0)/group.length)
 return [group.map(p=>p.id).sort((a,b)=>a-b),group[0].name,mean('x'),mean('z')]
}).sort((a,b)=>a[0][0]-b[0][0])
console.log('// 서울시 TAIMS 지하철역 좌표정보 (BY) · scripts/subway.js · docs/SUBWAY.md')
console.log('export const stationData=[\n '+data.map(row=>JSON.stringify(row)).join(',\n ')+'\n]')

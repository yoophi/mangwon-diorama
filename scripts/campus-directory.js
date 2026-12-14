// node scripts/campus-directory.js path/to/campuses.json path/to/sig.geojson
// Extract only what search needs from the university modelling dataset.
import {readFileSync,writeFileSync} from 'node:fs'
import {coordinates,inside} from '../src/geography.js'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const districts=read(process.argv[3]).features.filter(f=>f.properties.CTPRVN_CD==='11')
const directory=read(process.argv[2]).map(({osm,name,alias,center,polygons})=>{
 const position=coordinates(...center).reverse()
 const matches=districts.filter(({geometry:g})=>{
  const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates
  return polygons.some(([outer,...holes])=>inside(position,outer)&&!holes.some(p=>inside(position,p)))
 })
 if(matches.length!==1)throw Error('Check campus district: '+name)
 const points=polygons.flat(2)
 const extent=center.map((v,i)=>Math.ceil(2*Math.max(...points.map(p=>Math.abs(p[i]-v)))))
 return {name,alias,gu:matches[0].properties.SIG_KOR_NM,center,extent,osm}
})
writeFileSync('src/campus-directory.json','[\n'+directory.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n')

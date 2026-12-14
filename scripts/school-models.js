import sites from './school-sites.json' with {type:'json'}
import schools from '../src/school-directory.json' with {type:'json'}
import {campusPlacement} from '../src/campus-sites.js'
import {inside} from '../src/geography.js'

// Bake into the tile once. The city, atlas, picker and walk mesh all see
// the same indexed footprint, including any higher fidelity replacement.
export function applySchools(q,d){
 const site=sites[q.id]
 if(!site)return
 for(const {i,schools:ids,outline,top,osm,floors,source} of site.rows){
  const row=source?[outline,0,'',null,'교육연구시설']:d.buildings[i]
  if(source)d.buildings.push(row)
  if(!row||row[6]||d.apartments?.[i])throw Error('School overlap '+q.id+':'+i)
  if(outline)row[0]=outline
  if(floors)row[1]=floors
  const grades=new Set(ids.map(i=>schools[i][2]))
  const school=grades.size===1?[...grades][0]:3
  row[5]=ids.map(i=>schools[i][1]).join(' · ')
  const meta=row[6]={school,top,facade:[3,8,1,3][school],osm,added:source,osmFloors:floors}
  if(outline)meta.outline=source||osm
  if(!row[1]&&!row[3]){
   const area=Math.abs(row[0].reduce((sum,[x,z],i,p)=>{
    const [u,v]=p[(i+1)%p.length]
    return sum+x*v-z*u
   },0))/2
   if(area>=800){
    meta.assumed=4
    meta.height=meta.assumed*3.18+.5
   }
  }
  campusPlacement(row,d.terrain)
 }
}

// Keep the park processing pass last so its surveyed groves are preserved.
export function applySchoolGround(q,d){
 const site=sites[q.id]
 if(!site)return
 d.schoolFields=site.fields.map(f=>f.slice(0,3))
 // Keep mapped street trees separate. Remove synthetic points on open yards.
 const clear=[...site.fields.map(f=>f[0]),...site.rows.filter(r=>r.outline).map(r=>r.outline)]
 if(clear.length)d.trees=d.trees.filter(p=>!clear.some(ring=>inside(p,ring)))
 d.trees.push(...site.trees)
}

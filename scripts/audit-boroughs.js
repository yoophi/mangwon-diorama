import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {regions} from '../src/regions.js'
import {boroughs,boroughAt} from '../src/boroughs.js'
import {touches} from '../src/borough-filter.js'
import {prepareApartments} from '../src/apartment-models.js'
import {prepareCampuses} from '../src/campuses.js'
import assert from 'node:assert/strict'
// Recheck the baked per-row index using tile bounding boxes in place of the
// build's 125 m edge bins. Also check the final campus and apartment outlines.
const rows=JSON.parse(gunzipSync(readFileSync('dist/metro-data/boroughs.bin')))
const edges=boroughs.flatMap(q=>q.rings.flatMap(r=>r.map((a,i)=>[a,r[(i+1)%r.length]])))
let n=0,crossed=0,inside=0,errors=0,missing=0
const counts={}
for(const q of regions){
 const d=JSON.parse(readFileSync('dist/'+(q.id==='c'?'map':'tiles/'+q.id)+'.json'))
 prepareCampuses(q,d);prepareApartments(d,true)
 const hits=(a,b,l,t,r,s)=>Math.max(a[0],b[0])>=l&&Math.min(a[0],b[0])<=r&&Math.max(a[1],b[1])>=t&&Math.min(a[1],b[1])<=s
 assert.equal(rows[q.id].length,d.buildings.length,q.id)
 const local=edges.filter(([a,b])=>hits(a,b,q.x-2000,q.z-2000,q.x+2000,q.z+2000))
 for(const [i,row] of d.buildings.entries()){
  const p=(d.joins?.[i]?.outline??row[0]).map(([x,z])=>[x+q.x,z+q.z])
  const x=p.map(a=>a[0]),z=p.map(a=>a[1])
  const l=Math.min(...x),r=Math.max(...x),t=Math.min(...z),s=Math.max(...z)
  const candidates=l<q.x-2000||r>q.x+2000||t<q.z-2000||s>q.z+2000?edges:local
  const cut=candidates.some(([a,b])=>hits(a,b,l,t,r,s)&&touches(p,a,b))
  const no=rows[q.id].charCodeAt(i)-65
  if(!Number.isInteger(no)){missing++;continue}
  if(cut)crossed++
  if(no){
   inside++
   counts[no]=(counts[no]||0)+1
   if(cut||boroughAt(...p[0])?.number!==no)errors++
  }
  n++
 }
}
console.log({rows:n,crossed,inside,errors,missing,areas:Object.keys(counts).length})
assert.equal(Object.keys(counts).length,25)
assert.equal(errors,0)
assert.equal(missing,0)

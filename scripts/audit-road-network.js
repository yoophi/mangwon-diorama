// Check every baked detail cell, including neighbouring copies of shared roads.
// Run after build, before publishing a refreshed network.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {preparePalaces} from '../src/palace-grounds.js'
import {prepareDistricts} from '../src/district-sites.js'
import {prepareTourSites} from '../src/tour-sites.js'
import {regions,gangnam} from '../src/regions.js'
import {deckAt,origin} from '../src/elevated.js'
import ids from './road-ids.json' with {type:'json'}
import checked from './road-lane-checks.json' with {type:'json'}
import changes from './road-changes.json' with {type:'json'}
import {vehiclePose} from '../src/road-travel.js'
import {path} from '../src/path.js'
import structures from './road-structures.json' with {type:'json'}
import {refreshRoads} from './road-overlay.js'
const load=file=>JSON.parse(readFileSync(file))
const totals={tunnels:0,passages:0,through:0,upper:0,lower:0,tiles:0,cells:0,rows:0,indexed:0,geometry:0,names:0,lanes:0,traffic:0,crossings:0,signals:0,rails:0}
const links=new Set()
for(const q of [...regions,gangnam]){
 const {id}=q,file=(id==='c'?'map':'tiles/'+id)+'.json'
 const src=load('public/'+file),d=load('dist/'+file)
 const [x,z]=origin(q)
 assert.equal(ids[id].length,src.roads.length)
 for(const [,i] of checked.filter(([tile])=>tile===id))assert.ok(d.roadInfo[i]?.[0])
 const hits=new Map()
 for(const [p] of src.roads)for(const pt of p)hits.set(String(pt),(hits.get(String(pt))||0)+1)
 for(const i of Object.keys(changes[id]||{})){
  const [p,,name]=src.roads[i],[path,,label]=d.roads[i]
  assert.ok(ids[id][i])
  assert.deepEqual([p[0],p.at(-1)],[path[0],path.at(-1)])
  for(const pt of p)if(hits.get(String(pt))>1)assert.ok(path.some(v=>String(v)===String(pt)))
  if(JSON.stringify(p)!==JSON.stringify(path))totals.geometry++
  if(name!==label)totals.names++
 }
 refreshRoads(q,src)
 assert.ok(JSON.stringify(d.roads)===JSON.stringify(src.roads),id+" changed road order or values")
 assert.deepEqual(d.roadInfo,src.roadInfo)
 for(const key of ['poles','rails','crossings'])assert.deepEqual(d[key],src[key])
 for(const [i,[n,f,a,b]] of Object.entries(d.roadInfo)){
  const [,w,,one]=d.roads[i]
  assert.ok(ids[id][i]||d.roadInfo[i][4]==='divided')
  if(n){
   assert.ok(f>=1&&f<=n&&!!one===(n===f)&&w/n>=2.3&&w/n<=5.5)
   totals.lanes++
  }
  if(a||b)totals.traffic++
  if(one)assert.ok(!b)
  for(const link of [a,b])if(link){
   assert.match(link,/^\d{10}$/)
   links.add(link)
  }
 }
 for(const [u,v,c,s] of [...d.crossings,...d.rails])assert.ok(!deckAt(x+u,z+v,c,s))
 totals.tiles++;totals.rows+=d.roads.length
 totals.indexed+=ids[id].filter(Boolean).length
 totals.crossings+=d.crossings.filter(row=>row[6]).length
 totals.signals+=d.poles.length
 totals.rails+=d.rails.length
 for(const field of ['roadLevels','tunnels','passages','joined','through'])assert.deepEqual(d[field],JSON.parse(JSON.stringify(src[field])))
 assert.equal(new Set(d.joined).size,d.through.length*2,id+' duplicate approach')
 for(const layer of Object.values(d.roadLevels)){
  assert.ok(Number.isInteger(layer)&&layer>=0)
  totals[layer?'upper':'lower']++
 }
 const surfaceWays=new Set(ids[id])
 for(const [, , , , ,way] of [...d.tunnels,...d.passages])assert.ok(!surfaceWays.has(way),id+' duplicate tunnel')
 for(const [index,[a,b,k]] of structures[id][3].entries()){
  const [line,,,,,,,,level,portals]=d.through[index]
  assert.equal(level,0)
  const tunnel=d.tunnels[k][0]
  assert.deepEqual(d.roads[a][0].at(-1),tunnel[0])
  assert.deepEqual(d.roads[b][0][0],tunnel.at(-1))
  const car={line:path(line),fraction:.5,lane:0,portals}
  const [start,end]=portals
  assert.ok(start>0&&end>start&&end<car.line.length)
  assert.ok(vehiclePose(car,start-.01))
  assert.equal(vehiclePose(car,(start+end)/2),null)
  assert.ok(vehiclePose(car,end).every(Number.isFinite))
 }
 for(const key of ['tunnels','passages','through'])totals[key]+=d[key].length
 if(id==='gangnam')continue
 const debug=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'-roads.bin')))
 assert.deepEqual(debug.tunnels,d.tunnels)
 assert.deepEqual(debug.passages,d.passages)
 assert.equal(debug.roads.length,d.roads.length)
 for(const [i,level] of Object.entries(d.roadLevels))assert.equal(debug.roads[i][7],level)
 const packed=new Set()
 const metadata=(p,l,t)=>JSON.stringify([p,l,t])
 const levels=new Set(d.roads.map(([p],i)=>metadata(p,d.roadLevels[i],d.joined.includes(i)||null)))
 const stamp=(key,r)=>JSON.stringify([key,r[0],r[1],r[9]])
 const extra=new Set(['tunnels','passages','through'].flatMap(key=>d[key].map(r=>stamp(key,r))))
 const actual=new Set()
 // Both viewers apply these local grading passes after loading tile data.
 preparePalaces(q,d)
 prepareDistricts(q,d)
 prepareTourSites(q,d)
 const key=([p,w,n,o,k],info)=>JSON.stringify([p,w,n,o,k,info])
 const expected=new Set(d.roads.map((r,i)=>key(r,d.roadInfo[i])))
 const seen=new Set()
 let poles=0,rails=0
 for(let j=0;j<16;j++){
  const part=JSON.parse(gunzipSync(readFileSync('dist/metro-data/'+id+'-'+j+'.bin')))
  const a=j%4*32,b=Math.floor(j/4)*32
  assert.deepEqual(part.terrain,d.terrain.slice(b,b+33).map(r=>r.slice(a,a+33)))
  for(const r of part.roads){
   const k=key(r,r[7])
   if(r[7])assert.ok(expected.has(k),id+' lane or traffic assignment')
   if(r[8]!=null||r[9]){
    const tag=metadata(r[0],r[8],r[9])
    assert.ok(levels.has(tag),id+' incorrect level or trip')
    packed.add(tag)
   }
   seen.add(k)
  }
  for(const key of ['tunnels','passages','through'])for(const r of part[key]||[]){
   if(key==='through')assert.ok(part.rates[r[5]],id+' missing station')
   actual.add(stamp(key,r))
  }
  poles+=part.poles?.length||0
  rails+=part.rails?.length||0
  totals.cells++
 }
 for(const i of Object.keys(d.roadInfo))assert.ok(seen.has(key(d.roads[i],d.roadInfo[i])),id+' missing '+i)
 for(const i of [...Object.keys(d.roadLevels),...d.joined]){
  assert.ok(packed.has(metadata(debug.roads[i][0],d.roadLevels[i],d.joined.includes(+i)||null)),id+' lost road level '+i)
 }
 assert.deepEqual(actual,extra,id+' missing or added tunnel fragment')
 assert.equal(poles,d.poles.length)
 assert.equal(rails,d.rails.length)
}
console.log({...totals,links:links.size,checked:checked.length,filled:checked.filter(r=>r[2]==='missing').length})

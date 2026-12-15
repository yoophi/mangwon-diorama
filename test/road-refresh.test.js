import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {laneOffset,laneLines,attachLanes} from '../src/road-lanes.js'
import {tileMarkings} from '../src/tile-surfaces.js'
import {pole,zebraPaths,streetFurniture} from '../src/road-furniture.js'
import {refreshRoads} from '../scripts/road-overlay.js'
import {readTraffic,trafficSpeed,trafficDistance,trafficFeed} from '../src/traffic.js'
import {parseSpeed} from '../scripts/traffic-feed.js'
import {markingGeometry} from '../src/metro-markings.js'

test('road updates fail closed on row drift and preserve the four Banpo bridge directions',()=>{
 const d=JSON.parse(readFileSync('public/tiles/x4z2.json'))
 const ids=[498,499,536,537],before=ids.map(i=>d.roads[i].slice(3))
 refreshRoads({id:'x4z2',x:8000,z:4000},d)
 assert.deepEqual(ids.map(i=>d.roads[i][2]),ids.map(()=>'반포대교'))
 assert.deepEqual(ids.map(i=>d.roads[i].slice(3)),before)
 d.roads.reverse()
 assert.throws(()=>refreshRoads({id:'x4z2'},d),/Regenerate/)
})

test('lane stripes and vehicles share right-handed, asymmetric and one-way layouts',()=>{
 const d={roads:[[[[0,0],[90,0]],15,'',false,'primary']],roadInfo:{0:[5,3]}}
 attachLanes(d)
 const stripes=tileMarkings(d.roads).paths
 assert.ok(stripes.some(([,k,[[,z]]])=>k==='center'&&Math.abs(z+1.5)<1e-6))
 assert.equal(laneLines([4,4],12).filter(([k])=>k==='dash').length,3)
 assert.equal(laneLines([1,1],6).length,0)
 assert.ok(Math.abs(laneOffset([5,3],15,1)-3)<1e-6)
 assert.equal(laneOffset([5,3],15,-1),-3)
 assert.equal(laneOffset([0,0],8,-1,-2),-2)
})

test('crosswalks are cut at the cell seam, poles sit outside the carriageway',()=>{
 const crossings=[[500,250,0,1,12,1,3]]
 assert.equal(zebraPaths(crossings).length,11)
 const poles=crossings.map(pole)
 assert.ok(poles[0][0]<494)
 const batch=streetFurniture({poles},()=>10)
 assert.equal(batch.count,5)
 const terrain=Array.from({length:33},()=>Array(33).fill(12))
 for(const x of [0,500]){
  const [fixed]=markingGeometry({terrain,x,z:0,roads:[],crossings})
  const a=fixed.attributes.position
  assert.ok(a.count>0)
  for(let i=0;i<a.count;i++){
   assert.ok(a.getX(i)>=x&&a.getX(i)<=x+500)
   assert.ok(Math.abs(a.getY(i)-12.035)<.001)
  }
 }
})

test('TOPIS rejects a different link, errors, sample payloads, stale, future or invalid speeds',()=>{
 const id='1220003800',now=1000000
 const xml='<CODE>INFO-000</CODE><row><link_id>'+id+'</link_id><prcs_spd>18</prcs_spd></row>'
 assert.equal(parseSpeed(xml,id),18)
 assert.equal(parseSpeed(xml,'1220003801'),undefined)
 assert.equal(parseSpeed(xml.replace('INFO-000','INFO-200'),id),undefined)
 const data={fetchedAt:now,kmh:{[id]:18,invalid:20,'1220003801':-1,'1220003802':150}}
 assert.deepEqual([...readTraffic(data,now)],[[id,5]])
 assert.equal(readTraffic({...data,sample:true},now).size,0)
 for(const t of [0,now+600000])assert.equal(readTraffic(data,t).size,0)
})

test('traffic changes and switching to manual time preserve the shared vehicle phase',async t=>{
 const id='1220003800'
 const label={}
 t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({fetchedAt:Date.now(),kmh:{[id]:18}})}))
 const feed=trafficFeed(label,'https://example.org/traffic.json')
 t.after(()=>feed(false))
 feed(true)
 await new Promise(resolve=>setImmediate(resolve))
 assert.match(label.textContent,/TOPIS/)
 assert.equal(trafficSpeed(id,-10),-5)
 assert.equal(trafficDistance(id,-10,100),-1000)
 assert.equal(trafficDistance(id,-10,102),-1010)
 feed(false)
 assert.equal(trafficSpeed(id,-10),-10)
 assert.equal(trafficDistance(id,-10,102),-1010)
 assert.equal(trafficDistance(id,-10,103),-1020)
})

test('only reviewed directional supplements survive the structural check',()=>{
 const read=name=>JSON.parse(readFileSync('scripts/road-'+name+'.json'))
 const checked=read('lane-checks'),details=read('details'),ids=read('ids')
 const approved=read('lane-approvals')
 for(const [q,i,state] of checked)if(state==='missing'){
  const row=[q,i,ids[q][i],...details[q][0][i].slice(0,2)]
  assert.ok(approved.some(r=>r.every((v,j)=>v===row[j])))
 }
 for(const [q,i] of [['x7z3',453],['x8z1',26],['x9z3',359]]){
  const [n,f,link]=details[q][0][i]
  assert.deepEqual([n,f],[0,0])
  assert.ok(link)
 }
})

test('Hyeonchung-ro keeps junctions and separates opposing carriageways across tiles',()=>{
 const pairs={x2z2:[[104,627]],x3z2:[[71,440]],x3z3:[[1,13],[179,416],[89,416],[76,88],[202,87]]}
 for(const [id,rows] of Object.entries(pairs)){
  const raw=JSON.parse(readFileSync('public/tiles/'+id+'.json'))
  const d=refreshRoads({id,x:+id[1]*2000,z:+id[3]*2000},structuredClone(raw))
  const hits=new Map()
  for(const [p] of raw.roads)for(const v of p)hits.set(String(v),(hits.get(String(v))||0)+1)
  for(const [i,j] of rows)for(const [a,b] of [[i,j],[j,i]]){
   const [p,w]=d.roads[a],[line,width]=d.roads[b]
   assert.equal(d.roadInfo[a][0],d.roadInfo[a][1])
   for(const [k,pt] of p.entries()){
    const v=raw.roads[a][0][k]
    if(!k||k===p.length-1||hits.get(String(v))>1)assert.deepEqual(pt,v)
    const [x,z]=pt
    for(let m=1;m<line.length;m++){
     const [u,v]=line[m-1],dx=line[m][0]-u,dz=line[m][1]-v
     const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
     assert.ok(Math.hypot(x-u-dx*t,z-v-dz*t)>(w+width)/2,id+' '+a+' vs '+b)
    }
   }
  }
 }
})

test('Dongil-ro uses the directional tags and moves signal poles to the narrower kerb',()=>{
 const data=id=>JSON.parse(readFileSync('public/tiles/'+id+'.json'))
 const d=refreshRoads({id:'x7z1',x:14000,z:2000},data('x7z1'))
 assert.deepEqual([d.roadInfo[4][0],d.roadInfo[438][0]],[3,4])
 assert.deepEqual([d.roads[4][1],d.roads[438][1]],[9,12])
 const north=refreshRoads({id:'x7z-6',x:14000,z:-12000},data('x7z-6'))
 const signals=north.crossings.filter(r=>r[4]===9.8&&r[5])
 assert.ok(signals.length>0)
 for(const signal of signals)assert.ok(north.poles.some(p=>String(p)===String(pole(signal))))
})

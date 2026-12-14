import test from 'node:test'
import assert from 'node:assert/strict'
import {routes} from '../src/subway.js'
import {railPath,alongRail} from '../src/rail-path.js'
import {railPoints} from '../src/rail-points.js'

test('all line segments have a reversible alignment, including branches and loops',()=>{
 let count=0
 for(const line of routes)for(const path of line.paths)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],track=railPath(line,a,b)
  const direct=Math.hypot(a.x-b.x,a.z-b.z)
  assert.equal(track.points[0],a)
  assert.equal(track.points.at(-1),b)
  assert.deepEqual(track.points,railPath(line,b,a).points.reverse())
  assert(track.metres>=direct-.001&&track.metres<2.1*direct,line.badge+a.name+b.name)
  assert(track.distances.every((d,j)=>Number.isFinite(d)&&(!j||d>track.distances[j-1])))
  const {x,z}=alongRail(track,track.metres)
  assert.equal(x,b.x)
  assert.equal(z,b.z)
  for(let j=2;j<track.points.length;j++){
   const [p,q,r]=track.points.slice(j-2,j+1)
   assert((q.x-p.x)*(r.x-q.x)+(q.z-p.z)*(r.z-q.z)>0,'double back at '+a.name)
  }
  count++
 }
 assert.equal(count,467)
 assert.equal(Object.keys(railPoints).length,count)
})

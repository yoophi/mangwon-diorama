import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {courses,byCourse} from '../src/walk-courses.js'
import {pace} from '../src/walk-route.js'
import {regions} from '../src/regions.js'
import {left,right,north,south} from '../src/metro-grid.js'
import {inside,mangwonAreas} from '../src/geography.js'

test('추천 산책은 출처와 고유 링크가 있고 1배속 소요 시간은 실제 경로 길이를 따른다',()=>{
 assert.equal(courses.length,21)
 assert.equal(new Set(courses.map(c=>c.id)).size,courses.length)
 assert.equal(byCourse('market'),undefined)
 assert.equal(byCourse('unknown'),undefined)
 for(const c of courses){
  assert.match(c.id,/^[a-z-]+$/)
  assert.match(c.url,/^https:\/\/(gil|news)\.seoul\.go\.kr\//)
  assert.ok(c.source&&c.name&&c.area&&c.start&&c.end&&c.kind)
  assert.equal(byCourse(c.id),c)
  assert.ok(c.trail.length>=400&&c.trail.length<2000)
  assert.equal(c.minutes,Math.round(c.trail.length/pace/60))
  for(const [i,[x,z]] of c.points.entries()){
   assert.ok(x>=left&&x<right&&z>=north&&z<south,c.id)
   const p=c.trail.sample(c.trail.stops[i])
   assert.ok(Math.hypot(p.x-x,p.z-z)<.001&&Number.isFinite(p.heading))
   if(i)assert.ok(c.trail.stops[i]-c.trail.stops[i-1]>.2,c.id)
  }
 }
})

// Clip tests by region and then by footprint bounds. Check full segments,
// including short crossings where neither sample lies inside the polygon.
function crosses(a,b,c,d){
 const side=([x,y],[u,v],[r,s])=>(u-x)*(s-y)-(v-y)*(r-x)
 return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
}
test('추천 경로의 선분은 각 구역의 건물과 수면을 가로지르지 않는다',()=>{
 for(const q of regions){
  const paths=courses.map(c=>({id:c.id,p:c.points.map(([x,z])=>[x-q.x,z-q.z])}))
   .filter(({p})=>p.some(([x,z])=>Math.max(Math.abs(x),Math.abs(z))<=1100))
  if(!paths.length)continue
  const d=JSON.parse(readFileSync(q.id==='c'?'public/map.json':'public/tiles/'+q.id+'.json'))
  const water=(q.id==='c'?mangwonAreas(d):d.areas).filter(([,k])=>k==='water'||k==='swimming_pool')
  for(const [poly] of [...d.buildings,...water]){
   let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
   for(const [x,z] of poly){
    x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)
   }
   for(const {id,p} of paths)for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i]
    if(Math.min(a[0],b[0])>x1||Math.max(a[0],b[0])<x0||Math.min(a[1],b[1])>z1||Math.max(a[1],b[1])<z0)continue
    assert.ok(!inside(a,poly)&&!inside(b,poly)&&!poly.some((c,j)=>crosses(a,b,c,poly[(j+1)%poly.length])),id+' '+i)
   }
  }
 }
})

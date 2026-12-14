// Validate matched samples before publishing. Keep frame intervals, not
// just means, so a reviewer can recalculate percentiles for any subset.
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {courses} from '../../src/walk-courses.js'
const root=process.argv[2],dest='research/evidence/walks'
const read=name=>JSON.parse(readFileSync(root+'/'+name+'.json'))
const play=read('play'),rows=[]
for(const phase of ['before','after'])mkdirSync(dest+'/'+phase,{recursive:true})
for(const [i,c] of courses.entries()){
 const {id,name,area,url,trail}=c
 assert.equal(play[id].distance,trail.length)
 assert(!play[id].fail&&play[id].step<3.01&&play[id].normal>0)
 const row={id,name,area,url,play:play[id],points:[]}
 rows.push(row)
 for(const night of i<3?[false,true]:[false]){
  const file=id+(night?'-night':'')
  const a=read('before/'+file),b=read('after/'+file)
  for(const obj of [a,b]){
   assert.deepEqual([obj.id,obj.width,obj.height,obj.switches,obj.length,obj.time],[id,960,540,3,trail.length,night?'21:30':'14:30'])
   assert.equal(new Set(obj.points.map(p=>p.name)).size,obj.points.length)
   for(const pct of [0,25,50,75,100]){
    assert(Math.abs(obj.points.find(p=>p.name===String(pct)).d-trail.length*pct/100)<.01)
   }
  }
  assert.equal(a.points.length,b.points.length)
  a.points.forEach(({dt,calls,focused,...pose},idx)=>{
   const {dt:second,calls:next,focused:active,...other}=b.points[idx]
   assert.deepEqual(pose,other)
   assert(focused&&active,'unfocused '+file)
   assert(pose.pos.every(Number.isFinite)&&pose.angle.every(Number.isFinite))
   for(const samples of [dt,calls,second,next])assert(samples.length===12&&samples.every(x=>Number.isFinite(x)&&x>0))
   const image=file+'-'+pose.name+'.webp'
   for(const phase of ['before','after']){
    const path=phase+'/'+image
    assert.equal(readFileSync(root+'/'+path).toString('ascii',8,12),'WEBP')
    copyFileSync(root+'/'+path,dest+'/'+path)
   }
   row.points.push({...pose,image,night,before:{dt,calls},after:{dt:second,calls:next}})
  })
 }
}
const points=rows.flatMap(c=>c.points)
const mean=a=>a.reduce((n,x)=>x+n,0)/a.length
function report(points){
 const stats={}
 for(const part of ['before','after']){
  const a=points.flatMap(p=>p[part].dt).sort((a,b)=>a-b)
  const calls=points.flatMap(p=>p[part].calls)
  stats[part]=[a.length,mean(a),a[Math.ceil(a.length/2)-1],a[Math.ceil(.95*a.length)-1],mean(calls)].map(x=>+x.toFixed(2))
 }
 return stats
}
const normal=p=>!p.night&&/^\d+$/.test(p.name)
assert.equal(points.filter(normal).length,105)
assert.equal(points.length,156)
console.log('basic',report(points.filter(normal)),'day',report(points.filter(p=>!p.night)),'night',report(points.filter(p=>p.night)))
for(const c of rows){
 const stats=report(c.points.filter(normal))
 console.log(c.id,stats.before.slice(1).join(','),stats.after.slice(1).join(','))
}
writeFileSync(dest+'/samples.json',JSON.stringify(rows)+'\n')

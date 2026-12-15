// © OpenStreetMap contributors, Seoul Metro. See docs/CITY-MODELS.md.
import data from './exit-data.json' with {type:'json'}
import {stations} from './subway.js'
import {gangnamOrigin} from './city-sites.js'
import {modelKit} from './landmark-kit.js'

const stationById=new Map(stations.map(s=>[s.railId,s]))
const groups=new Map()
export const exitPlaces=[]
for(const [x,z,angle,ref,width,roof,id,line] of data){
 const station=stationById.get(id)
 const color=(station?.lines.find(l=>l.badge===line)||station?.lines[0])?.color||'#506671'
 const p={x,z,angle,ref,width,roof,color,exit:true}
 // The standard 10 m cover would penetrate the surveyed 34058478
 // footprint. Keep the measured width, direction and street threshold.
 if(id===218&&ref==='5')p.coverLength=8
 const key=Math.floor(x/500)+','+Math.floor(z/500)
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(p)
 if(station&&ref){
  p.name=station.name+' '+ref+'번 출구'
  p.alias=station.name+ref+'번출입구 '+station.name.replace(/역$/,'')+ref+'번출구'
  exitPlaces.push(p)
 }
}
export function entrances(q,d){
 const [x,z]=q.id==='gangnam'?gangnamOrigin:[q.x,q.z]
 const u=x+(d?d.x:-1000),v=z+(d?d.z:-1000),size=d?500:2000
 const list=[]
 for(let i=Math.floor(u/500);i<Math.ceil((u+size)/500);i++)
  for(let j=Math.floor(v/500);j<Math.ceil((v+size)/500);j++)
   for(const p of groups.get(i+','+j)||[])
    if(p.x>=u&&p.x<u+size&&p.z>=v&&p.z<v+size)list.push({...p,x:p.x-x,z:p.z-z})
 return list
}

const bars=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
function entrance({box,skin},p,y){
 const a=p.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 const at=(u,v,b)=>[p.x+c*u-s*v,y+b,p.z+s*u+c*v]
 const add=(u,v,b,w,h,d,col,lit=false)=>box(...at(u,v,b),w,h,d,col,lit,a)
 const steel=0x304050,stone=0xb6b9b2
 if(p.roof==='승강기'){
  add(0,0,2,2.8,4.8,2.5,0x629195,true)
  add(0,0,4.4,3,.28,2.7,steel)
  return
 }
 const w=p.width||3.2,coverLength=p.coverLength??10,len=coverLength-.4
 add(-len/2,0,-.53,len,1.36,w,0x394849)
 for(let i=0;i<10;i++)add(-.18-i*.34,0,.39-i*.024,.31,.09,w-.15,0x98a2a1)
 add(.36,0,.23,.5,.075,w,0xeabc45)
 const cover=p.roof&&p.roof!=='미설치'
 for(const sign of [-1,1]){
  const z=sign*(w/2+.09)
  add(-len/2,z,.12,len,1.66,.2,stone)
  add(-len/2,z,1.04,len,.11,.22,steel)
  if(cover)for(let j=0;j<4;j++)add(-j*(coverLength-1)/3-.16,z,2.04,.14,2.8,.14,steel)
 }
 if(cover){
  const arc=['기타','구형','표준형'].includes(p.roof)
  const rise=p.roof==='구형'?.84:p.roof==='표준형'?.46:.68
  const rows=[0,-coverLength].map(u=>Array.from({length:9},(_,i)=>at(u,(i-4)*(w+.7)/8,3.39+(arc?rise*(1-((i-4)/4)**2):p.roof==='도시형'?i*.064:.12))))
  skin(rows,p.roof==='경량형'?0xbccbd0:arc?0x719ca7:0x617682,false)
  add(-.15,0,3.15,.33,.59,w+.52,steel)
  add(.025,0,2.9,.035,.12,w+.5,p.color,true)
  for(const sign of [-1,1])add(.15-coverLength/2,sign*(w/2+.18),3.28,coverLength-.25,.26,.17,steel)
 }
 const edge=w/2+.45
 add(.27,edge,1.9,.19,4.65,.19,steel)
 add(.27,edge,4.1,.31,1.12,1.64,0xf4bc36)
 add(.27,edge,3.52,.32,.19,1.66,p.color,true)
 // Seven-segment exit numbers are readable on both faces without textures.
 for(const side of [-1,1])for(const [i,digit] of [...p.ref].entries()){
  const mid=edge-side*(i-(p.ref.length-1)/2)*.44
  const lit=bars[digit]||'g'
  for(const [j,[v,h]] of [[0,.34],[.16,.17],[.16,-.17],[0,-.34],[-.16,-.17],[-.16,.17],[0,0]].entries())
   if(lit.includes('abcdefg'[j]))add(.27+.17*side,mid-v*side,4.1+h,.04,v?.32:.07,v?.07:.34,steel)
 }
}

export function exitModel(q,h,d){
 const list=entrances(q,d)
 if(!list.length)return
 const kit=modelKit({angle:0},3)
 for(const p of list)entrance(kit,p,h(p.x,p.z))
 const model=kit.finish()
 model.name='station-exits'
 return model
}

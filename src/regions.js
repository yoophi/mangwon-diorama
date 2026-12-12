import names from './outer.json' with {type:'json'}
const initial=[
 ['nw','하늘공원'],['n','월드컵경기장'],['ne','가좌'],
 ['w','성산대교'],['c','망원'],['e','홍대입구'],
 ['sw','신목동'],['s','당산'],['se','여의도']
].map(([id,name],i)=>({id,name,x:2000*(i%3-1),z:2000*(Math.floor(i/3)-1)}))
const extra=Object.entries(names).map(([id,name])=>{
 const [,x,z]=/^x(-?\d+)z(-?\d+)$/.exec(id)
 return {id,name,x:2000*x,z:2000*z}
})
export const regions=initial.concat(extra)
export const gangnam={id:'gangnam',name:'강남대로 374',x:0,z:0}
export const radius=Math.max(...regions.map(t=>Math.max(Math.abs(t.x),Math.abs(t.z))))/2000
const lookup=new Map(regions.map(t=>[[t.x,t.z].join(','),t]))
export function neighbors(current){
 return initial.map(({x,z},i)=>{
  const target=current.id==='gangnam'?undefined:lookup.get([current.x+x,current.z+z].join(','))
  return {target,direction:['북서','북','북동','서','중앙','동','남서','남','남동'][i],center:i===4}
 })
}

// The Seoul rectangle is asymmetric because the origin remains in Mangwon.
export function bounds(r){
 const west=Math.min(6,r),east=Math.min(12,r),north=Math.min(8,r),south=Math.min(7,r)
 return {west,east,north,south,cols:west+east+1,rows:north+south+1}
}
export function perimeter(r){
 const {west,east,north,south}=bounds(r)
 const result=[]
 for(let z=-north;z<=south;z++)for(let x=-west;x<=east;x++){
  if(Math.max(Math.abs(x),Math.abs(z))===r)result.push({x,z,id:'x'+x+'z'+z})
 }
 return result
}

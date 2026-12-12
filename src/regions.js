export const regions=[
 ['nw','하늘공원'],['n','월드컵경기장'],['ne','가좌'],
 ['w','성산대교'],['c','망원'],['e','홍대입구'],
 ['sw','신목동'],['s','당산'],['se','여의도']
].map(([id,name],i)=>({id,name,x:2000*(i%3-1),z:2000*(Math.floor(i/3)-1)}))
export const gangnam={id:'gangnam',name:'강남대로 374',x:0,z:0}
export function neighbors(current){
 return regions.map(({x,z},i)=>{
  const target=regions.find(q=>q.x===current.x+x&&q.z===current.z+z)
  return {target,direction:['북서','북','북동','서','중앙','동','남서','남','남동'][i],center:i===4}
 })
}

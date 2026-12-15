import buildings from './fire-stations.json' with {type:'json'}

export const fireSites=buildings.map(s=>{
 const area=s.outline.reduce((sum,[x,z],i,p)=>{
  const [u,v]=p[(i+1)%p.length]
  return sum+x*v-z*u
 },0)
 const sign=Math.sign(area)
 const [x,z]=s.outline[s.front],[a,b]=s.outline[(s.front+1)%s.outline.length]
 const bearing=Math.atan2(sign*(b-z),sign*(x-a))-s.angle*Math.PI/180
 const province=s.id.startsWith('fire-1')?'서울':'경기'
 const alias=[s.address,s.related,s.related.replace('119',''),s.name.replace('119',''),province,'119 소방서'].join(' ')
 return {...s,sign,bearing,province,alias,fire:true,localSite:true,palette:s.hq?'silver':'cream',
  width:Math.ceil(Math.hypot(s.w,s.d))+5}
})

export function firePose(s,aspect){
 return {a:s.bearing+s.view[0],e:s.view[1],y:s.ground+s.height*.44,
  span:Math.max(68,s.width*1.48,(s.height+s.width*.52)*1.55*aspect)}
}

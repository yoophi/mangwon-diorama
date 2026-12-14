import survey from './borough-halls.json' with {type:'json'}

// District offices share one search target and one owner for every split row.
export const boroughHalls=survey.map(s=>({
 ...s,id:'hall-'+s.key,hall:true,layer:'other',width:Math.ceil(Math.hypot(s.w,s.d))+12,
 alias:[s.name.split(' ')[0].replace('구청','구 청사'),s.address,s.feature,'구청사'].join(' ')
}))
export const hallHeight=s=>({register:'건축물대장',council:'구의회 자료',estimate:'추정'})[s.source]+' '+s.height+' m'

export function hallPose(s,aspect){
 const [[x,z],[u,v]]=s.face
 const a=Math.atan2(z-v,u-x)-s.angle*Math.PI/180+.32
 const e=.44,extent=Math.hypot(s.w,s.d)
 return {a,e,y:s.ground+s.height*.45,
  span:Math.max(75,extent*1.28,(extent*Math.sin(e)+s.height*Math.cos(e))*1.25*aspect)}
}

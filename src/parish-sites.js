import data from './parishes.json' with {type:'json'}

export const parishSites=data.map(s=>{
 const alias=s.profile==='jeol'?'절두산 성당 절두산성당 잠두봉 절두산순교성지':
  s.profile==='mission'||s.profile==='visitor'?'양화진 성지 공원 양화진역사공원 양화진외국인선교사묘원 100주년기념교회':'천주교 가톨릭 카톨릭 성당'
 return {...s,localSite:true,parish:true,palette:'brick',alias:alias+' '+s.address,
  width:Math.ceil(Math.hypot(s.w,s.d))+6,frame:Math.max(s.w,s.d)+8}
})

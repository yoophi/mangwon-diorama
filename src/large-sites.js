import data from './large-buildings.json' with {type:'json'}
export const largeSites=data.map(s=>({
 ...s,large:true,width:Math.ceil(Math.hypot(s.w,s.d))+10,frame:s.w+8,
 alias:'대형건물 '+s.address+' '+(s.profile==='station'?'영등포역 롯데백화점 영등포점 철도역사':'')
}))

import data from './dangin.json' with {type:'json'}

// Survey rows include former buildings in the present park. Leave the
// source array untouched so the rest of the district keeps its row IDs.
export const danginOpen=new Set(data.open)
export const danginSites=data.models.map(s=>({
 ...s,dangin:true,unlisted:s.profile==='kiosk',localSite:true,palette:'silver',
 address:'마포구 토정로 '+(s.profile==='sports'?'98':'56'),
 alias:'당인리발전소 서울화력발전소 서울복합 마포새빛문화숲 '+(s.profile==='office'?'서울발전본부 통합사무실':''),
 width:Math.ceil(Math.hypot(s.w,s.d))+6,frame:Math.max(s.w,s.d,s.height)+10
}))

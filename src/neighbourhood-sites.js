import models from './local-buildings.json' with {type:'json'}
export const localSites=models.map(s=>({
 ...s,localSite:true,alias:(s.tile==='c'?'망원동 ':'선유도 ')+s.address,
 width:Math.ceil(Math.hypot(s.w,s.d))+10,frame:s.w+8
}))

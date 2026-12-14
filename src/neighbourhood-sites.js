import models from './local-buildings.json' with {type:'json'}
const aliases={dormitory:' 롯데장학재단기숙사 롯데장학관',blenheim:' 영화블렌하임 101동 102동',brickVilla:' 무지개그린빌라 비동'}
export const localSites=models.map(s=>({
 ...s,localSite:true,alias:(s.tile==='c'?'망원동 ':'선유도 ')+s.address+(aliases[s.profile]||''),
 width:Math.ceil(Math.hypot(s.w,s.d))+10,frame:s.w+8
}))

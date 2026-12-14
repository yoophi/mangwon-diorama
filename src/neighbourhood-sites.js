import models from './local-buildings.json' with {type:'json'}
const districts={gardenEdge:'합정동 망원자매근린공원',sammun:'합정동 457-1 망원정 터',jwHouse:'합정동 457-8 제이더블유하우스',hapjeongHome:'합정동',seongsan:'합정동',pavilion:'합정동 망원정 터 희우정',prugio:'합정동',hapjeong:'합정동 LIG',seah:'서교동',poeun:'합정동',community:'합정동',mediaSchool:'양평동4가 선유로55길 22',arcade:'성산동',inspection:'성산동',gym:'망원동 동교로1길 39'}
const aliases={brickRow:' 망원동 405-61 무지개그린빌라 A동 무지개빌라(A)',daelimShops:' 망원동 496 망원대림 상가',daelim103:' 망원동 496 망원대림 103동',alleyHouse:' 망원동 394-43',dormitory:' 롯데장학재단기숙사 롯데장학관',blenheim:' 영화블렌하임 101동 102동',brickVilla:' 무지개그린빌라 비동'}
export const localSites=models.map(s=>({
 ...s,localSite:true,alias:(districts[s.profile]||(s.tile==='c'?'망원동':'선유도'))+' '+s.address+(aliases[s.profile]||''),
 width:Math.ceil(Math.hypot(s.w,s.d))+10,frame:s.w+8
}))

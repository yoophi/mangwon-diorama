import models from './local-buildings.json' with {type:'json'}
const districts={
 hanseo:'망원동 398-4 망원1동 한서감리교회 한서교회 기독교대한감리회',
 gyeongsu:'합정동 455-11 경수빌딩',blockEight:'합정동 455-6 블록8',mido:'합정동 455-5 미도맨션',
 donggyoOffice:'합정동 454-3',dongin:'합정동 455-1 동인리버빌 2차',
 gardenEdge:'합정동 망원자매근린공원',sammun:'합정동 457-1 망원정 터',jwHouse:'합정동 457-8 제이더블유하우스',hapjeongHome:'합정동',seongsan:'합정동',pavilion:'합정동 망원정 터 희우정',prugio:'합정동',hapjeong:'합정동 LIG',seah:'서교동',poeun:'합정동 441-35 포은로 49 근린생활시설 카페 꼼마 합정점 까페 콤마 합정점 카페콤마 CAFE COMMA Janus',community:'합정동',mediaSchool:'양평동4가 선유로55길 22',arcade:'성산동',inspection:'성산동',gym:'망원동 동교로1길 39'}
const aliases={brickRow:' 망원동 405-61 무지개그린빌라 A동 무지개빌라(A)',daelimOffice:' 망원동 496 망원대림 관리사무소',daelimShops:' 망원동 496 망원대림 상가',daelim103:' 망원동 496 망원대림 103동',alleyHouse:' 망원동 394-43',dormitory:' 롯데장학재단기숙사 롯데장학관',blenheim:' 영화블렌하임 101동 102동',brickVilla:' 무지개그린빌라 비동'}
export const localSites=models.map(s=>({
 ...s,localSite:true,alias:(districts[s.profile]||(s.tile==='c'?'망원동':'선유도'))+' '+s.address+(aliases[s.profile]||''),
 width:Math.ceil(Math.hypot(s.w,s.d))+10,frame:s.w+8
}))

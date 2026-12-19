import jamsil from './jamsil-sites.json' with {type:'json'}
import {civicSites} from './civic-sites.js'
import {fireSites} from './fire-sites.js'
import {danginOpen,danginSites} from './dangin-sites.js'
import {parishSites} from "./parish-sites.js"
import {hospitalSites,withHospital} from './hospital-sites.js'
import {largeSites} from './large-sites.js'
import {localSites} from './neighbourhood-sites.js'
import {yeoksam} from './yeoksam-sites.js'
import {commercial,gangnamCommercial,inGangnam} from './commercial-sites.js'
import gallery from './seocho-gallery.json' with {type:'json'}
import annex from './kcc-annex.json' with {type:'json'}
import works from './samseong-167.json' with {type:'json'}
import baekwoo from './baekwoo.json' with {type:'json'}
import samjung from './samjung-hotel.json' with {type:'json'}
import meridien from './meridien-seoul.json' with {type:'json'}
import lion from './lion-factory.json' with {type:'json'}
import leaders from './leaders-one.json' with {type:'json'}
import rainbow from './rainbow.json' with {type:'json'}
import sporex from './sporex.json' with {type:'json'}
import seoun from './seoun.json' with {type:'json'}
import suite from './garden-suite.json' with {type:'json'}
import hall from './kukkiwon.json' with {type:'json'}
import {boroughHalls} from './borough-sites.js'
import {yeouido} from './yeouido-sites.js'
import {waterfront} from './waterfront-sites.js'
// World metres east/south of Mangwon. Ground is estimated from local terrain,
// independent of the streaming LOD. Heights without official data are illustrative.
import {tourSites,gangnamTour} from './tour-sites.js'
import {riverSites} from './han-crossings.js'
import {citySites,gangnamSites,gangnamOrigin} from './city-sites.js'
import {precincts} from './palace-sites.js'
import {districts} from './district-sites.js'
import {parkSites} from './park-sites.js'
export const sites=[]
export function grounded(s,anchors){
 const ground=anchors?.[s.id]??s.ground
 if(s.hall)return {...s,ground,entry:anchors?.[s.id+':entry']??ground}
 return ground===s.ground?s:{...s,ground}
}
const kukkiwon={...hall,id:'kukkiwon',name:'국기원',address:'강남구 테헤란로7길 32',
 alias:'세계태권도본부 태권도장 역삼동 635 역삼공원 강남구 테헤란로7길 32 Kukkiwon',
 width:92,frame:75,layer:'business',palette:'cream'}
const seochoGallery={...gallery,id:'seocho-gallery',name:'서초대로 392 견본주택',address:'서초구 서초대로 392',
 alias:'서초동 1322-4 갤러리L 르엘 갤러리 서초대로 392',source:'estimate',width:142,layer:'other',palette:'graphite'}
const kccAnnex={...annex,id:'kcc-annex',name:'KCC 서초사옥 별관동',address:'서초구 사평대로 334-2',
 alias:'서초동 1301 사평대로 334-2 KCC 컬러디자인센터 케이씨씨 직장어린이집',source:'register',
 width:54,layer:'business',palette:'graphite'}
const gbcWorks={...works,id:'samseong-167',name:'삼성동 GBC 공사장 동남측',address:'강남구 영동대로 512',
 alias:'삼성동 167 현대자동차 GBC 영동대로 512 옛 한전 부지 공사장 가설시설',source:'estimate',
 width:108,layer:'other',palette:'graphite'}
const baekwooBuilding={...baekwoo,id:'baekwoo',name:'백우빌딩',address:'강남구 봉은사로 466',
 alias:'삼성동 116 봉은사로 466 백우빌딩 Baekwoo',source:'estimate',width:40,layer:'business',palette:'brick'}
const samjungHotel={...samjung,id:'samjung-hotel',name:'삼정호텔',address:'강남구 봉은사로 150',
 alias:'숙박 호텔삼정 삼정관광호텔 역삼동 604-11 역삼동 604-7 봉은사로 150 Hotel Samjung',source:'register',
 width:106,layer:'other',palette:'clay'}
const meridienSeoul={...meridien,id:'meridien-seoul',name:'옛 르메르디앙 서울 부지 공사장',address:'강남구 봉은사로 120',
 alias:'르메르디앙서울호텔 리츠칼튼 서울 역삼동 602 봉은사로 120 Le Méridien Seoul Ritz Carlton',source:'estimate',
 width:177,layer:'other',palette:'sand'}
const lionFactory={...lion,id:'lion-factory',name:'라이온미싱 부지 공장동',address:'서초구 서초대로70길 6',
 alias:'라이온미싱주식회사 서초동 1323-1 서초대로70길 6 공장',source:'estimate',
 width:Math.ceil(Math.hypot(lion.w,lion.d))+10,layer:'other',palette:'cream'}
const leadersOne={...leaders,id:'leaders-one',name:'래미안 리더스원 상가',address:'서초구 사임당로 158',
 alias:'래미안리더스원상가 리더스원 상가동 서초동 1755-1 사임당로 158 서이초사거리',source:'register',
 width:Math.ceil(Math.hypot(leaders.w,leaders.d))+10,layer:'other',palette:'cream'}
const rainbowSeocho={...rainbow,id:'rainbow-seocho',name:'대한무지개종합상가',address:'서초구 사임당로 151',
 alias:'무지개쇼핑센터 무지개쇼핑센타 무지개상가 서초동 1332-2 서초동 1332-3 서초구 사임당로 151',source:'estimate',
 width:Math.ceil(Math.hypot(rainbow.w,rainbow.d))+10,layer:'other',palette:'cream'}
const sporexSeocho={...sporex,id:'sporex-seocho',name:'코오롱스포렉스 서초점 신관',address:'서초구 서초대로70길 32',
 alias:'코오롱스포렉스 신관 서초동 1324-14 서초구 서초대로70길 32 Kolon Sporex',source:'estimate',
 width:Math.ceil(Math.hypot(sporex.w,sporex.d))+10,layer:'other',palette:'cream'}
const seounMain={...seoun,id:'seoun-main',schoolId:'B000008347',name:'서운중학교',address:'서초구 서운로 115',
 alias:'서운중학교 본관 서초동 1325-1 서초구 서운로 115',layer:'other',palette:'cream',
 width:Math.ceil(Math.hypot(seoun.w,seoun.d))+10,frame:150}
const gardenSuite={...suite,id:'garden-suite',name:'삼성서초가든스위트',address:'서초구 서운로 122',
 alias:'서초삼성가든스위트 서초동 1326 서초구 서운로 122 Seocho Garden Suite',
 width:Math.ceil(Math.hypot(suite.w,suite.d))+10,frame:170,layer:'homes',palette:'cream'}
export const gangnamLandmarks=[...gangnamSites,...gangnamTour,...gangnamCommercial,...inGangnam([...yeoksam,gardenSuite,{...seochoGallery,slope:0},{...kccAnnex,rise:annex.gangnamRise},{...meridienSeoul,grade:meridien.gangnamGrade,height:meridien.gangnamHeight},lionFactory,leadersOne,rainbowSeocho,sporexSeocho,{...seounMain,rise:seoun.gangnamRise}]),...inGangnam(fireSites),...inGangnam(civicSites),{...kukkiwon,
 tile:'gangnam',rows:{gangnam:[2947]},ground:hall.gangnamGround,
 x:hall.x-gangnamOrigin[0],z:hall.z-gangnamOrigin[1]}]
function site(id,name,tile,x,z,ground,height,width,angle,rows,alias='',layer='other'){
 sites.push({id,name,tile,x,z,ground,height,width,angle,rows,alias,layer})
}
site('assembly','국회의사당','s',937,2589,45,65,255,-27,{s:[787],se:[649]},'국회 본관')

// Row numbers are local to the checked-in source tiles. Retain the original
// arrays and picking offsets in atlas. Exclude these rows before metro sampling.
export function replacements(id,buildings){
 const set=new Set()
 if(id==='se')for(const i of danginOpen)set.add(buildings[i])
 for(const s of id==='gangnam'?gangnamLandmarks:sites)for(const i of s.rows[id]||[]){
  if(!buildings[i])throw Error('Missing landmark footprint '+id+':'+i)
  set.add(buildings[i])
 }
 return set
}
site('lotte','롯데월드타워','x9z2',17604,4740,26,555,114,-28,{x9z2:[1367]},'롯데타워 잠실','business')
site('namsan','남산서울타워','x4z0',7492.56,436.32,262,236.7,60,0,{},'남산타워 N서울타워')
site('sung','숭례문','x3z0',6350,-525,53,22,51,44,{x3z0:[1303]},'남대문')
site('ddp','동대문디자인플라자','x5z-1',9380,-1318,33,36,310,0,{'x5z-1':[5610]},'DDP 동대문DDP')
site('peace','세계평화의문','x9z2',18718,4100,19,24,95,42,{},'올림픽공원 평화의광장')
site('kspo','올림픽체조경기장','x10z2',19790,3992,31,33,160,0,{x10z2:[1278]},'KSPO DOME 올림픽공원')
site('palace','광화문','x3z-1',6480,-2298,38,24,49,1,{'x3z-1':[5276]},'경복궁 정문')
sites.push(...precincts)
site('parc','파크원 타워1','x1z2',2093,3171,21,317.7,92,-38,{x1z2:[2467]},'여의도 Parc1','business')
site('parc2','파크원 타워2','x1z2',2152,3124,33,245.7,92,-38,{x1z2:[1415]},'여의도 Parc1','business')
site('museum','국립중앙박물관','x3z2',6788,3474,34,34,450,-2,{x3z2:[910,911]},'용산 박물관')
site('dome','고척스카이돔','x-2z3',-3216,6327,12,66,240,-10,{'x-2z3':[1189]},'고척돔 야구장')
site('raim','서울로봇인공지능과학관','x6z-6',12894,-11138,30,27,53,0,{'x6z-6':[745]},'창동 RAIM')
site('east','흥인지문','x5z-1',9384,-1772,26,22,60,-7,{'x5z-1':[5662]},'동대문')
site('station','문화역서울284','x3z0',6023,-88,32,27,157,-90,{x3z0:[647]},'서울역 구역사 옛서울역')
site('islands','세빛섬','x4z2',8105,4778,5,24,248,0,{x4z2:[2010,626,1458]},'세빛둥둥섬 반포')
sites.push(...riverSites,...waterfront)
site('tanks','문화비축기지','n',-845,-1830,21,55,341,0,{n:[2448,2450,2452,2453,3198]},'상암 매봉산')
sites.push(...districts,...citySites,...tourSites,...yeouido,...parkSites,...boroughHalls)
site('garden','서울식물원 온실','x-3z-1',-6049,-1579,8,28,108,0,{'x-3z-1':[125]},'마곡 식물원')

sites.push(kukkiwon,gardenSuite,seochoGallery,kccAnnex,gbcWorks,baekwooBuilding,samjungHotel,meridienSeoul,lionFactory,leadersOne,rainbowSeocho,sporexSeocho,seounMain,...commercial,...yeoksam,...localSites,...parishSites,...fireSites,...civicSites,...danginSites,...largeSites.map(withHospital),...hospitalSites,...jamsil)

// Add metadata to the existing owners, never a second model at the same address.
const complex=new Set(['large-34161470','large-34058480','large-34058481','large-34058482',
 'tour-jamsilmain','fire-1120105'])
for(const s of sites)if(complex.has(s.id))s.jamsil='existing'
for(const s of jamsil)s.jamsil='annex'

// Only synthetic scatter trees are removed, never surveyed street trees.
export function outsidePlaza([x,z]){
 const a=42*Math.PI/180,u=x-718,v=z-100
 return Math.abs(u*Math.cos(a)+v*Math.sin(a))>39||Math.abs(v*Math.cos(a)-u*Math.sin(a))>28
}

// Keep generated woodland clear of the terraced plaza. Street trees and
// original point data remain untouched.
export function outsideTowerBase([x,z]){
 return Math.abs(x+507.44)>27||Math.abs(z-436.32)>24
}

// OBB dimensions are metres along the local X and Z axes. Angles clockwise
// from east. The labels, detail pages and streaming LODs share these records.
export const citySites=[]
function add(id,name,tile,row,x,z,ground,w,d,height,angle,kind,alias='',floors){
 const park=tile.startsWith('x9')||tile.startsWith('x10')&&id!=='jyp'
 citySites.push({id,name,tile,rows:row==null?{}:{[tile]:[row]},x,z,ground,w,d,height,angle,kind,
  alias:(park?'올림픽공원 ':'')+alias,floors,layer:park?'other':'business',width:Math.ceil(Math.hypot(w,d)),frame:Math.max(w,d)+24})
}
const east='x10z2',west='x9z2',town='x5z3'
add('jyp','JYP 센터',east,1062,19934,3456,23,19,29,39,27,'jyp','JYP Entertainment 제이와이피 엔터테인먼트 사옥 성내동 강동대로 205',10)
add('yg','YG 엔터테인먼트 신사옥','c',4251,368,701,17,63,34,45,5,'yg','YG 사옥 와이지 합정동',9)
add('ygOld','YG 엔터테인먼트 구사옥','c',3363,414,703,16,16,30,29,5,'old','와이지 합정동',7)
add('seochoA','삼성타운 A동',town,727,10798,6490,22,43,65,149.82,-20,'samsung','강남역 삼성생명 서초사옥',34)
add('seochoB','삼성타운 B동',town,1535,10835,6576,23,49,37,150,-20,'samsung','강남역 삼성물산 서초사옥',32)
add('seochoC','삼성타운 C동',town,361,10905,6501,28,51,119,199.28,-21,'samsung','강남역 삼성전자 서초사옥',44)
// The independent Gangnam tile has its own origin and source row numbering.
const gangnamRows={seochoA:4228,seochoB:1254,seochoC:1253}
export const gangnamOrigin=[11095.12,6539.08]
export const gangnamSites=citySites.filter(s=>s.tile===town).map(s=>({...s,tile:'gangnam',
 x:s.x-gangnamOrigin[0],z:s.z-gangnamOrigin[1],rows:{gangnam:[gangnamRows[s.id]]}}))

add('swim','올림픽수영장',east,1702,19713,3802,31,128,127,26,0,'swim','올림픽수영경기장')
add('handball','티켓링크 라이브 아레나',east,1701,19692,4200,25,108,106,25,0,'hall','SK올림픽핸드볼경기장 펜싱경기장')
add('woori','우리금융아트홀',east,778,19574,4270,24,50,70,21,-10,'stage','올림픽역도경기장')
add('velo','올림픽 벨로드롬',east,47,19425,4251,28,121,159,15,2,'velo','올팍축구장 올림픽사이클경기장')
add('music','올림픽홀',east,1714,19794,4496,29,78,78,20,27,'hall','뮤즈라이브')
add('tennis','올림픽테니스경기장',east,1052,19873,4417,30,92,87,17,28,'tennis','테니스장 센터코트')
add('tennisHall','올림픽공원 실내테니스장',east,100,19852,4613,24,86,56,16,27,'court')
add('kArt','K-아트홀',east,1710,19731,4641,31,58,34,14,26,'stage','태권도공연장')
add('sportsBiz','스포츠비즈홀',east,1011,19497,4360,22,76,21,15,-11,'office','지샘터도서관')
add('science','한국스포츠과학원',east,null,19655,4544,33,100,52,18,34,'office','올림픽문화센터 올림픽컨벤션센터')
add('fitness','국민체력센터',east,1284,19876,4232,25,48,25,12,28,'office')
add('eastGuide','만남의광장 안내센터',east,828,19926,4259,23,48,24,8,27,'pavilion','안내센터2')
add('eastPlaza','만남의광장 편익시설',east,116,19976,4284,24,49,25,8,28,'pavilion')
add('eastCafe','만남의광장 카페',east,1295,20017,4306,23,26,25,7,29,'pavilion')
add('baekje','한성백제박물관',east,1408,19195,4403,31,122,91,13,25,'hull','백제학연구소')
add('mongchon','서울백제어린이박물관',east,null,19505,3481,15,53,45,10,33,'museum','몽촌역사관')
add('pit','백제집자리전시관',east,null,19529,3865,25,30,28,9,-19,'museum','움집터')
add('history','서울역사편찬원',east,null,19512,3612,20,48,23,13,28,'office')
add('soma','소마미술관',west,1557,18967,4255,26,45,36,13,23,'museum','SOMA')
add('parkTel','서울올림픽파크텔',west,1521,18821,3654,23,100,43,68,19,'hotel','파크텔 호텔',18)
add('olympicHouse','올림픽회관',west,1283,18748,3854,32,77,165,70,21,'olympic','국민체육진흥공단 대한체육회 서울올림픽기념관 국립스포츠박물관')
add('peaceFit','국민체력100 대표체력인증센터',west,1059,18735,4029,19,30,24,8,-20,'pavilion')
add('westGuide','평화의광장 안내센터',west,1071,18788,4010,21,48,24,8,-19,'pavilion','안내센터1')
add('peaceWing','평화의광장 편익시설',west,1742,18828,4119,19,48,24,8,-20,'pavilion')
add('peaceCafe','평화의광장 카페',west,172,18776,4137,18,24,23,7,-20,'pavilion')

// Keep the original survey and cadastral rows. Remove only generated canopy
// in the footprints of the venues absent from the building register.
export function clearVenueTrees(q,d){
 for(const s of citySites){
  if(s.tile!==q.id||s.rows[q.id])continue
  const a=s.angle*Math.PI/180,c=Math.cos(a),b=Math.sin(a)
  d.trees=d.trees.filter(([x,z])=>{
   x+=q.x-s.x;z+=q.z-s.z
   return Math.abs(x*c+z*b)>s.w/2+1||Math.abs(z*c-x*b)>s.d/2+1
  })
 }
}

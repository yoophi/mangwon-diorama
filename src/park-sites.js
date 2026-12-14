// Local metres, as in landmark-sites. Evidence, source IDs and estimates in
// docs/PARK-FACILITIES.md. Pad dimensions describe clearance, not lot lines.
import {roseSite} from './rose-site.js'
export const parkSites=[]
function place(key,area,name,feature,tile,x,z,ground,height,angle,w,d,rows=[],frame,alias=''){
 parkSites.push({id:'park-'+key,park:key,name,area,feature,tile,x,z,ground,height,angle,
  alias:area+' '+alias,layer:'other',width:Math.ceil(Math.hypot(w,d)),
  frame:frame||Math.max(19,w,d),pad:[w,d],rows:rows.length?{[tile]:rows}:{}})
}
const plaza='광화문광장',central='x3z-1'
place('square',plaza,'광화문광장 중앙 보행로','세종문화회관 앞 보행광장과 석재 포장',central,6482,-1885,40,.79,-1,27,104,[4107],153,'세종대로 열린마당')
place('thanks',plaza,'감사의 정원','높이 6.25 m의 조형물 23개',central,6454,-1996,40,6.25,-1,18,22,[161],26)
place('king',plaza,'광화문광장 세종대왕 동상','청동 좌상 6.2 m와 기단 4.2 m',central,6486.8,-1963.1,40,10.4,-1,13,14,[],19,'세종대왕상 세종이야기')
place('science',plaza,'세종대왕 과학기구','앙부일구와 측우기, 혼천의의 전시 모형',central,6486.8,-1940,40,2.7,-1,5,11,[],21,'해시계 앙부일구 측우기 혼천의')
place('admiral',plaza,'이순신 장군 동상','청동 입상 6.5 m와 기단 10.5 m',central,6490.1,-1750.3,39,17,-1,10,11,[],21,'충무공 이순신동상')
place('jets',plaza,'명량분수','이순신 장군 동상 앞 바닥분수',central,6490.6,-1727,39,3.9,-1,14,27,[],34,'이순신 분수')
place('spring','청계광장','청계광장 스프링','청계천 입구의 푸른색과 붉은색 나선 조형물',central,6563,-1556,44.4,20.5,0,19,19,[],20,'청계천 소라탑 Spring')
const tap='탑골공원',jongno='x4z-1'
place('pagoda',tap,'원각사지 십층석탑','높이 12 m의 석탑과 외부 보호각',jongno,7487.9,-1818.8,35.5,15.6,-24,13,13,[260],22,'원각사 10층석탑 파고다공원')
place('tapgol',tap,'탑골공원 팔각정','팔각 기단과 붉은 기둥, 겹처마',jongno,7492.1,-1788.9,35.5,8.1,-24,14,14,[4874],22,'파고다공원')
place('stele',tap,'대원각사비','거북 받침과 비신, 용 장식을 감싼 비각',jongno,7521,-1757,36.5,8.4,-24,10,10,[1403],20,'원각사비 파고다공원')
place('arch','서대문독립공원','독립문','높이 14.28 m, 폭 11.48 m의 화강암 아치','x2z-1',4951,-1909.4,54.3,14.28,-40,15,11,[1639],25,'독립공원 서대문')
place('namsan','남산공원','남산 팔각정','정상 광장의 열린 정자와 돌계단','x4z0',7436.1,392.6,269.9,6.5,9,10,10,[],18,'목멱산')
place('beacon','남산공원','남산 봉수대','목멱산 능선의 석축과 연대','x4z0',7425.1,348.6,264.1,5.6,-4,19,16,[],24,'목멱산 봉수대터')
const yeo='여의도공원'
place('yeoKing',yeo,'여의도공원 세종대왕 동상','높이 10 m 기념상과 주변 과학기구','x1z2',1879.3,3128.3,28,10,0,29,28,[],33,'세종대왕상 자격루 혼천의')
place('samo',yeo,'사모정','지당연못 옆 네 모서리 지붕과 목재 난간','x1z2',1943.6,3012.5,25.5,5.4,-39,7,7,[],17,'지당연못 한국전통의숲')
place('yeoui',yeo,'여의정','전통 숲을 내려다보는 정자','se',2053,2946.8,24.5,6.5,-18,15,15,[],19,'한국전통의숲')
place('flag',yeo,'여의도공원 태극기 게양대','문화의마당 곁 높이 50 m의 국기봉','x1z2',1588.3,3300.7,18,50,0,15,15,[],26,'국기게양대')
place('horses','서울숲','서울숲 군마상','옛 경마장을 기념하는 경주마 여섯 마리와 기수','x6z1',12253.7,1240,17,4.3,18,20,20,[],25,'경주마 조각')
place('forest','서울숲','서울숲 바닥분수','군마상 옆 사각 포장과 물줄기','x6z1',12216.1,1230,17,3.9,19,23,25,[],34,'문화예술공원')
place('music','보라매공원','보라매공원 음악분수','옥만호 수면 위에 펼쳐지는 부채꼴 물줄기','x1z4',1203.2,7038.9,23.6,11.6,29,27,9,[],40,'옥만호 연못')
place('round','보라매공원','보라매공원 중앙바닥분수','원형 포장과 동심원 분수','x1z3',1512.4,6822.4,28,3.9,0,17,17,[],26)
place('hall','서울어린이대공원','어린이대공원 팔각당','팔각 본관의 전망층과 연결동','x8z0',15818.1,587,38,21.5,-12,32,32,[7509,2848],53,'능동 팔각당')
place('tree','올림픽공원','올림픽공원 나홀로나무','몽촌토성 잔디 언덕에 선 약 10 m 측백나무','x10z2',19163.2,3603,25,10,0,16,16,[],28,'나홀로 나무 측백나무')

parkSites.push(roseSite)
// The camera is orthographic. Even a distant tower can obscure a small
// pavilion. Approach from the open plaza, lake or lawn in those cases.
const approaches={
 roses:[.35,1.05],tree:[3.08,.28],
 thanks:[1.22,.49],king:[-.16,.54],admiral:[-.19,.67],spring:[1.65,.79],
 stele:[-.12,.57],arch:[.51,.56],namsan:[-.41,.55],beacon:[-.51,.58],
 yeoKing:[-1.07,.57],samo:[-.98,.59],yeoui:[.85,.59],horses:[-.35,.53]
}
export function parkPose(s,aspect){
 const {park,frame,height,x,z}=s
 const [a,e]=approaches[park]||[.39-s.angle*Math.PI/180,park==='square'||height<4?.86:.49]
 return {x,z,a,e,y:s.ground+height*.46,span:Math.max(41,frame*1.6,(height+frame*.56)*1.55*aspect)}
}

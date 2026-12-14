// Shore is local +Z. The deck centres follow the mapped river, not an
// operator's mailing address. Dimensions and displacements in RIVER-DINING.md.
export const diningPiers=[]
function pier(id,name,tile,row,x,z,angle,w,d,h,shore,landing,style,accent,frame=w){
 diningPiers.push({id,name,tile,rows:row==null?{}:{[tile]:[row]},x,z,angle,ground:['busMangwon','mapoint','theRiver'].includes(id)?7:5,height:h,
  width:id==='theRiver'?300:Math.ceil(2*Math.hypot(w/2+4,shore+5)),w,d,shore,landing,style,accent,frame,
  waterfront:true,floating:true,layer:'other',alias:'한강 수상 '+name})
}
pier('busMangwon','한강버스 망원선착장','c',1094,-796,86,-136,45,20,15,36,8.6,'bus',0x3d807b)
pier('mapoint','망원 마포인트','c',null,-685,185,-138,47,23,13,43,9.5,'mapoint',0x368b78)
pier('yanghwaDining','양화나루 아리수만찬','s',783,-867,1095,38,57,32,12,54,8.6,'grill',0xa54e3b)
pier('jamdubong','잠두봉 더나인','s',120,422,1129,-139,36,24,13,34,9.6,'nine',0x993f37)
pier('busYeouido','한강버스 여의도선착장','se',672,2789,2964,47,64,24,16,49,7.5,'bus',0x236557)
pier('theRiver','더리버 마리나','x4z3',1253,7167,5340,-14,95,34,15,48,8.1,'marinaDining',0xb49b75,118)
pier('seorae','서래나루 마리나파크','x4z3',1622,7918,5039,-47,47,28,13,58,6.5,'garden',0xb4433c)
pier('monarch','메리모나크','x5z2',1932,9220,3989,-47,36,18,14,44,8.9,'bistro',0x546e75)
pier('busApgujeong','한강버스 압구정선착장','x5z2',1192,9980,3172,-47,42,19,15,39,6.9,'bus',0x407b89)
pier('apgujeongCruise','압구정크루즈','x5z1',755,10219,2902,-43,68,37,17,54,11.8,'liner',0x344f66)
pier('busTtukseom','한강버스 뚝섬선착장','x7z1',4005,14412,2932,-159,46,18,15,39,16.7,'bus',0x834435)
pier('busJamsil','한강버스 잠실선착장','x8z2',null,16018,4043,-8,44,18,15,40,11.7,'bus',0xb76b4d)

// An entry is a visit, not another mesh. Several restaurants can occupy
// one berth. The three Sevit stops share the original islands owner.
export const dining=[
 ['yanghwaDining','아리수만찬','양화나루','1층 야외 바비큐 · 2층 실내 식당','노들로 111'],
 ['busMangwon','뉴케이스','망원 한강버스','3층 카페 · 2층 음식점','망원동 205-8'],
 ['mapoint','스타벅스 망원한강공원점','망원 마포인트','2층 수상 카페 · 유리 전망창','마포나루길 435'],
 ['jamdubong','잠두봉 더나인','합정 잠두봉선착장','선상 고깃집 · 강가 테라스','마포나루길 582'],
 ['marina','벨라 베네치아','여의도 서울마리나','1층 베이커리 카페 · 요트 계류장','여의서로 160'],
 ['busYeouido','스타벅스 여의도한강공원점','여의도 한강버스','3층 카페 · 2층 음식점','여의동로 338'],
 ['yeouidoPier','애슐리퀸즈 한강공원점','여의도 이크루즈 2터미널','2층 수상 뷔페','여의동로 290'],
 ['yeouidoSouth','루버스 카페 · 한강살롱','여의도 이크루즈 1터미널','1층 카페 · 2층 다이닝과 루프탑','여의동로 290'],
 ['theRiver','르다 · 녹트','반포 더리버','프렌치 다이닝 · 와인과 재즈','올림픽대로 2085-96'],
 ['seorae','마리나 카페','반포 서래나루','마리나파크 1층 카페와 화덕 피자','올림픽대로 2085-18'],
 ['islands','이솔라 · 카페 돌체','세빛섬 가빛섬','이탈리안 레스토랑과 카페','올림픽대로 2085-14',[-25,49,110,-.56]],
 ['islands','무드서울','세빛섬 솔빛섬','와인과 다이닝 · 강변 라운지','올림픽대로 2085-14',[-33,-40,80,-2.43]],
 ['islands','채빛퀴진','세빛섬 채빛섬','채빛섬 수상 뷔페','올림픽대로 2085-14',[64,-29,94,1.92]],
 ['waveArt','스타벅스 서울웨이브아트센터점','잠원 서울웨이브','1층 수상 카페 · 물결 모양 차양','잠원로 145-35'],
 ['monarch','모나크비스트로','잠원 메리모나크','3층 비스트로 · 파노라마 창','잠원로 145-57'],
 ['busApgujeong','시나본 바이트앤레스트','압구정 한강버스','3층 디저트 카페 · 2층 음식점','압구정로11길 37-29'],
 ['apgujeongCruise','그램그램 압구정크루즈점','압구정크루즈','3층 선상 바비큐 · 2층 음식점','압구정로11길 37-53'],
 ['busTtukseom','바이닐 한강점','뚝섬 한강버스','3층 음악 카페 · 2층 음식점','강변북로 2216'],
 ['busJamsil','테라로사 잠실한강공원점','잠실 한강버스','3층 커피 전문점 · 2층 음식점','백제고분로 2']
].map(([id,name,area,feature,address,focus])=>({id,name,area,feature,address,focus}))

export function diningPlaces(places){
 const byId=new Map(places.filter(p=>p.site).map(p=>[p.site.id,p]))
 return dining.flatMap(stop=>{
  const p=byId.get(stop.id)
  if(!p)return []
  const {name,area,feature,address,focus}=stop
  const [dx,dz]=focus||[0,0]
  return [{...p,x:p.x+dx,z:p.z+dz,name,dining:stop,alias:[area,feature,address,p.name,'한강 선상'].join(' ')}]
 })
}

export function diningPose(q,aspect){
 const s=q.site
 const length=q.dining?.focus?.[2]??s.frame??(s.id==='marina'?105:63)
 const a=q.dining?.focus?.[3]??Math.PI-s.angle*Math.PI/180+.32
 return {a,e:.43,y:s.ground+s.height*.4,span:Math.max(length*1.33,(length*.43+s.height)*1.32*aspect)}
}

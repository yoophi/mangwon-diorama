// One stop per district from the 2021 visitor-based selection. Only the
// modelled component is replaced, never an entire campus or shopping street.
export const districts=[]
function stop(id,district,name,alias,tile,x,z,ground,height,width,angle,rows=[],layer='business'){
 districts.push({id,district,name,alias:district+' '+alias,tile,x,z,ground,height,width,angle,layer,
  rows:Array.isArray(rows)?(rows.length?{[tile]:rows}:{}):rows})
}
stop('opera','서초구','예술의전당 오페라하우스','오페라극장','x5z4',9751,8428,77,53,198,-21,[2208],'other')
stop('coex','강남구','코엑스','COEX 전시컨벤션센터','x7z2',13754,4800,45,43,421,64,[1083])
stop('rink','양천구','목동실내아이스링크','목동빙상장 아이스링크장','sw',-2144,2718,13,23,138,-80,[713],'other')
stop('gimpo','강서구','김포국제공항 국내선','김포공항 국내선청사','x-4z0',-8880,-380,21,25,530,45,{'x-4z0':[1877],'x-5z0':[50]},'other')
stop('shilla','중구','서울신라호텔','신라호텔서울 장충동','x4z0',8982,-65,78,89,171,-3,{'x4z0':[3354],'x5z0':[5081]})
stop('hyatt','용산구','그랜드 하얏트 서울','그랜드하얏트서울 남산','x4z1',8278,1747,104,65,195,-25,[525])
stop('swiss','서대문구','스위스 그랜드 호텔 건물','홍은동 그랜드힐튼','x1z-2',2700,-3729,61,58,150,-88,[4540])
stop('garak','송파구','가락시장 도매동','가락동농수산물도매시장 가락농수산물종합도매시장','x9z3',18502,6814,23,33,498,-21,[981])
stop('herb','동대문구','경동시장','제기동 전통시장','x6z-1',11952,-2681,24,18,113,-87,[536,544])
stop('fish','동작구','노량진수산시장','노량진수산물도매시장','x2z2',3099,4472,33,37,236,-10,[709])
stop('fabric','종로구','동대문종합시장','종로 원단시장','x5z-1',9175,-1690,36,32,120,-3,[895,894,4721])
stop('times','영등포구','타임스퀘어','경방 영등포','x0z2',39,4214,20,91,320,4,[3989])
stop('eunpyeong','은평구','롯데몰 은평점','구파발','x1z-5',1275,-9135,33,47,279,87,[184])
stop('stream','관악구','타임스트림','신림 포도몰','x1z4',2362,7919,39,60,78,86,[7968])
stop('outlet','금천구','현대시티아울렛 가산점','가산디지털단지 현대아울렛','x-1z4',-1270,8604,17,91,154,57,[1232])
stop('mirror','성동구','서울숲 거울연못','서울숲공원','x6z1',12153,1215,14,3,83,19,[],'other')
stop('dream','강북구','북서울꿈의숲 전망대','꿈의숲 아트센터 전망대','x6z-4',11954,-7222,96,54,99,-37,[915],'other')
stop('fountain','광진구','서울어린이대공원 음악분수','어린이대공원 정문','x8z0',15311,605,24,16,102,37,[],'other')
stop('bmx','강동구','광나루한강공원 자전거공원','BMX 자전거트랙','x10z1',19069,1031,14,6,122,0,[],'other')
stop('pool','마포구','망원한강공원 수영장','망원 야외수영장','c',-924,-185,12,6,117,-49,[],'other')
stop('field','구로구','고척근린공원 운동장','축구장','x-2z3',-4549,5467,45,13,140,-10,[],'other')
stop('sinchang','도봉구','창동신창시장','신창시장 덕릉로57길','x6z-5',11825,-9371,35,9,150,37)
stop('urim','중랑구','우림시장','망우동 망우로62길','x9z-2',17248,-4615,31,9,126,51)
stop('gilsang','성북구','길상사','성북동 극락전','x4z-2',8032,-4851,110,15,66,40,[6315,6316],'other')
stop('taereung','노원구','태릉CC','태릉골프장 페어웨이','x9z-4',17960,-8418,42,23,402,55,[],'other')

// Keep the playable surface level. Blend the narrow perimeter back into the
// source elevation raster, using the same world coordinates in all viewers.
const pads={mirror:[28,5],fountain:[31,16],bmx:[54,32],field:[57,37],pool:[26,17]}
export function prepareDistricts(q,d){
 if(q.id==='x4z-2'){
  // A grove around the temple, clear of the main hall and its steps.
  for(const point of [[5,-849],[8,-855],[16,-858],[23,-831],[33,-834],[42,-840],[52,-851],[48,-863],[51,-871],[44,-884],[30,-882],[20,-873]])d.trees.push(point)
 }
 for(const s of districts){
  const pad=pads[s.id]
  if(!pad||Math.abs(s.x-q.x)>1100||Math.abs(s.z-q.z)>1100)continue
  const t=s.angle*Math.PI/180,c=Math.cos(t),sn=Math.sin(t)
  function distance(u,v){
   const a=q.x+u-s.x,b=q.z+v-s.z
   return Math.max(Math.abs(a*c+b*sn)-pad[0],Math.abs(b*c-a*sn)-pad[1])
  }
  d.trees=d.trees.filter(([u,v])=>distance(u,v)>1)
  const n=d.terrain.length-1
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const r=distance(i*2000/n-1000,j*2000/n-1000)
   if(r>30)continue
   const m=Math.max(0,(r-9)/21)
   d.terrain[j][i]=+(s.ground+(d.terrain[j][i]-s.ground)*m*m*(3-2*m)).toFixed(2)
  }
 }
}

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

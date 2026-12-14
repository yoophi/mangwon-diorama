// Seoul bridge register (2025-12-31), simplified OSM carriageway/rail axes.
// Registered lengths exclude some approach ramps. Do not stretch the map to fit.
// id, label, length, combined width, max span, lanes (0 = rail), type, tint, axis.
export const crossings=[
 ['gimpoBridge','김포대교',2590,38.8,125,8,'beam',0x758c96,[[-9192,-7028],[-9474,-6621],[-10270,-5518],[-10583,-5183]]],
 ['haengju','행주대교',1460,29,120,6,'stayed',0xbbd5d3,[[-7845,-5348],[-8112,-4990],[-8713,-4175]]],
 ['banghwa','방화대교',2559,31.1,180,6,'arch',0xb64936,[[-5987,-4917],[-6112,-4656],[-6294,-4278],[-6393,-4083],[-6515,-3932],[-7103,-3357],[-7247,-3249]]],
 ['magok','마곡대교',2930,10.7,120,0,'rail',0x71a6a5,[[-4560,-4223],[-4705,-4106],[-4844,-3947],[-5790,-2654],[-5919,-2437],[-5979,-2299]]],
 ['gayang','가양대교',1700,26.5,180,6,'beam',0x74a19b,[[-3284,-2332],[-3466,-2056],[-3884,-1339],[-4060,-1045],[-4191,-832]]],
 ['worldcup','월드컵대교',1980,31.4,225,6,'stayed',0xdae5e5,[[-1362,-683],[-1511,-358],[-1836,424],[-1889,599],[-1884,707]]],
 ['seongsan','성산대교',1040,27,120,6,'half',0xc64f37,[[-777,-316],[-842,-161],[-1306,813],[-1398,984]]],
 ['yanghwa','양화대교',1053,33.255,112,8,'arch',0xbfcace,[[501,851],[446,906],[10,1355],[-108,1504],[-251,1739],[-459,2077]]],
 ['dangsan','당산철교',1360,11,90,0,'rail',0x79ab9c,[[765,921],[713,1096],[673,1168],[-16,2168]]],
 ['seogang','서강대교',1320,29,150,6,'arch',0xca5241,[[2442,950],[2396,1074],[1969,1890],[1652,2523]]],
 ['mapo','마포대교',1390,45.5,70,10,'beam',0x70a5a3,[[3445,1981],[3313,2085],[2341,2848]]],
 ['wonhyo','원효대교',1120,20,100,4,'beam',0xb7b6a6,[[4275,2768],[2849,3725]]],
 ['hanrail','한강철교',1113,31.2,61,0,'truss',0x658b8d,[[4675,3500],[3944,4334]]],
 ['hangang','한강대교',840.9,41.9,63.5,8,'bow',0x79a7a2,[[5125,3692],[4929,4111],[4850,4252],[4660,4585]]],
 ['dongjak','동작대교',960,28.6,80,6,'half',0x5b86b9,[[7044,4350],[6775,5627]]],
 ['bridge','반포대교',1070,25,45,6,'fountain',0x7c9baf,[[7958,3600],[8015,3974],[8182,4423],[8409,5008]]],
 ['hannam','한남대교',919,51.2,65,12,'beam',0x74948d,[[9417,2770],[9999,3557]]],
 ['dongho','동호대교',1220,20.4,80,4,'mixed',0xd68457,[[10111,1598],[10726,2714]]],
 ['seongsu','성수대교',1160,32,120,8,'under',0xd07546,[[11699,1406],[11633,1931],[11550,2559]]],
 ['yeongdong','영동대교',850,25,50,6,'beam',0x91a59c,[[13811,2266],[13585,2774],[13392,3228]]],
 ['cheongdam','청담대교',1211,27,90,6,'double',0x6e9690,[[14394,2708],[14091,3540],[14025,3650]]],
 ['jamsil','잠실대교',1280,35,40,8,'beam',0x85a69e,[[16328,2928],[16471,3176],[16933,3925],[16998,4036]]],
 ['jamsilrail','잠실철교',1235,18,50,1,'mixed',0x739f85,[[16976,2383],[17545,3500]]],
 ['olympicBridge','올림픽대교',1470,30,300,6,'stayed',0xe0e1d4,[[17401,1972],[17565,2171],[18143,2881]]],
 ['cheonho','천호대교',1150,25.6,50,6,'beam',0x76a49c,[[17982,1198],[19064,1597]]],
 ['gwangjin','광진교',1056,20,66,2,'park',0x82a785,[[18140,1005],[18959,1320],[19149,1390]]],
 ['amsa','구리암사대교',1133,33,180,6,'arch',0x7396b4,[[19852,-2003],[20502,-1076]]],
 ['godeok','고덕토평대교',1725,28.6,540,6,'stayed',0xe8e6d9,[[20936,-2500],[21445,-2044],[22057,-1475],[22222,-1320]]],
 ['gangdong','강동대교',1126,40,125,8,'beam',0x7ca8aa,[[22529,-2897],[23150,-1955]]]
]

import {path} from './path.js'
import {at} from './metro-grid.js'
// KICT 2026 bridge register, continuous spans on the corresponding roadway.
// The centre-lines also cover approaches, so omit entries with different extents.
const spans={gimpoBridge:35,haengju:24,gayang:30,mapo:26,dongjak:19,bridge:49,dongho:24,
 seongsu:21,yeongdong:23,jamsil:32,jamsilrail:26,cheonho:33,amsa:15,godeok:10,gangdong:13}
// Approach elevations from city terrain. Clearance between banks is illustrative.
const banks=[
 [20,14],[14,17],[10,13],[17,11],[14,15],[21,29],[19,22],[18,20],[13,23],[16,19],
 [19,19],[14,23],[17,19],[16,20],[22,23],[35,18],[21,22],[25,26],[24,26],[19,28],
 [20,25],[29,28],[22,21],[14,23],[25,22],[23,23],[22,31],[18,26],[28,26]
]
export const riverSites=crossings.map(([id,name,length,deckWidth,span,lanes,structure,tint,points],i)=>{
 const line=path(points),[x,z]=line.at(line.length*.5)
 const [a,b]=banks[i]
 const deck=id==='bridge'?22:structure==='double'?26:id==='hangang'?24:id==='worldcup'?27:Math.max(20,(a+b)/2+2)
 function altitude(t){
  const u=Math.min(t,line.length-t),v=Math.max(0,1-u/Math.min(line.length*.25,265))
  return deck+(t<line.length/2?a+.35-deck:b+.35-deck)*v
 }
 const top=({worldcup:100,olympicBridge:88,godeok:152,haengju:51})[id]
 const width=Math.ceil(line.length+130)
 return {id,name:id==='bridge'?'반포대교 달빛무지개분수':name,alias:'한강 교량 다리 '+(id==='bridge'?'잠수교':id==='hanrail'?'한강철도교':''),
  x,z,line,length,points,deckWidth,span,spans:spans[id],structure,lanes,tint,altitude,top,layer:'roads',tile:at(x,z).id,
  width,frame:width*.76,height:top||28,ground:5,angle:0,rows:{}}
})

import {inside} from './geography.js'
import data from './tour-buildings.json' with {type:'json'}
import {gangnamOrigin} from './city-sites.js'

const names={
 cityhall:'서울특별시청 서울광장',folk:'경복궁',mmca:'MMCA',cathedral:'명동성당 천주교',
 saemoon:'예배당',sema:'서울시립미술관 본관',jeongdong:'정동극장',dusan:'두타 두산타워',
 hyundai:'현대백화점 여의도',fki:'전경련회관 한경협',conf:'전경련회관',hybe:'HYBE 용산트레이드센터',
 ifc1:'원 IFC',ifc2:'투 IFC',ifc3:'쓰리 IFC',gt:'지티타워 GT Tower',gfc:'GFC',
 trade:'한국무역센터 무역회관',asem:'ASEM',sm:'SM엔터테인먼트 D타워 서울숲',jamsilmain:'잠실종합운동장',
 gangkyobo:'교보문고 신논현',kyobo:'교보문고 광화문',seoul:'서울역 KTX',lotteWorld:'롯데호텔 월드',ad:'광고박물관'
}
const civic=new Set('cityhall folk sejong mmca history saemoon jogye insa cathedral sema jeongdong myong cityAnnex stream cheong jang quad art free hongart design blue war yongsan seoul bon beop concert jamsilmain ad dmuseum lgart mapo'.split(' '))
export const tourSites=data.map(s=>{
 const key=s.id.slice(5)
 // Lotte World has two register entries on a single city footprint.
 const hotelHeight=key==='lotteWorld'?128.65:undefined
 return {...s,hotelHeight,alias:['서울 가상 투어',s.area,s.address,names[key]||''].join(' '),
  width:Math.ceil(Math.hypot(s.w,s.d))+4,frame:Math.max(s.w,s.d)+8,
  layer:civic.has(key)?'other':'business'}
})
// Independent Gangnam viewer uses a different survey origin and building indices.
const localRows={'tour-gt':160,'tour-gangkyobo':129,'tour-gfc':3896}
export const gangnamTour=tourSites.filter(s=>localRows[s.id]).map(s=>({...s,tile:'gangnam',
 x:s.x-gangnamOrigin[0],z:s.z-gangnamOrigin[1],rows:{gangnam:[localRows[s.id]]}}))

// The map and the catalogue use the same approach angle and frame.
export function tourPose(s,aspect){
 const h=s.hotelHeight||s.height
 const key=s.id.slice(5)
 const facing={cathedral:-1.88,cityhall:.12,saemoon:.65,sema:3.45,folk:.8,sejong:1.93,war:.19,
  kyobo:-1.2,kpost:-1.5,cheong:-1.45,tower8:2.6,conf:1.4,ifc2:-1.7,hyundai:.18,asem:1.2,
  avenue:2.6,ad:1.45,dmuseum:.21,sbs:2.71,jtbc:1.83,dmc:-.35,lotteWorld:.51}
 const elevation={cathedral:.53,sejong:.45,folk:.42,kpost:.91,cheong:.95,conf:.92,saemoon:.79,
  kyobo:.77,ifc2:.715,tower8:.86,ad:.76,dmc:.85,jtbc:.8,sbs:.85,avenue:.88,dmuseum:.8}
 return {x:s.x,z:s.z,a:facing[key]??(.42-s.angle*Math.PI/180),e:elevation[key]??(h>105?.51:.67),
  y:s.ground+h*.46,span:Math.max(s.width*1.32,(h*.95+s.width*.58)*1.32*aspect)}
}

// Parts of the radar elevation raster intersect the arena floor or the indoor
// park roof. Limit only high returns inside these two municipal outlines.
// In particular both halves of the stadium use the same elevation at x=15000.
export function prepareTourSites(q,d){
 const n=d.terrain.length-1
 for(const s of tourSites){
  if(!s.rows[q.id]||!['stadium','resort'].includes(s.tour))continue
  const t=s.angle*Math.PI/180,c=Math.cos(t),sn=Math.sin(t)
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
   const x=q.x-1000+i*2000/n-s.x,z=q.z-1000+j*2000/n-s.z
   if(Math.abs(x)>s.width/2||Math.abs(z)>s.width/2||d.terrain[j][i]<=s.ground)continue
   if(inside([x*c+z*sn,z*c-x*sn],s.outline))d.terrain[j][i]=s.ground
  }
 }
}

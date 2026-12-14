import {diningPiers} from './river-dining.js'
// Survey tile centres, metres east/south of Mangwon. Positions of floating
// exhibits and gangways follow this map's waterline, not a live mooring plan.
export const waterfront=[]
function place(id,name,tile,x,z,ground,height,width,angle,rows,alias){
 waterfront.push({id,name,tile,x,z,ground,height,width,angle,rows:rows.length?{[tile]:rows}:{},alias:'한강 '+alias,layer:'other',waterfront:true})
}
place('shipPark','서울함공원','c',-535,268,6,28,156,39,[],'망원 망원한강공원 서울함 공원')
place('marina','서울마리나','s',714,2263,5.5,23,158,10,[1726],'여의도 요트 선착장')
place('waterStage','여의도 물빛무대','se',2162,2545,5,15,76,25,[],'여의도한강공원 수상무대')
place('yeouidoPier','여의도 유람선 선착장','x2z2',3084,3260,5,14,86,47,[1813],'이랜드크루즈 한강투어 여의도한강공원 2터미널')
place('yeouidoSouth','여의도 제1선착장','x2z2',3138,3356,5,13,80,47,[1736],'이랜드크루즈 유람선 1터미널')
place('nodeulHall','노들섬 라이브하우스','x2z2',4831,4141,17,19,168,25,[248],'노들섬 복합문화공간 노들서가')
place('waveArt','서울웨이브아트센터','x5z2',9148,4053,5,15,84,-45,[1162],'잠원한강공원 서울웨이브 수상 미술관')
place('worm','뚝섬 자벌레','x7z1',14318,2731,17,17,232,0,[3916],'뚝섬한강공원 서울생각마루 한강이야기전시관')
place('jamsilPier','잠실 유람선 선착장','x8z2',15740,4044,5,11,90,0,[],'잠실한강공원 유람선')

waterfront.push(...diningPiers)

// Clear generated scatter inside exhibition and performance areas only.
export function clearWaterfront(q,d){
 for(const s of waterfront){
  if(s.floating||s.tile!==q.id)continue
  const a=s.angle*Math.PI/180,c=Math.cos(a),t=Math.sin(a)
  let tree=0
  d.trees=d.trees.filter(point=>{
   const [u,v]=point
   const dx=u+q.x-s.x,dz=v+q.z-s.z
   const x=dx*c+dz*t,z=dz*c-dx*t
   if(s.id==='shipPark'&&Math.abs(x)<=38&&Math.abs(z+41)<=16){
    // Keep the park canopy in two rows behind the entrance.
    const a=tree%12*7-38.5,b=-62-8*Math.floor(tree++/12)
    point[0]=s.x-q.x+a*c-b*t;point[1]=s.z-q.z+a*t+b*c
   }
   if(s.id==='nodeulHall')return Math.abs(x)>52||Math.abs(z)>58
   if(s.id.endsWith('Pier')||s.id==='yeouidoSouth')return Math.abs(x+8)>6||z<0||z>68
   return true
  })
 }
}

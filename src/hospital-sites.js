import blocks from './hospitals.json' with {type:'json'}

// Institution names and aliases are separate from the model IDs and building uses.
const institutions={
 asan:['서울아산병원','송파구 올림픽로43길 88','아산병원 아산의료원'],
 snu:['서울대학교병원','종로구 대학로 101','서울대병원 서울대학병원 연건 서울대어린이병원 서울대암병원'],
 mary:['가톨릭대학교 서울성모병원','서초구 반포대로 222','가톨릭대 서울성모 반포성모병원'],
 smc:['삼성서울병원','강남구 일원로 81','삼성병원 삼성암병원'],
 sev:['세브란스병원(신촌)','서대문구 연세로 50-1','신촌세브란스병원 연세대병원 연세의료원'],
 gs:['강남세브란스병원','강남구 언주로 211','영동세브란스병원'],
 guro:['고려대학교 구로병원','구로구 구로동로 148','고대구로병원 고려대구로병원'],
 ku:['건국대학교병원','광진구 능동로 120-1','건대병원 건국대병원'],
 cau:['중앙대학교병원','동작구 흑석로 102','중대병원 중앙대병원'],
 ewha:['이대목동병원','양천구 안양천로 1071','이화여자대학교 의과대학 부속 목동병원 이화의료원'],
 anam:['고려대학교 안암병원','성북구 고려대로 73','고대안암병원 고려대안암병원'],
 khu:['경희대학교병원','동대문구 경희대로 23','경희대병원 경희의료원'],
 hy:['한양대학교병원','성동구 왕십리로 222-1','한양대병원'],
 kbs:['강북삼성병원','종로구 새문안로 29','강북삼성'],
 sm:['서울의료원','중랑구 신내로 156','서울특별시 서울의료원',true],
 brm:['보라매병원','동작구 보라매로5길 20','서울특별시 보라매병원',true],
 sn:['서울특별시 서남병원','양천구 신정이펜1로 20','서울시 서남병원',true]
}

const upgrades=new Map(blocks.filter(s=>!s.rows).map(s=>[s.id,s]))
export const withHospital=s=>upgrades.has(s.id)?{...s,...upgrades.get(s.id)}:s
export const hospitalSites=blocks.filter(s=>s.rows).map(s=>({
 ...s,width:Math.ceil(Math.hypot(s.w,s.d))+10,frame:s.w+8,address:institutions[s.hospital][1]
}))

// Use only visible borough members. A clipped-out building must not move the camera.
export function hospitalPlaces(models){
 const groups=new Map()
 for(const s of models)if(s.hospital){
  if(!groups.has(s.hospital))groups.set(s.hospital,[])
  groups.get(s.hospital).push(s)
 }
 return Array.from(groups,([hospital,buildings])=>{
  const [name,address,aka,municipal=false]=institutions[hospital]
  const kind=municipal?'시립병원':'상급종합병원'
  const alias=[aka,address,kind,municipal?'공공병원':'',...buildings.flatMap(s=>[s.name,s.legacyName||''])].join(' ')
  const extent=axis=>[Math.min(...buildings.map(s=>s[axis]-s.width/2)),Math.max(...buildings.map(s=>s[axis]+s.width/2))]
  const [l,r]=extent('x'),[n,b]=extent('z')
  const y=Math.max(...buildings.map(s=>s.ground+s.height*.45))
  return {hospital,name,address,alias,municipal,detail:address.split(' ')[0]+' · '+kind,
   x:(l+r)/2,z:(n+b)/2,y,ground:y,span:Math.max(r-l,b-n),site:buildings[0],poi:true,region:'병원'}
 }).sort((a,b)=>a.name.localeCompare(b.name,'ko'))
}

export const hospitalTerms=['대형병원','상급종합병원','시립병원','공공병원']
export function hospitalMatches(places,text){
 return places.filter(q=>q.hospital&&(!text||text==='병원'||text==='대형병원'||
  (q.name+' '+q.alias).replace(/\s/g,'').toLowerCase().includes(text)))
}

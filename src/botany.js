// Seasonal palettes and dimensions are illustrative. The species and points come from Seoul.
export const species={
 '양버즘나무':['높고 둥근 수관',2.5,2.6,1.55,5.4,0xa5bf61,0x598445,0xaf7234,0xbdc1b0],
 '느티나무':['넓은 부채꼴',2.45,1.65,2.1,5.2,0x78ad4d,0x397749,0xd56530,0x9aa5ac],
 '은행나무':['곧은 원뿔형',1.55,2.5,1.04,5.35,0xb8d858,0x80a33f,0xffcc1b,0xc8c7b6],
 '이팝나무':['흰 꽃이 피는 타원형',1.9,2,1.3,4.7,0xf2f1ce,0x407f5c,0xb69e3c,0xcbd4ce],
 '벚나무류':['분홍빛의 낮고 넓은 수관',2,1.62,1.9,4.45,0xffbdcf,0x73a45b,0xce5949,0xe1d7d3],
 '회화나무':['가지 사이가 열린 수관',1.85,2.05,2.25,5.6,0x80b774,0x426f3d,0xcda33a,0xa8b1ae],
 '복자기':['작고 둥근 수관',1.45,1.7,1.16,4.45,0x9fbd61,0x628439,0xbe352a,0xcebbb8],
 '기타':['미분류',1.95,2,1.4,4.9,0x799e4c,0x477946,0xb88b4a,0xb2bfc2]
}
export function streetIndex(rows,canopy){
 const index=new Map()
 rows.forEach(([x,z,name],i)=>{
  if(!index.has(name))index.set(name,{count:0,candidates:[]})
  const record=index.get(name)
  record.count++
  if((canopy[i]??6)>=3&&Math.max(Math.abs(x),Math.abs(z))<965)record.candidates.push(rows[i])
 })
 for(const {candidates} of index.values()){
  const distance=([x,z])=>Math.hypot(x-584,z+81)
  candidates.sort((a,b)=>distance(a)-distance(b))
 }
 return index
}
export const seasonalSwatches=name=>species[name].slice(5).map(c=>'#'+c.toString(16).padStart(6,'0'))

export const marketAxis=[[264,-6],[248,-70],[219,-177],[185,-315],[171,-351],[143,-405]]
export function exitStops(guide){
 return ['1','2'].map((n,i)=>{
  const [,name,x,z]=guide.find(([kind,name])=>kind==='교통'&&name==='망원역 '+n+'번 출구')
  return [name,x,z,i?40:43,i?1.55:-1.3]
 })
}
export const tourSpan=(w,width,height)=>Math.max(w,width/height*(w===500?343:w*.58))

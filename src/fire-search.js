// These two official points could not be tied to a current building outline.
export const firePoints=[
 ['장위119안전센터','성북소방서','성북구 한천로 640',13538.95,-6908.8],
 ['가락119안전센터','송파소방서','송파구 양재대로 932',17927.93,6735]
].map(([name,related,address,x,z])=>({name,related,address,x,z,poi:true,approximate:true,
 region:'서울시 자료상 위치 · 건물 미확인',alias:related+' '+address+' 서울 '+name.replace('119','')}))

export function fireMatches(places,query,filter='all'){
 const tokens=query.trim().normalize('NFC').split(/\s+/)
 const centers=filter==='center'
 const items=[]
 for(const q of places.filter(p=>p.site?.fire).concat(firePoints)){
  const s=q.site||q
  if(filter==='hq'&&!s.hq)continue
  const text=(s.name+' '+s.alias+' '+(s.hq?'본서':'')).replace(/\s/g,'')
  if(!tokens.every(t=>text.includes(t)))continue
  // Every headquarters in the inventory also houses a named 119 centre.
  const shared=s.hq&&centers
  const name=shared?s.related:q.name
  const detail=shared?s.name:s.hq?'본서 · '+s.related:s.related
  items.push({...q,name,detail,address:s.address+(q.approximate?' · 건물 미확인':'')})
 }
 const rank=q=>(q.site?.hq&&!centers?0:2)+(q.site?.province==='경기'?1:0)
 return items.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name,'ko'))
}

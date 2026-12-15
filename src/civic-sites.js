import data from './civic.json' with {type:'json'}
import {streetFacing} from './street-facing.js'

function aliases(s){
 const name=s.name.split(' · ')[0].replace(/제(?=\d)/g,'').replaceAll('·','')
 const office=name.replace(/(주민센터|행정복지센터|사무소)$/,'')
 const variants=s.civic==='office'?[office+'사무소',office+'주민센터',office+'행정복지센터','동사무소 주민센터 행정복지센터']:
  [name.replace(/^서울/,''),s.related.replace(/^서울/,'')]
 return [s.address,s.province,s.related,name,...variants].join(' ')
}

const palette={patrol:'ice',police:'silver',office:'cream'}
export const civicSites=data.buildings.map(s=>({...s,...streetFacing(s),localSite:true,
 palette:palette[s.civic],alias:aliases(s)}))
const hosts=new Map(civicSites.map(s=>[s.id,s]))
export const civicPoints=data.points.map(p=>{
 const site=hosts.get(p.host)
 const region=site?'공동 청사 · '+site.name:p.reason==='shared'?'기존 건물 유지':p.reason==='nearby'?'인근 위치':'청사 윤곽 미확인'
 return {...p,site,x:site?.x??p.x,z:site?.z??p.z,poi:true,region,alias:aliases(p)}
})

export const civicLabels={police:'경찰서',patrol:'지구대·파출소',office:'주민센터'}
export function civicCategory(term){
 if(term==='경찰서')return 'police'
 if(['지구대','파출소','지구대·파출소','지구대파출소'].includes(term))return 'patrol'
 if(['주민센터','동사무소','행정복지센터'].includes(term))return 'office'
 return ''
}

export function civicMatches(places,category,query,filter=''){
 const words=query.normalize('NFC').trim().split(/\s+/)
 const matches=[]
 for(const q of places.filter(p=>p.site?.civic===category).concat(civicPoints.filter(p=>p.civic===category))){
  const s=q.civic?q:q.site
  if(filter&&!s.name.includes(filter))continue
  const text=(s.name+s.alias).replace(/\s/g,'')
  if(!words.every(w=>text.includes(w)))continue
  const detail=[s.province,s.related,q.civic&&q.region].filter(Boolean).join(' · ')
  matches.push({...q,address:s.address,province:s.province,detail})
 }
 return matches.sort((a,b)=>Number(b.province==='서울')-Number(a.province==='서울')||a.name.localeCompare(b.name,'ko'))
}

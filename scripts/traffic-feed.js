// One-shot producer. Publish only the output JSON, independently of Pages.
import {writeFileSync,renameSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import details from './road-details.json' with {type:'json'}

export function parseSpeed(xml,id){
 const row=xml.match(/<row>([\s\S]*?)<\/row>/)?.[1]
 if(!xml.includes('<CODE>INFO-000</CODE>')||!row?.includes('<link_id>'+id+'</link_id>'))return
 const raw=row.match(/<prcs_spd>(\d+(?:\.\d+)?)<\/prcs_spd>/)?.[1]
 if(Number(raw)<=130)return Number(raw)
}

async function run(){
 const sample=process.argv.includes('--sample')
 const ids=sample?['1220003800']:[...new Set((process.env.TOPIS_LINKS||'').split(',').filter(Boolean))]
 const allowed=new Set(Object.values(details).flatMap(([d])=>Object.values(d).flatMap(r=>r.slice(2))))
 if(!ids.length||ids.length>30||ids.some(id=>!/^\d{10}$/.test(id)||!allowed.has(id)))throw Error('Set TOPIS_LINKS to 1–30 mapped IDs')
 const key=sample?'sample':process.env.SEOUL_OPEN_API_KEY
 if(!key||!sample&&process.env.TOPIS_ALLOW_HTTP!=='1')throw Error('Official HTTP API requires explicit opt-in and a server-side Seoul key')
 const kmh={},fetchedAt=Date.now()
 for(const id of ids){
  try{
   const url='http://openapi.seoul.go.kr:8088/'+encodeURIComponent(key)+'/xml/TrafficInfo/1/5/'+id
   const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(4500)})
   if(r.ok){
    const v=parseSpeed(await r.text(),id)
    if(v!==undefined)kmh[id]=v
   }
  }catch{/* Errors can contain a credential-bearing URL. */}
 }
 if(!Object.keys(kmh).length)throw Error('No validated observations')
 const file=sample?'traffic-sample.json':'traffic.json'
 writeFileSync(file+'.tmp',JSON.stringify({fetchedAt,kmh,sample}))
 renameSync(file+'.tmp',file)
 console.log(file,Object.keys(kmh).length)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await run()

import {readFileSync} from 'node:fs'
import {regions} from '../src/regions.js'
import {gangnamOrigin} from '../src/city-sites.js'

// Keep the full ledger out of the viewer. Each tile only loads its own rows.
const origins=new Map(regions.map(q=>[q.id,[q.x,q.z]]))
origins.set('gangnam',gangnamOrigin)
const data=new Map()
const [keys,...rows]=readFileSync('scripts/apartments.tsv','utf8').trimEnd().split('\n').map(line=>line.split('\t'))
for(const cols of rows){
 const r=Object.fromEntries(keys.map((k,i)=>[k,cols[i]]))
 function attach(refs,shape){
  const [y,base,u,v,radius,angle,outline]=JSON.parse(shape)
  for(const [order,ref] of refs.entries()){
   const [t,i]=ref.split(':'),[x,z]=origins.get(t)
   if(!data.has(t))data.set(t,{})
   const tile=data.get(t)
   if(tile[i])throw Error('Duplicate apartment '+ref)
   const unit=/^\d+$/.test(r.unit)?r.unit+'동':r.unit
   const label=[r.name||r.address||'공동주택',unit].filter(Boolean).join(' ')
   tile[i]={id:'apt-'+r.object,label,f:+r.floors,h:+r.height,source:r.source,
    profile:r.profile,y,base,x:+(u-x).toFixed(2),z:+(v-z).toFixed(2),radius,angle}
   if(order)tile[i].fragment=true
   else if(outline)tile[i].outline=outline.map(([a,b])=>[+(a-x).toFixed(2),+(b-z).toFixed(2)])
  }
 }
 attach(r.rows.split(','),r.shape)
 if(r.solo!=='-')attach(r.gangnam.split(',').map(i=>'gangnam:'+i),r.solo)
}
export function apartments(tile,d){
 const selected=data.get(tile)
 if(!selected)return
 for(const i of Object.keys(selected))if(!d.buildings[i])throw Error('Missing apartment '+tile+':'+i)
 d.apartments=selected
}

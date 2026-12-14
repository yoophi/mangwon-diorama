import {lines} from './subway-lines.js'
import {stationData} from './subway-data.js'

const byId=new Map()
export const stations=stationData.map(([ids,base,x,z])=>{
 const name=base==='서울역'?base:base+'역'
 const station={railId:ids[0],name,x,z,poi:true,lines:[],alias:base==='이수'?'총신대입구역':''}
 for(const id of ids)byId.set(id,station)
 return station
})
export const routes=lines.map(line=>{
 const paths=line.paths.map(path=>path.map(id=>byId.get(id)))
 for(const station of new Set(paths.flat()))station.lines.push(line)
 return {...line,paths}
})
for(const station of stations)station.region=station.lines.map(l=>l.name).join(' · ')
const names=new Set(stations.map(s=>s.name))
export const nonStation=q=>!names.has(q.name)

function textColor(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return r*.2126+g*.7152+b*.0722>.179?'#091614':'white'
}
export function stationLabel(button,q){
 button.classList.add('station')
 button.title=q.name+' · '+q.region
 button.setAttribute('aria-label',button.title)
 for(const line of q.lines){
  const badge=document.createElement('span')
  badge.style.backgroundColor=line.color
  badge.style.color=textColor(line.color)
  badge.textContent=line.badge
  button.append(badge)
 }
 button.append(q.name)
}

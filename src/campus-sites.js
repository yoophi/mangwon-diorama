import {inside,elevation} from './geography.js'
import {meters} from './heights.js'

// Dimensions and evidence levels in docs/CAMPUSES.md. A plan anchor + area
// guards identity independently of municipal row order. Coordinates are local.
export const halls=[
 {id:'hongik-hongmun',kind:'gate',site:'w216908773',tile:'e',anchor:[-107,296],area:3577,
  name:'홍문관',floors:16,height:45,note:'준공 보도 높이 45 m · 통로 높이는 추정',
  url:'https://news.sbs.co.kr/news/endPage.do?news_id=N1000196309'},
 {id:'yonsei-underwood',kind:'underwood',site:'r18619603',tile:'x2z-1',anchor:[-887,757],area:750,
  name:'언더우드관',floors:3,height:10.5,note:'지상 3층 · 중앙탑 5층 · 국가유산청 A1009 비례 추정',
  url:'https://digital.khs.go.kr/record/recordDetailDwg.do?ichDataUid=13897468805333909157&bizId=BIZ201300002321&pageSe=bizDetail'},
 {id:'korea-main',kind:'korea',site:'w26253960',tile:'x6z-2',anchor:[-617,190],area:1021,
  name:'고려대학교 본관',floors:3,height:13.3,note:'지상 3층 · 중앙탑 6층 · 국가유산청 A-108 비례 추정',
  url:'https://digital.khs.go.kr/record/recordDetailDwg.do?ichDataUid=13897468811756909662&bizId=BIZ201100002089&pageSe=bizDetail'},
 {id:'khu-main',kind:'portico',site:'w326871536',tile:'x7z-2',anchor:[-905,-660],area:1588,
  name:'경희대학교 본관',floors:4,height:18.2,note:'경희대 동문회보 기록 4층 · 18.2 m · 박공 세부는 추정',
  url:'https://www.khua.or.kr/data/file/magazine/3534908345_w9PBT1m6_1aed15b975d1888b808b0612be0cab134ed363c1.pdf#page=17'},
 {id:'sogang-main',kind:'hall',site:'w224132976',tile:'x2z0',anchor:[-778,458],area:1468,
  name:'서강대학교 본관',floors:4,note:'개교 당시 4층 기록 기준 · 현재 높이와 외관은 추정',
  url:'https://pr.sogang.ac.kr/front/boardview.do?bbsConfigFK=262&pkid=854262'},
 {id:'ewha-ecc',kind:'ecc',tile:'x2z0',name:'이화캠퍼스복합단지 ECC',note:'중앙 계곡 폭 20 m · 지상부 경사는 추정',
  url:'https://cms.ewha.ac.kr/user/ewhaalum/ebook/pdf/137.pdf#page=28'}
]
export function hallFor(site,tile,p){
 return halls.find(h=>h.site===site&&h.tile===tile&&inside(h.anchor,p)&&
  Math.abs(Math.abs(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-z*u},0))/2-h.area)<2)
}

// Split a steep footprint along a straight contour only if the cut produces
// two simple rings. Keep one owner for picking, filtering and shadows.
export function clipWing(p,value){
 const out=[]
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],u=value(a),v=value(b)
  if(u>=0)out.push(a)
  if(u*v<0)out.push(a.map((x,k)=>x+(b[k]-x)*u/(u-v)))
 }
 return out
}
function bounds(p){
 const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
 return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]
}
function grade(p,terrain,height){
 const [l,n,r,s]=bounds(p),at=([x,z])=>elevation(terrain,x,z)
 const corners=p.map(at),samples=[...corners]
 const step=2000/(terrain.length-1)
 for(let x=Math.ceil(l/step)*step;x<=r;x+=step)for(let z=Math.ceil(n/step)*step;z<=s;z+=step)
  if(inside([x,z],p))samples.push(at([x,z]))
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],count=Math.ceil(Math.hypot(u-x,v-z)/4)
  for(let j=1;j<count;j++)samples.push(at([x+(u-x)*j/count,z+(v-z)*j/count]))
 }
 const y=corners.reduce((a,b)=>a+b)/corners.length,high=Math.max(...samples)
 return {y:Math.max(y,high+1.8-height),base:Math.min(...samples)-1,high,mean:y}
}
export function campusPlacement(row,terrain){
 const p=row[0],meta=row[6],height=meters(row)
 const {y,base,mean,high}=grade(p,terrain,height)
 Object.assign(meta,{y:meta.kind==='ecc'?mean:y,base,height})
 if(meta.kind||high<mean+height-1.8)return
 const [l,n,r,s]=bounds(p)
 let best=0
 for(const [k,start,end] of [[0,l,r],[1,n,s]])for(const t of [.33,.5,.67]){
  if(end-start<22)continue
  const cut=q=>q[k]-start-t*(end-start)
  if(p.some(q=>Math.abs(cut(q))<.1)||p.filter((q,i)=>cut(q)*cut(p[(i+1)%p.length])<0).length!==2)continue
  const wings=[1,-1].map(sign=>{
   const ring=clipWing(p,q=>sign*cut(q))
   const {y,base}=grade(ring,terrain,height)
   return {p:ring,y,base}
  })
  const gain=y-(wings[0].y+wings[1].y)/2
  if(gain>Math.max(best,.8)&&Math.abs(wings[0].y-wings[1].y)>1.5){
   meta.wings=wings;best=gain
  }
 }
}

import trees from './protected-data.json' with {type:'json'}
import {profile} from './protected-species.js'

export const treePlaces=trees.map(tree=>{
 const {code,x,y,z,age,height,species,district,area}=tree
 const historic=code==='자연유산33'
 const id=historic?'banghak':code.slice(1)
 const name=area+' '+species
 const title=district+' '+name
 const status=historic?'서울시 자연유산 · 옛 보호수':'보호수 '+code
 return {tree,x,z,y:y+height+1.5,name,title,status,hash:'#tree='+id,
  alias:[title,code,status,age+'년','보호수'+species,district+species].join(' ')}
}).sort((a,b)=>b.tree.age-a.tree.age||a.tree.code.localeCompare(b.tree.code,'ko'))

export function treePose(t,aspect){
 const {width}=profile(t)
 return {x:t.x,z:t.z,y:t.y+t.height*.5,e:.65,a:t.angle,
  span:Math.max(55,width*2.3,(t.height+width*.45)*1.55*aspect)}
}
export function treeDetails(q){
 const t=q.tree
 const width=t.crown??+profile(t).width.toFixed(1)
 const place=t.anchor?'서울시 좌표로 보정':t.shared?'공유 좌표':t.move?'위치 조정':'대장 좌표'
 const offset=t.move?' · '+t.move+' m 이동':''
 const date=t.code==='자연유산33'?'도봉구 안내':t.date+' 대장'
 return [q.title+' · '+t.age+'년',q.status,
  '높이 '+t.height+' m　둘레 '+t.girth+' m　수관 폭 '+width+' m'+(t.crown?'':' 추정'),
  date+' · '+place+offset]
}

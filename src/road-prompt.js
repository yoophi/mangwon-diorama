import {readNgii} from './ngii-roads.js'
import {at,left,right,north,south,dataVersion} from './metro-grid.js'

export const roadIssues=[
 '도로 연결·끊김','급경사·지면 높이','고가·교량·하부 도로','도로 위치·폭','차선·진행 방향',
 '횡단보도·신호등·분리대','도로 누락·중복','차량 이동','기타'
]
const kinds={motorway:'고속도로',trunk:'간선도로',primary:'주요 도로',secondary:'보조 간선도로',tertiary:'일반 도로',
 residential:'주택가 도로',living_street:'생활도로',service:'진입로',footway:'보도',path:'통행로',steps:'계단',
 cycleway:'자전거길',pedestrian:'보행자 도로',track:'작업로',unclassified:'일반 도로'}
const nameOf=(kind,name)=>name||(kind.endsWith('_link')?'연결로':kinds[kind]||'이름 없는 도로')
const metres=n=>n.toFixed(2)+' m'
const coords=({x,z})=>'x '+metres(x)+', z '+metres(z)

// A click near a boundary can be inside the width of a road owned by the
// neighbouring tile. Collect each tile once, including diagonal neighbours.
export function nearbyTiles({x,z}){
 if(!(x>=left&&x<=right&&z>=north&&z<=south))return []
 const result=new Set()
 for(const dx of [0,-32,32])for(const dz of [0,-32,32])result.add(at(x+dx,z+dz))
 return [...result]
}

const paths=new Set(['footway','pedestrian','steps','cycleway','path'])
export function roadCandidates(q,rows,point,tolerance,source='roads'){
 const out=[]
 for(const [i,[path,width,name,one,kind,osm,info,level]] of rows.entries()){
  let near
  for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],dx=path[j][0]-a,dz=path[j][1]-b
   const length2=dx*dx+dz*dz
   if(!length2)continue
   const t=Math.max(0,Math.min(1,((point.x-q.x-a)*dx+(point.z-q.z-b)*dz)/length2))
   const x=q.x+a+t*dx,z=q.z+b+t*dz
   const distance=Math.hypot(point.x-x,point.z-z)
   if(distance<=width/2+tolerance&&(!near||distance<near.distance))near={x,z,distance,j}
  }
  if(!near)continue
  const [lanes,forward,along,back]=info||[]
  const label=nameOf(kind,name)
  const details=[kind,'모델 폭 '+width+' m',one?'일방통행':'일방통행 표시 없음']
  const structure=source==='tunnels'?'지하 통로':source==='passages'?'건물 관통로':level>0?'교량·고가 L'+level:level===0?'하부 지상도로':''
  if(structure)details.push(structure)
  if(info?.[4]==='divided')details.push('분리차도 추정 단면')
  if(lanes)details.push(lanes+'차로'+(one?'':' (정방향 '+forward+' · 역방향 '+(lanes-forward)+')'))
  // A mapped pedestrian crossing often passes over the exact centre of a carriageway.
  const priority=near.distance>width/2?2:paths.has(kind)?1:0
  out.push({...near,source,priority,tile:q.id,i,label,osm,along,back,details:details.join(' · '),
   option:label+(structure?' · '+structure:'')+' · '+q.id+' #'+i+' · '+near.distance.toFixed(1)+' m'})
 }
 return out
}

export function ngiiCandidates(q,rows,links,point,tolerance){
 const mapped=rows.map(([path,w,name,one,kind])=>[path,w,name||'도로중심선',one,kind])
 return roadCandidates(q,mapped,point,tolerance,'ngii').map(hit=>{
  const [,,,,,n,,median,uid]=rows[hit.i]
  const [along,back,a,b]=links[uid]||[]
  const names=new Set([a?.[2],b?.[2]].filter(Boolean))
  const label=names.size===1?[...names][0]+' (후보)':hit.label
  const checked=a&&b&&!rows[hit.i][3]&&a[1]+b[1]===n
  const details=[hit.details,n+'차로',median==='CSU001'?'분리대 있음':'',uid,
   checked?'방향별 차로 후보 '+a[1]+' / '+b[1]:'',
   a||b?'국토부 링크 후보 '+[a?.[0],b?.[0]].filter(Boolean).join(' / '):''].filter(Boolean).join(' · ')
  return {...hit,uid,label,details,along,back,option:label+' · '+n+'차로 · '+hit.distance.toFixed(1)+' m'}
 })
}

export async function findRoads(point,metresPerPixel,signal,ngii=false){
 const tolerance=Math.max(2,Math.min(8,metresPerPixel*6))
 const groups=await Promise.allSettled(nearbyTiles(point).map(async q=>{
  if(ngii){
   const [rows,{links}]=await Promise.all([readNgii(q.id,signal),
    typeof NGII_ASSETS!=='undefined'&&!NGII_ASSETS.details?{links:{}}:readNgii('details/'+q.id,signal)])
   return ngiiCandidates(q,rows,links,point,tolerance)
  }
  const r=await fetch('metro-data/'+q.id+'-roads.bin'+dataVersion,{signal})
  if(!r.ok)throw Error('도로 자료 요청 실패')
  const rows=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
  if(Array.isArray(rows))return roadCandidates(q,rows,point,tolerance)
  return ['roads','tunnels','passages'].flatMap(key=>roadCandidates(q,rows[key],point,tolerance,key))
 }))
 const candidates=groups.flatMap(g=>g.value||[]).sort((a,b)=>a.priority-b.priority||a.distance-b.distance)
 const unique=ngii?[...new Map(candidates.map(c=>[c.uid,c])).values()]:candidates
 return {candidates:unique,incomplete:groups.some(g=>g.status==='rejected')}
}

export function roadPrompt(target,issue,request){
 const {point,pose,lod,surface,road,context}=target
 const lines=[
  '서울 가상 투어(seoul-tour)의 도로 오류를 재현하고 수정해 주세요.',
  '오류 유형 · '+issue,
  '제보 위치 · 구역 '+at(point.x,point.z).id+' · 월드 좌표 '+coords(point)+' · 모델 y '+metres(point.y),
  '선택 화면 LOD '+lod+' · '+(target.ngii?'?roads=ngii':'https://yoophi.github.io/seoul-tour/')+pose,
  '표시 상태 · '+surface+' · '+context
 ]
 if(road){
  const {tile,i,j,osm,along,back}=road
  lines.push('선택 도로 · '+road.label+' · '+road.details,
   road.uid?'국토지리정보원 N3L_A0020000 · UFID '+road.uid+' · '+tile:
   road.source&&road.source!=='roads'?'scripts/road-structures.json · '+tile+' · '+road.source+'['+i+']':
   '원본 '+(tile==='c'?'public/map.json':'public/tiles/'+tile+'.json')+' · roads['+i+']',
   '표시 선형 · 정점 ['+(j-1)+'] → ['+j+'] · 중심선 최근접점 '+coords(road)+' · 거리 '+metres(road.distance))
  if(osm)lines.push('OSM way '+osm)
  if(along||back)lines.push('TOPIS 링크 후보 · '+[along&&'정방향 '+along,back&&'역방향 '+back].filter(Boolean).join(' · '))
 }else lines.push('위치만 지정했습니다. 이 지점의 도로 누락 여부와 주변 구간을 먼저 확인하세요.')
 if(request.trim())lines.push('관찰 내용 및 요청 사항\n'+request.trim())
 lines.push('클릭 위치와 인접 구간을 대조해 대상을 확인하고, 원본 행 순서와 레이어를 유지하세요.',
  target.ngii?'국토지리정보원 도로중심선과 서울시 횡단보도·신호등 부착대의 위치, 차로 수, 구역 경계를 확인하세요.':
  'scripts/road-changes.json의 보정, 구역 경계 연결, 고가와 지상의 분리, 차선과 차량 이동을 점검하세요.',
  '서울 전체 지도와 구역 지도에서 확대 단계별로 확인하고 빌드와 테스트 결과를 보고해 주세요.')
 return lines.join('\n')
}

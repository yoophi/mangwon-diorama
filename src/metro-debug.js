import {levels as ids,thresholds,modelWidth,zoomLevel} from './metro-grid.js'
import {layerNames} from './model-layers.js'
import {seasons} from './map-ui.js'

const levels=[
 ['서울 전경','125 m 표고 격자와 분포 이미지'],
 ['시가지','2 km 구역별 단순 건물'],
 ['거리 윤곽','1 km 묶음 · 방향과 크기를 반영한 건물·수관'],
 ['건물','500 m 조각별 건물·도로·나무'],
 ['거리 상세','같은 조각에 외벽 장식·차선·이동체 추가']
]
const $=q=>document.querySelector(q)
const format=z=>Math.abs(z)<.005?'0.00':z.toFixed(2)
const degrees=r=>Math.round(r*180/Math.PI)
function status(s,layers){
 if(layers.rivers&&!layers.ground&&!layers.roads)return '하천 벡터 · 평면'
 if(s.disabled)return '레이어 꺼짐 · 추가 요청 없음'
 if(s.elevation)return '표고 모드 · 전경 지형만 사용'
 if(s.degraded)return '거리 윤곽 재시도 중 · 일부 시가지 표시'
 if(s.missing)return s.missing+'개 조각 재시도 중'
 if(!s.level)return '전경 표시 중 · 추가 모델 요청 없음'
 const unit=s.level===1.5||s.limited?'모델 묶음':s.level===1?'2 km 구역':'500 m 조각'
 const state=s.visible<s.wanted?'불러오는 중':s.queued||s.blending?'교체 중':s.wanted?'표시 완료':'화면 밖'
 const reason=s.limited?' · '+s.reason+'로 중심 우선':!layers.ground?' · 평면 도로':''
 return unit+' '+state+reason
}

export function debugPanel(update){
 const button=$('#debugSwitch'),panel=$('#debugPanel')
 button.onclick=()=>{
  panel.hidden=!panel.hidden
  button.setAttribute('aria-checked',String(!panel.hidden))
  if(panel.hidden){choice.value='0';update()}
  if(!panel.hidden){
   panel.scrollTop=0
   update()
  }
 }
 const choice=$('#forceLod')
 choice.onchange=update
 const forced=new URLSearchParams(location.search).get('lod')
 if(['1','1.5','2'].includes(forced)){
  panel.hidden=false;button.setAttribute('aria-checked','true');choice.value=forced
 }
 const rows=levels.map(([name,description],i)=>{
  const row=document.createElement('li')
  row.innerHTML='<strong>LOD '+ids[i]+' · '+name+'</strong><span></span><small>'+description+'</small>'
  $('#zoomLevels').append(row)
  return row
 })
 function set(id,text){
  const node=document.getElementById(id)
  if(node.textContent!==text)node.textContent=text
 }
 let lastWidth,lastHeight
 return (view,s,layers,grid,pins,environment,renderer,wet)=>{
  if(panel.hidden)return
  const {span,x,y,z,a,e}=view,w=innerWidth,h=innerHeight
  set('zoom','줌 '+format(zoomLevel(span,w,h)))
  if(!s)return
  if(w!==lastWidth||h!==lastHeight){
   lastWidth=w;lastHeight=h
   const limits=thresholds.map(m=>format(zoomLevel(m*modelWidth(w),w,h)))
   rows.forEach((row,i)=>{
    const range=i===0?limits[0]+' 이하':i===limits.length?limits.at(-1)+' 초과':limits[i-1]+' ~ '+limits[i]
    row.querySelector('span').textContent='줌 '+range
   })
  }
  // Use the renderer decision, including hysteresis, relief and cell limits.
  rows.forEach((row,i)=>row.setAttribute('aria-current',String(!s.disabled&&ids[i]===s.level)))
  set('lod',s.disabled?'':'LOD '+s.level+' · ')
  set('quality',s.disabled?'레이어 꺼짐':s.elevation?'서울 표고':levels[ids.indexOf(s.level)][0])
  set('loadStatus',status(s,layers)+(s.fallback?' · 이전 모델 '+s.fallback+'칸 유지':''))
  set('loadCounts',s.visible+' / '+s.wanted+'개')
  set('warmCounts',s.preloaded+' / '+s.near+'개')
  set('cellCounts',s.counts.join(' / ')+'칸')
  set('changing',s.queued+' / '+s.blending+'칸')
  set('jobs',s.busy+' / '+s.workerLimit+'개')
  set('cacheSize',s.cached+'개 · '+s.used.toFixed(1)+' MiB')
  set('resolution',(span/w).toFixed(2)+' / '+(span/modelWidth(w)).toFixed(2)+' m/px')
  set('cameraInfo',Math.round(span)+' m · '+((degrees(a)%360+360)%360)+'° · '+degrees(e)+'°')
  set('viewportSize',w+' × '+h+' · '+renderer.getPixelRatio()+'×')
  set('cameraTarget',[x,s.elevation||layers.ground?y:0,z].map(Math.round).join(' / ')+' m')
  set('cellLimit',s.maxCells+'개')
  set('warmLimit',s.nearLimit+'개')
  set('cacheLimit',s.cap+' MiB')
  set('waterMode',!wet?'비활성':span/w>=4.2?'강변 색상':'물결 · 윤슬')
  set('sunTime',seasons[environment.quarter]+' · '+$('#timeLabel').textContent)
  set('overlays',[grid&&'구역선',pins&&'라벨',s.elevation&&'표고'].filter(Boolean).join(', ')||'없음')
  set('enabledLayers',Object.keys(layerNames).filter(k=>layers[k]).map(k=>layerNames[k]).concat(layers.rivers?['하천']:[]).join(', ')||'없음')
 }
}

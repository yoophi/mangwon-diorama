p='src/main.js'
s="import {meters,heightText} from './heights.js'\n"+open(p).read()
s=s.replace('for(const [p,f,k] of D.buildings){','''const ends=[],firstFace=idx.length/3
for(const house of D.buildings){
 const [p,floors,k,height]=house,f=floors||2''').replace('b=y+f*3.18+.5','b=y+meters(house)-.32').replace('wall(u,v,b,b+.42','wall(u,v,b,b+.32').replace('if(rand()<.84)','ends.push(idx.length/3)\n if(!height&&l>8&&rand()<.7)').replace('if(rand()<.65)','if(!height&&l>10&&rand()<.4)').replace('geo.computeVertexNormals();mesh(geo,cityMat)','geo.computeVertexNormals();const city=mesh(geo,cityMat)')
for start,end in [(' if(t<60)for',' if(t===0'),('for(let x=-566;','blocks.instanceMatrix'),('for(const [u,v,w] of [[-3.7','// Covered market')]:
 s=s[:s.index(start)]+s[s.index(end,s.index(start)):]
s=s.replace('landScene.add(new T.Mesh(ground,new T.MeshBasicMaterial({map:tex})))',"""const zoning=await new T.TextureLoader().loadAsync('./land.webp')
zoning.colorSpace=T.SRGBColorSpace;zoning.anisotropy=8
landScene.add(new T.Mesh(ground,new T.MeshBasicMaterial({map:zoning})))""")
s=s.replace("cv.onpointerup=e=>{","""const ray=new T.Raycaster()
function describe(e){
 if(relief||!map.hidden||span()>880)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=ray.intersectObject(city,false)[0]
 if(!hit||hit.faceIndex<firstFace)return
 const i=ends.findIndex(end=>hit.faceIndex<end),b=D.buildings[i],card=$('#localInfo')
 const names=shops.filter(s=>s.index===i).map(s=>s.name)
 card.replaceChildren()
 const putText=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;card.append(el);return el}
 const dismiss=putText('button','×');dismiss.id='dismiss';dismiss.ariaLabel='닫기';dismiss.onclick=()=>card.hidden=true
 putText('b',names.join(' · ')||b[4]||'건물 정보')
 putText('span',heightText(b));putText('small',b[2]||'구조 미상')
 const a=putText('a',b[3]?'서울시 건축물대장':'서울도시공간포털 · 외곽선')
 a.href=b[3]?'https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do':'https://urban.seoul.go.kr/view/map/main.html'
 a.target='_blank';card.hidden=false
}
cv.onpointerup=e=>{""").replace(" if(p&&!p.moved&&e.pointerType", " if(p&&!p.moved&&!p.pan&&!pointers.size)describe(e)\n if(p&&!p.moved&&e.pointerType")
s=s[:s.index('지도 건물 4,346')]+'''<a href="https://urban.seoul.go.kr/view/map/main.html" target="_blank">서울시 건물 외곽선</a> 5,816개를 <a href="https://www.data.go.kr/data/15162460/fileData.do" target="_blank">마포구 지적도</a>와 비교했습니다. 3,178개는 <a href="https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do" target="_blank">건축물대장</a> 높이입니다. 나머지는 층당 3.18 m에 0.5 m를 더했고 층수 미상 214개는 2층을 가정했습니다. 확대 후 건물을 누르면 확인할 수 있습니다. 표고는 약 15.6 m 간격의 보간값입니다. '''+s[s.index('출구와 아케이드'):]
open(p,'w').write(s)
p='src/local.js'
s="import {meters,heightText} from './heights.js'\n"+open(p).read().replace(" · 모형 높이 '+Math.round(D.buildings[s.index][1]*3.18+.5)+' m"," · '+heightText(D.buildings[s.index])+'").replace("f=D.buildings[s.index][1]","f=meters(D.buildings[s.index])").replace('f*3.18+1','f+.5')
open(p,'w').write(s)

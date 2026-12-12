import {meters,heightText} from './heights.js'
import {parks} from './parks.js'
export function neighborhood({$,shops,street,D,go,marker,dlg,panel,h,camera,T,span}){
 let selected=null,mode='shops'
 const parkButton=$('#parks')
 function visit(p){
  dlg.close();mode='parks';selected=p
  go(-1,marker(p.x,p.z,-.57,.86,p.w))
  panelInfo.hidden=false
  panelInfo.innerHTML='<button aria-label="닫기" id="dismiss">×</button><b>'+p.name+'</b><span>'+p.desc+'</span><small>표시 지점 표고 약 '+Math.round(h(p.x,p.z))+' m</small><a target="_blank" rel="noopener" href="'+p.source+'">'+p.by+' 안내</a>'
  $('#dismiss').onclick=()=>{panelInfo.hidden=true;selected=null;update()}
 }
 parkButton.onclick=()=>{
  panel.innerHTML='<h2>공원과 녹지</h2><p>한강변에서 성미산까지, 모형 안의 공원과 생활체육 공간입니다.</p><div id="parkList"></div>'
  parks.forEach((p,i)=>{
   const b=document.createElement('button');b.id='park'+i
   b.innerHTML='<strong>'+p.name+'</strong><span>'+p.desc+'</span>'
   b.onclick=()=>visit(p);$('#parkList').append(b)
  });dlg.showModal()
 }
 const parkPins=parks.map(p=>{
  const b=document.createElement('button');b.textContent=p.name;b.className='parkPin';b.hidden=true;b.onclick=()=>visit(p);$('#labels').append(b);return b
 })
 const colors={'먹거리':'#ae462a','빵집':'#a16821','셀프사진관':'#6951a0','빈티지 의류':'#125d67','카페':'#924954','빈티지 소품':'#a25042'}
 const treeUrl='https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do'
 const labels=$('#labels'),panelInfo=$('#localInfo')
 function choose(s){
  dlg.close();selected=s;mode='shops'
  go(-1,marker(s.x,s.z,-.43,1.13,innerWidth<620?83:125,7))
  panelInfo.hidden=false
  panelInfo.innerHTML='<button aria-label="닫기" id="dismiss">×</button><small>'+s.kind+'</small><b>'+s.name+'</b>서울 마포구 '+s.addr+'<small>지면 약 '+Math.round(h(s.x,s.z))+' m · '+heightText(D.buildings[s.index])+'</small><a target="_blank" rel="noopener" href="'+s.source+'">상호와 주소 출처</a>'
  $('#dismiss').onclick=()=>{selected=null;panelInfo.hidden=true;update()}
 }
 const pins=shops.map(s=>{
  const el=document.createElement('button');el.textContent=s.name;el.style.setProperty('--pin',colors[s.kind]);el.onclick=()=>choose(s);el.hidden=true;labels.append(el);return el
 })
 function menu(){
  panel.innerHTML='<h2>망원동 가게</h2><p>상호를 누르면 해당 주소의 건물 모형으로 이동합니다. 2026년 12월 자료를 대조했으며 현재 영업 여부는 별도 확인이 필요합니다.</p><section id="shopList"></section><h3>서울 가로수</h3><p><a href="'+treeUrl+'" target="_blank">서울시 2026년 자료</a>에 수록된 가로수 2,405개 지점을 반영했습니다.</p><button id="showTree">망원역 가로수 보기</button>'
  shops.forEach((s,i)=>{
   const b=document.createElement('button');b.innerHTML='<small style="color:'+colors[s.kind]+'">'+s.kind+'</small><b>'+s.name+'</b><span>'+s.addr+'</span>';b.id='shop'+i;b.onclick=()=>choose(s);$('#shopList').append(b)
  })
  $('#showTree').onclick=()=>{dlg.close();go(-1,marker(587,-90,1.12,1.25,113));mode='tree';update()}
  dlg.showModal()
 }
 $('#near').onclick=menu
 const landmarks=[['⑥ 망원역',585,-86,1],['망원시장',229,-128,2]].map(([name,x,z,id])=>{
  const b=document.createElement('button');b.textContent=name;b.style.setProperty('--pin',id===1?'#a45120':'#7d4637');b.onclick=()=>go(id);b.hidden=true;labels.append(b);return {b,x,z}
 })
 const badges=Array.from({length:18},()=>{const b=document.createElement('span');labels.append(b);return b})
 function update(){
  const width=innerWidth,height=innerHeight,used=[]
  for(const {b} of landmarks)b.hidden=true
  for(let b of [...pins,...badges,...parkPins])b.hidden=true
  if(!$('#map').hidden)return
  function place(el,x,z,y,w){
   const v=new T.Vector3(x,h(x,z)+y,z).project(camera),u=(1+v.x)*width/2,t=(1-v.y)*height/2
   if(u<w/2+6||u>width-w/2-6||t<140||t>height-(width<610?166:108)||used.some(([a,b,l])=>Math.abs(a-u)<(l+w)/2+8&&Math.abs(b-t)<46))return false
   used.push([u,t,w]);el.hidden=false;el.style.left=u+'px';el.style.top=t+'px';return true
  }
  if(mode==='parks'||span()>960){
   if(span()>960)for(const {b,x,z} of landmarks)place(b,x,z,14,76)
   parks.forEach((p,i)=>place(parkPins[i],p.x,p.z,10,32+p.name.length*13))
   return
  }
  if(mode==='tree'){
   let j=0
   for(const [x,z,s] of street){
    const b=badges[j];b.textContent=s
    if(place(b,x,z,7,90)&&++j===badges.length)break
   }
  }else for(const s of [selected,...shops.filter(q=>q!==selected)]){
   if(!s)continue
   const b=pins[shops.indexOf(s)],f=meters(D.buildings[s.index])
   place(b,s.x,s.z,f+.5,34+s.name.length*13)
  }
 }
 return {update,clear(i){mode=i===4?'parks':'shops';selected=null;panelInfo.hidden=true}}
}

const $=s=>document.querySelector(s)
export function gallery(){
 if(document.body.classList.contains('flat'))return
 document.body.classList.add('flat')
 const img=document.createElement('img');img.className='photo';img.alt='망원역에서 한강까지의 디오라마 전경';document.body.prepend(img)
 $('#scene').hidden=$('#map').hidden=$('#legend').hidden=$('#tip').hidden=true
 $('#loading').hidden=false;$('#loading').textContent='3D 미지원 환경 · 계절과 시간대별 전경'
 let season=0
 function show(){
  const t=+$('#time').value
  $('output').value=[t/60|0,t%60].map(v=>String(v).padStart(2,'0')).join(':')
  img.src='./shots/'+season+'-'+(t<330||t>=1200?2:t<440||t>1010?1:0)+'.webp'
  document.body.classList.toggle('night',t<330||t>=1200)
  document.querySelectorAll('#seasons button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===season)))
 }
 $('#seasons').replaceChildren()
 ;['봄','여름','가을','겨울'].forEach((n,i)=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>{season=i;show()};$('#seasons').append(b)})
 $('#save').onclick=()=>{const a=document.createElement('a');a.download='망원역-'+['봄','여름','가을','겨울'][season]+'-전경.webp';a.href=img.src;a.click()}
 $('#time').oninput=show;show()
 $('#about').onclick=()=>{$('#panel').innerHTML='<h2>망원역 · 골목과 한강</h2><p>WebGL 2를 지원하는 환경에서 3D로 볼 수 있습니다. 지금은 4계절과 3개 시간대의 대표 장면을 표시합니다.</p><p>© OpenStreetMap 기여자 · Overture Maps · AWS Terrain Tiles</p>';$('dialog').showModal()}
 $('#close').onclick=()=>$('dialog').close()
}

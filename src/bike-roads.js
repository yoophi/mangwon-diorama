// World metres. Each search target is an actual vertex of the overlay.
export const bikePlaces=[
 ['한강 북단 · 망원',-692.5,91.5],['한강 남단 · 여의도',2835.4,3267.2],
 ['한강 남단 · 반포',7907.7,5150.2],['한강 북단 · 이촌',5952.1,4248.5],
 ['한강 북단 · 뚝섬',14544,2940.3],['한강 남단 · 잠실',15935.9,4099.5],
 ['안양천',-2820.1,7144],['홍제천',260.3,-1020.2],['불광천',864.1,-3513.4],
 ['도림천',2157,8093.4],['청계천',8344.9,-1499],['중랑천',14734.9,-4621],
 ['우이천',11585.3,-9188.2],['경춘선 숲길',15052.1,-8249.5],['탄천',14602.2,5500.6],
 ['양재천',12159,8707.9],['성내천',18756.1,3404.2],
 ['종로',7152.7,-1659.8],['한강대로',6063.6,1142.4],['천호대로',15090.8,-489.7],
 ['테헤란로',12708.2,5708.8],['송파대로',17951.4,5541.6]
].map(([label,x,z])=>({name:label+' 자전거길',x,z,bike:true,alias:label.replace(' · ','')+'자전거도로 '+label.split(' · ').at(-1)+'자전거길 서울자전거도로'}))

export function bikeNetwork(rows){
 const groups=[[],[],[],[]]
 for(const row of rows){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(let i=2;i<row.length;i+=2){
   const x=row[i]/10,z=row[i+1]/10
   x0=Math.min(x0,x);x1=Math.max(x1,x)
   z0=Math.min(z0,z);z1=Math.max(z1,z)
  }
  groups[row[0]].push({x0,x1,z0,z1,row})
 }
 return groups
}

// Draw on the same floor texture as rail. Thin streets appear on approach.
// The casing distinguishes routes from parks, road markings and riverbanks.
export function drawBikes(ctx,groups,scale,box){
 const colors=['#fa6327','#007f74','#504db2','#328375']
 const widths=[3.6,2.7,2.1,1.75]
 ctx.lineJoin=ctx.lineCap='round'
 for(let k=scale>12?2:3;k>=0;k--){
  const width=Math.max(k===0?3.4:2.45,widths[k]*scale)
  const edge=Math.max(.34,scale*(k===0?2:1.3)),pad=width+edge
  const {x0,z0,x1,z1}=box
  ctx.beginPath()
  for(const line of groups[k]){
   if(line.x1<x0-pad||line.x0>x1+pad||line.z1<z0-pad||line.z0>z1+pad)continue
   const a=line.row
   ctx.moveTo(a[2]/10-x0,a[3]/10-z0)
   for(let i=4;i<a.length;i+=2)ctx.lineTo(a[i]/10-x0,a[i+1]/10-z0)
  }
  ctx.strokeStyle='#fff9e8';ctx.lineWidth=width+edge;ctx.stroke()
  ctx.strokeStyle=colors[k];ctx.lineWidth=width;ctx.stroke()
  if(scale<.65&&k<2){
   ctx.setLineDash([2.4,2.4]);ctx.lineWidth=Math.max(.12,.75*scale)
   ctx.strokeStyle='#fff6c8';ctx.stroke();ctx.setLineDash([])
  }
 }
}

// An opt-in thematic layer, not an extra model type. Keep the large network
// out of the initial bundle and preserve the user's terrain and road settings.
export function bikeControl($,redraw){
 let enabled=false,data,loading=false,failed=false
 const toggle=$('#bikes'),key=$('#bikeKey')
 const label=document.createElement('label'),check=document.createElement('input')
 check.type='checkbox';check.id='show-bikes'
 const text=document.createElement('span')
 label.append(text,check);$('#modelList').append(label)
 function reflect(){
  const state=failed?'error':!enabled?'off':loading?'loading':'on'
  document.body.dataset.bikes=state
  check.checked=enabled
  text.textContent=failed?'자전거도로 다시 시도':loading&&enabled?'자전거도로 불러오는 중':'자전거도로'
  if(toggle){
   toggle.setAttribute('aria-pressed',String(enabled))
   key.hidden=!enabled&&!failed
   $('#bikeStatus').textContent=failed?'불러오기 실패 · 다시 눌러 주세요':loading?'노선 불러오는 중…':''
  }
 }
 async function show(value){
  enabled=value;failed=false
  if(enabled&&!data&&!loading){
   loading=true;reflect()
   try{
    const response=await fetch('bike-lines.json?v=1')
    if(!response.ok)throw Error('bike data')
    data=bikeNetwork(await response.json())
   }catch{failed=enabled;enabled=false}
   loading=false
  }
  reflect();redraw()
 }
 if(toggle)toggle.onclick=()=>show(!enabled)
 check.onchange=()=>show(check.checked)
 reflect()
 if(new URLSearchParams(location.search).get('bike')==='1')show(true)
 return {show,get network(){return enabled?data:null}}
}
